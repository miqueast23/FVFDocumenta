const express = require("express")
const { body, validationResult } = require("express-validator")
const pool = require("../config/database")
const { createNotification } = require("../services/notificationService")
const { validate } = require('uuid');

const router = express.Router()


// Verificar estado de convocatoria para un jugador
router.get("/:convocationId/status", async (req, res) => {
  try {
    const { convocationId } = req.params

    if (!validate(convocationId)) {
        return res.status(400).json({ error: "Enlace incorrecto" })
    }

    const result = await pool.query(
      "SELECT convocation_players.status, convocation_players.reason, convocations.title, convocations.description, convocations.start_date, convocations.end_date, convocations.convocation_time, convocations.location, convocations.is_fifa_date FROM convocation_players INNER JOIN convocations ON convocations.id = convocation_players.convocation_id WHERE convocation_players.id = $1",
      [convocationId],
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Convocatoria no encontrada" })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error("Error verificando estado de convocatoria:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Actualizar estado de jugador en convocatoria
router.put(
  "/:convocationId/status",
  [
    body("status").isIn(["pending", "confirmed", "declined"]),
    body("reason").optional().isString().trim().escape(),
  ],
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
        const convocation = await pool.query("SELECT title FROM convocations WHERE id = $1", [result.rows[0].convocation_id])
        const player = await pool.query("SELECT first_name, last_name FROM players WHERE id = $1", [result.rows[0].player_id])

        const admins = await pool.query("SELECT users.id FROM users INNER JOIN roles ON roles.id = users.role_id WHERE roles.name = 'admin' OR roles.name = 'especialista'")
        
        const notificationMessage = status === "confirmed" 
          ? `${player.rows[0].first_name} ${player.rows[0].last_name} ha confirmado asistencia a "${convocation.rows[0].title}"`
          : `${player.rows[0].first_name} ${player.rows[0].last_name} ha rechazado la convocatoria "${convocation.rows[0].title}"`

        for(let admin of admins.rows)
          await createNotification(
            "convocation_response",
            "Respuesta a convocatoria",
            notificationMessage,
            admin.id,
            null
          )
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

module.exports = router
