const express = require("express")
const { body, validationResult } = require("express-validator")
const pool = require("../config/database")
const { authorize } = require("../middleware/auth")

const router = express.Router()

// Obtener todos los equipos
router.get("/", async (req, res) => {
  try {
    const { search, page = 1, limit = 20, category_id } = req.query
    const offset = (page - 1) * limit

    let query = `
      SELECT t.*, c.name as category, c.code as category_code, 
             COUNT(p.id) as player_count
      FROM teams t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN players p ON t.id = p.team_id AND p.is_active = true
      WHERE t.is_active = true
    `

    const params = []
    let paramCount = 0

    if (search) {
      paramCount++
      query += ` AND (t.name ILIKE $${paramCount} OR c.name ILIKE $${paramCount})`
      params.push(`%${search}%`)
    }

    if (category_id) {
      paramCount++
      query += ` AND t.category_id = $${paramCount}`
      params.push(category_id)
    }

    query += ` GROUP BY t.id, c.name, c.code ORDER BY t.name`
    query += ` LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`
    params.push(limit, offset)

    const result = await pool.query(query, params)

    // Contar total
    let countQuery = `
      SELECT COUNT(*) 
      FROM teams t 
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.is_active = true
    `
    const countParams = []
    let countParamCount = 0

    if (search) {
      countParamCount++
      countQuery += ` AND (t.name ILIKE $${countParamCount} OR c.name ILIKE $${countParamCount})`
      countParams.push(`%${search}%`)
    }

    if (category_id) {
      countParamCount++
      countQuery += ` AND t.category_id = $${countParamCount}`
      countParams.push(category_id)
    }

    const countResult = await pool.query(countQuery, countParams)
    const total = Number.parseInt(countResult.rows[0].count)

    res.json({
      teams: result.rows,
      pagination: {
        page: Number.parseInt(page),
        limit: Number.parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error obteniendo equipos:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Obtener equipo por ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query(
      `
      SELECT t.*, c.name as category_name, c.code as category_code,
             c.min_age, c.max_age, c.description as category_description
      FROM teams t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.id = $1 AND t.is_active = true
    `,
      [id],
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Equipo no encontrado" })
    }

    // Obtener jugadores del equipo
    const playersResult = await pool.query(
      `SELECT id, first_name, last_name, ci, position, jersey_number, email, phone, birth_date, photo_url
       FROM players WHERE team_id = $1 AND is_active = true
       ORDER BY jersey_number, last_name`,
      [id],
    )

    const team = result.rows[0]
    team.players = playersResult.rows

    res.json(team)
  } catch (error) {
    console.error("Error obteniendo equipo:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Crear equipo
router.post(
  "/",
  authorize(["create"]),
  [
    body("name").trim().isLength({ min: 1 }),
    body("category_id").isInt({ min: 1 }).withMessage("Debe seleccionar una categoría válida"),
    body("gender").isIn(["masculino", "femenino", "mixto"]),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { name, category_id, gender, description } = req.body

      // Verificar que la categoría existe y está activa
      const categoryResult = await pool.query("SELECT id, name FROM categories WHERE id = $1 AND is_active = true", [
        category_id,
      ])

      if (categoryResult.rows.length === 0) {
        return res.status(400).json({ error: "La categoría seleccionada no es válida" })
      }

      const result = await pool.query(
        "INSERT INTO teams (name, category_id, gender, description) VALUES ($1, $2, $3, $4) RETURNING *",
        [name, category_id, gender, description],
      )

      res.status(201).json({
        message: "Equipo creado exitosamente",
        team: result.rows[0],
      })
    } catch (error) {
      console.error("Error creando equipo:", error)
      res.status(500).json({ error: "Error interno del servidor" })
    }
  },
)

// Actualizar equipo
router.put(
  "/:id",
  authorize(["update"]),
  [
    body("name").trim().isLength({ min: 1 }),
    body("category_id").isInt({ min: 1 }).withMessage("Debe seleccionar una categoría válida"),
    body("gender").isIn(["masculino", "femenino", "mixto"]),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { id } = req.params
      const { name, category_id, gender, description } = req.body

      // Verificar que la categoría existe y está activa
      const categoryResult = await pool.query("SELECT id, name FROM categories WHERE id = $1 AND is_active = true", [
        category_id,
      ])

      if (categoryResult.rows.length === 0) {
        return res.status(400).json({ error: "La categoría seleccionada no es válida" })
      }

      const result = await pool.query(
        `UPDATE teams 
         SET name = $1, category_id = $2, gender = $3, description = $4, updated_at = CURRENT_TIMESTAMP
         WHERE id = $5 AND is_active = true
         RETURNING *`,
        [name, category_id, gender, description, id],
      )

      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Equipo no encontrado" })
      }

      res.json({
        message: "Equipo actualizado exitosamente",
        team: result.rows[0],
      })
    } catch (error) {
      console.error("Error actualizando equipo:", error)
      res.status(500).json({ error: "Error interno del servidor" })
    }
  },
)

// Eliminar equipo
router.delete("/:id", authorize(["delete"]), async (req, res) => {
  try {
    const { id } = req.params

    // Verificar si hay jugadores en el equipo
    const playersResult = await pool.query("SELECT COUNT(*) FROM players WHERE team_id = $1 AND is_active = true", [id])

    if (Number.parseInt(playersResult.rows[0].count) > 0) {
      return res.status(400).json({ error: "No se puede eliminar un equipo que tiene jugadores asignados" })
    }

    const result = await pool.query("UPDATE teams SET is_active = false WHERE id = $1 RETURNING id", [id])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Equipo no encontrado" })
    }

    res.json({ message: "Equipo eliminado exitosamente" })
  } catch (error) {
    console.error("Error eliminando equipo:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

module.exports = router
