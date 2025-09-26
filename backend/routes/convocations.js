const express = require("express")
const { body, validationResult } = require("express-validator")
const pool = require("../config/database")
const { authorize } = require("../middleware/auth")
const { sendBulkConvocationEmails } = require("../services/emailService")
const { createNotification } = require("../services/notificationService")
const fs = require("fs").promises // Import fs module

const router = express.Router()

// Obtener todas las convocatorias
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query
    const offset = (page - 1) * limit

    const result = await pool.query(
      `
      SELECT c.*, 
             u.first_name as created_by_name, 
             u.last_name as created_by_lastname,
             cat.name as category_name,
             COUNT(cp.id) as player_count
      FROM convocations c
      LEFT JOIN users u ON c.created_by = u.id
      LEFT JOIN categories cat ON c.category_id = cat.id
      LEFT JOIN convocation_players cp ON c.id = cp.convocation_id
      GROUP BY c.id, u.first_name, u.last_name, cat.name
      ORDER BY c.created_at DESC
      LIMIT $1 OFFSET $2
    `,
      [limit, offset],
    )

    const countResult = await pool.query("SELECT COUNT(*) FROM convocations")
    const total = Number.parseInt(countResult.rows[0].count)

    res.json({
      convocations: result.rows,
      pagination: {
        page: Number.parseInt(page),
        limit: Number.parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error obteniendo convocatorias:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Obtener convocatoria por ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query(
      `
      SELECT c.*, 
             u.first_name as created_by_name, 
             u.last_name as created_by_lastname,
             cat.name as category_name
      FROM convocations c
      LEFT JOIN users u ON c.created_by = u.id
      LEFT JOIN categories cat ON c.category_id = cat.id
      WHERE c.id = $1
    `,
      [id],
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Convocatoria no encontrada" })
    }

    // Obtener jugadores convocados
    const playersResult = await pool.query(
      `
      SELECT cp.*, p.first_name, p.last_name, p.email, p.ci, p.position,
             t.name as team_name
      FROM convocation_players cp
      JOIN players p ON cp.player_id = p.id
      LEFT JOIN teams t ON p.team_id = t.id
      WHERE cp.convocation_id = $1
      ORDER BY p.last_name, p.first_name
    `,
      [id],
    )

    const convocation = result.rows[0]
    convocation.players = playersResult.rows

    res.json(convocation)
  } catch (error) {
    console.error("Error obteniendo convocatoria:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Crear convocatoria
router.post(
  "/",
  authorize(["create"]),
  [
    body("title").trim().isLength({ min: 1 }).withMessage("El título es requerido"),
    body("playerIds").isArray({ min: 1 }).withMessage("Debe seleccionar al menos un jugador"),
    body("convocationType").isIn(['Nacional', 'Internacional']).withMessage("Tipo de convocatoria inválido"),
    body("gender").isIn(['Masculino', 'Femenino']).withMessage("Género inválido"),
    body("categoryId").isInt().withMessage("ID de categoría inválido"),
    body("country").isLength({ min: 1 }).withMessage("El país es requerido"),
    body("city").isLength({ min: 1 }).withMessage("La ciudad es requerida"),
    body("startDate").isISO8601().withMessage("Fecha de inicio inválida"),
    body("endDate").isISO8601().withMessage("Fecha de fin inválida"),
    body("convocationTime").matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage("Hora de convocatoria inválida"),

    body("event_month").optional().isString(),
    body("preparation_for").optional().isString(),
    body("is_fifa_date").optional().isBoolean(),
    body("training_location").optional().isString(),
    body("training_city").optional().isString(),
    body("training_country").optional().isString(),
    body("training_date").optional().isISO8601(),
    body("competition_start_date").optional().isISO8601(),
    body("competition_end_date").optional().isISO8601(),
  ],
  async (req, res) => {
    const client = await pool.connect()
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      await client.query("BEGIN")

      let { 
        title, description, location, playerIds, sendEmail, convocationType, gender, categoryId, city, country, startDate, endDate, convocationTime,
        event_month, preparation_for, is_fifa_date, training_location, training_city, training_country, training_date, competition_start_date, competition_end_date 
      } = req.body

      const convocationResult = await client.query(
        `INSERT INTO convocations 
        (title, description, location, created_by, convocation_type, gender, category_id, city, country, start_date, end_date, convocation_time, event_month, preparation_for, is_fifa_date, training_location, training_city, training_country, training_date, competition_start_date, competition_end_date) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21) RETURNING *`,
        [
            title, description, location, req.user.id, convocationType, gender, categoryId, city, country, startDate, endDate, convocationTime,
            event_month, preparation_for, is_fifa_date, training_location, training_city, training_country, training_date, competition_start_date, competition_end_date
        ],
      )
      const convocation = convocationResult.rows[0]

      const playerInserts = playerIds.map((playerId) => [convocation.id, playerId])
      const playerValues = playerInserts.map((_, index) => `($${index * 2 + 1}, $${index * 2 + 2})`).join(", ")
      await client.query(`INSERT INTO convocation_players (convocation_id, player_id) VALUES ${playerValues}`, playerInserts.flat())

      await client.query("COMMIT")

      if (sendEmail) {
        const playersResult = await client.query(
            `SELECT p.id, p.first_name, p.last_name, p.email, t.name as team_name FROM players p LEFT JOIN teams t ON p.team_id = t.id WHERE p.id = ANY($1)`,
            [playerIds],
        );
        try {
            const emailResults = await sendBulkConvocationEmails(playersResult.rows, convocation);
            // ... (lógica de actualización de notificados)
            res.status(201).json({ message: "Convocatoria creada exitosamente", convocation, emailResults });
        } catch (emailError) {
            console.error("Error enviando emails:", emailError);
            res.status(201).json({ message: "Convocatoria creada, pero falló el envío de correos", convocation });
        }
      } else {
        res.status(201).json({ message: "Convocatoria creada exitosamente", convocation });
      }

    } catch (error) {
      await client.query("ROLLBACK")
      console.error("Error creando convocatoria:", error)
      res.status(500).json({ error: "Error interno del servidor" })
    } finally {
      client.release()
    }
  },
)

// Actualizar convocatoria
router.put(
  "/:id",
  authorize(["update"]),
  [
    body("title").trim().isLength({ min: 1 }).withMessage("El título es requerido"),
    body("playerIds").isArray({ min: 1 }).withMessage("Debe seleccionar al menos un jugador"),
    body("convocationType").isIn(['Nacional', 'Internacional']).withMessage("Tipo de convocatoria inválido"),
    body("gender").isIn(['Masculino', 'Femenino']).withMessage("Género inválido"),
    body("categoryId").isInt().withMessage("ID de categoría inválido"),
    body("country").isLength({ min: 1 }).withMessage("El país es requerido"),
    body("city").isLength({ min: 1 }).withMessage("La ciudad es requerida"),
    body("startDate").isISO8601().withMessage("Fecha de inicio inválida"),
    body("endDate").isISO8601().withMessage("Fecha de fin inválida"),

    body("event_month").optional().isString(),
    body("preparation_for").optional().isString(),
    body("is_fifa_date").optional().isBoolean(),
    body("training_location").optional().isString(),
    body("training_city").optional().isString(),
    body("training_country").optional().isString(),
    body("training_date").optional().isISO8601(),
    body("competition_start_date").optional().isISO8601(),
    body("competition_end_date").optional().isISO8601(),
  ],
  async (req, res) => {
    const client = await pool.connect()

    try {
      const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
      await client.query("BEGIN")

      const { id } = req.params
      let { 
        title, description, location, playerIds, sendEmail, convocationType, gender, categoryId, city, country, startDate, endDate, convocationTime,
        event_month, preparation_for, is_fifa_date, training_location, training_city, training_country, training_date, competition_start_date, competition_end_date
      } = req.body

      const convocationResult = await client.query(
        `UPDATE convocations SET 
           title = $1, description = $2, location = $3, convocation_type = $4, gender = $5, category_id = $6, city = $7, country = $8, start_date = $9, end_date = $10, convocation_time = $11, 
           event_month = $12, preparation_for = $13, is_fifa_date = $14, training_location = $15, training_city = $16, training_country = $17, training_date = $18, competition_start_date = $19, competition_end_date = $20,
           updated_at = CURRENT_TIMESTAMP
         WHERE id = $21 RETURNING *`,
        [
            title, description, location, convocationType, gender, categoryId, city, country, startDate, endDate, convocationTime,
            event_month, preparation_for, is_fifa_date, training_location, training_city, training_country, training_date, competition_start_date, competition_end_date,
            id
        ],
      )

      if (convocationResult.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({ error: "Convocatoria no encontrada" });
      }
      const convocation = convocationResult.rows[0];

      // Obtener jugadores actuales
      const currentPlayersResult = await client.query(
        "SELECT player_id FROM convocation_players WHERE convocation_id = $1",
        [id],
      )
      const currentPlayerIds = currentPlayersResult.rows.map((row) => row.player_id)

      // Determinar jugadores a agregar y eliminar
      const playersToAdd = playerIds.filter((playerId) => !currentPlayerIds.includes(playerId))
      const playersToRemove = currentPlayerIds.filter((playerId) => !playerIds.includes(playerId))

      // Eliminar jugadores que ya no están en la convocatoria
      if (playersToRemove.length > 0) {
        await client.query("DELETE FROM convocation_players WHERE convocation_id = $1 AND player_id = ANY($2)", [
          id,
          playersToRemove,
        ])
      }

      // Agregar nuevos jugadores
      if (playersToAdd.length > 0) {
        const playerInserts = playersToAdd.map((playerId) => [id, playerId])
        const playerValues = playerInserts.map((_, index) => `($${index * 2 + 1}, $${index * 2 + 2})`).join(", ")

        await client.query(
          `INSERT INTO convocation_players (convocation_id, player_id) VALUES ${playerValues}`,
          playerInserts.flat(),
        )
      }

      // Obtener datos de los nuevos jugadores para envío de emails
      let emailResults = []
      if (sendEmail && playersToAdd.length > 0) {
        const newPlayersResult = await client.query(
          `SELECT p.id, p.first_name, p.last_name, p.email, p.ci, p.position,
                  t.name as team_name
           FROM players p
           LEFT JOIN teams t ON p.team_id = t.id
           WHERE p.id = ANY($1)`,
          [playersToAdd],
        )

        await client.query("COMMIT")

        try {
          emailResults = await sendBulkConvocationEmails(newPlayersResult.rows, convocation)

          // Actualizar estado de notificación
          for (const result of emailResults) {
            if (result.status === "sent") {
              await pool.query(
                "UPDATE convocation_players SET notified_at = CURRENT_TIMESTAMP WHERE convocation_id = $1 AND player_id = $2",
                [id, result.playerId],
              )
            }
          }
        } catch (emailError) {
          console.error("Error enviando emails:", emailError)
        }
      } else {
        await client.query("COMMIT")
      }

      res.json({
        message: "Convocatoria actualizada exitosamente",
        convocation,
        emailResults,
        playersAdded: playersToAdd.length,
        playersRemoved: playersToRemove.length,
      })
    } catch (error) {
      await client.query("ROLLBACK")
      console.error("Error actualizando convocatoria:", error)
      res.status(500).json({ error: "Error interno del servidor" })
    } finally {
      client.release()
    }
  },
)

// Reenviar convocatoria a jugadores específicos
router.post("/:id/resend", authorize(["create"]), async (req, res) => {
  try {
    const { id } = req.params
    const { playerIds } = req.body

    if (!Array.isArray(playerIds) || playerIds.length === 0) {
      return res.status(400).json({ error: "IDs de jugadores requeridos" })
    }

    // Obtener convocatoria
    const convocationResult = await pool.query("SELECT * FROM convocations WHERE id = $1", [id])

    if (convocationResult.rows.length === 0) {
      return res.status(404).json({ error: "Convocatoria no encontrada" })
    }

    // Obtener jugadores con información completa
    const playersResult = await pool.query(
      `SELECT p.id, p.first_name, p.last_name, p.email, p.ci, p.position,
              t.name as team_name
       FROM players p
       LEFT JOIN teams t ON p.team_id = t.id
       WHERE p.id = ANY($1)`,
      [playerIds],
    )

    const convocation = convocationResult.rows[0]
    const emailResults = await sendBulkConvocationEmails(playersResult.rows, convocation)

    // Actualizar estado de notificación
    for (const result of emailResults) {
      if (result.status === "sent") {
        await pool.query(
          "UPDATE convocation_players SET notified_at = CURRENT_TIMESTAMP WHERE convocation_id = $1 AND player_id = $2",
          [id, result.playerId],
        )
      }
    }

    res.json({
      message: "Convocatorias reenviadas",
      emailResults,
    })
  } catch (error) {
    console.error("Error reenviando convocatorias:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Resto de rutas sin cambios...
router.get("/download/:id", async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query("SELECT * FROM convocations WHERE id = $1", [id])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Documento no encontrado" })
    }

    const document = result.rows[0]
    const filePath = document.attachment_path

    try {
      await fs.access("." + filePath)
      res.download("." + filePath, document.file_name)
    } catch (error) {
      res.status(404).json({ error: "Archivo no encontrado en el servidor" })
    }
  } catch (error) {
    console.error("Error descargando documento:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

router.get("/:convocationId/status", async (req, res) => {
  try {
    const { convocationId } = req.params

    const result = await pool.query("SELECT status, reason FROM convocation_players WHERE id = $1", [convocationId])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Convocatoria no encontrada" })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error("Error verificando estado de convocatoria:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

router.put(
  "/:convocationId/status",
  [body("status").isIn(["pending", "confirmed", "declined"]), body("reason").optional().isString().trim().escape()],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { convocationId } = req.params
      const { status, reason } = req.body

      const result = await pool.query(
        `
        UPDATE convocation_players 
        SET status = $1, reason = $2, responded_at = CURRENT_TIMESTAMP 
        WHERE id = $3  
        RETURNING *
        `,
        [status, reason, convocationId],
      )

      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Jugador no encontrado en la convocatoria" })
      }

      // Crear notificación para el administrador
      if (status === "confirmed" || status === "declined") {
        const convocation = await pool.query("SELECT title FROM convocations WHERE id = $1", [convocationId])
        const player = await pool.query("SELECT first_name, last_name FROM players WHERE id = $1", [
          result.rows[0].player_id,
        ])

        const notificationMessage =
          status === "confirmed"
            ? `${player.rows[0].first_name} ${player.rows[0].last_name} ha confirmado asistencia a "${convocation.rows[0].title}"`
            : `${player.rows[0].first_name} ${player.rows[0].last_name} ha rechazado la convocatoria "${convocation.rows[0].title}"`

        await createNotification({
          userId: null,
          title: "Respuesta a convocatoria",
          message: notificationMessage,
          type: "convocation_response",
          link: `/convocations/${convocationId}`,
        })
      }

      res.json({
        message: "Estado actualizado exitosamente",
        convocationPlayer: result.rows[0],
      })
    } catch (error) {
      console.error("Error actualizando estado:", error)
      res.status(500).json({ error: "Error interno del servidor" })
    }
  },
)

router.delete("/:id", authorize(["delete"]), async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query("DELETE FROM convocations WHERE id = $1 RETURNING id", [id])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Convocatoria no encontrada" })
    }

    res.json({ message: "Convocatoria eliminada exitosamente" })
  } catch (error) {
    console.error("Error eliminando convocatoria:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

module.exports = router
