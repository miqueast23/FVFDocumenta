const express = require("express")
const { body, validationResult } = require("express-validator")
const pool = require("../config/database")
const { authorize } = require("../middleware/auth")

const router = express.Router()

// Obtener todas las categorías (público)
router.get("/", async (req, res) => {
  try {
    const { search, page = 1, limit = 50, active_only = "false" } = req.query
    const offset = (page - 1) * limit

    let query = `
      SELECT categories.id, categories.name, categories.code, categories.description, categories.min_age, categories.max_age, categories.is_active, categories.created_at, categories.updated_at, COUNT(teams.id) AS team_count
      FROM categories
      LEFT JOIN teams ON categories.id = teams.category_id
      WHERE 1=1 
    `

    const params = []
    let paramCount = 0

    if (active_only === "true") {
      query += ` AND categories.is_active = true`
    }

    if (search) {
      paramCount++
      query += ` AND (name ILIKE $${paramCount} OR description ILIKE $${paramCount})`
      params.push(`%${search}%`)
    }

    query += ` GROUP BY categories.id ORDER BY categories.name DESC`

    query += ` LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`
    params.push(limit, offset)

    const result = await pool.query(query, params)

    // Contar total
    let countQuery = `SELECT COUNT(*) FROM categories WHERE 1=1`
    const countParams = []
    let countParamCount = 0

    if (active_only === "true") {
      countQuery += ` AND is_active = true`
    }

    if (search) {
      countParamCount++
      countQuery += ` AND (name ILIKE $${countParamCount} OR description ILIKE $${countParamCount})`
      countParams.push(`%${search}%`)
    }

    const countResult = await pool.query(countQuery, countParams)
    const total = Number.parseInt(countResult.rows[0].count)

    res.json({
      categories: result.rows,
      pagination: {
        page: Number.parseInt(page),
        limit: Number.parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error obteniendo categorías:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Obtener categoría por ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query("SELECT * FROM categories WHERE id = $1 AND is_active = true", [id])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Categoría no encontrada" })
    }

    // Obtener estadísticas de equipos en esta categoría
    const statsResult = await pool.query(
      `SELECT 
        COUNT(*) as team_count,
        COUNT(CASE WHEN gender = 'masculino' THEN 1 END) as male_teams,
        COUNT(CASE WHEN gender = 'femenino' THEN 1 END) as female_teams,
        COUNT(CASE WHEN gender = 'mixto' THEN 1 END) as mixed_teams
       FROM teams 
       WHERE category_id = $1 AND is_active = true`,
      [id],
    )

    const category = result.rows[0]
    category.stats = statsResult.rows[0]

    res.json(category)
  } catch (error) {
    console.error("Error obteniendo categoría:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Crear categoría (solo admin)
router.post(
  "/",
  authorize(["admin"]),
  [
    body("name")
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage("El nombre es requerido y debe tener máximo 100 caracteres"),
    body("code")
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage("El código es requerido y debe tener máximo 50 caracteres"),
    body("min_age")
      .optional()
      .isInt({ min: 0, max: 100 })
      .withMessage("La edad mínima debe ser un número entre 0 y 100"),
    body("max_age")
      .optional()
      .isInt({ min: 0, max: 100 })
      .withMessage("La edad máxima debe ser un número entre 0 y 100"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { name, code, description, min_age, max_age } = req.body

      // Validar que max_age sea mayor que min_age si ambos están definidos
      if (min_age && max_age && max_age <= min_age) {
        return res.status(400).json({
          error: "La edad máxima debe ser mayor que la edad mínima",
        })
      }

      const result = await pool.query(
        `INSERT INTO categories (name, code, description, min_age, max_age) 
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [name, code.toLowerCase(), description, min_age || null, max_age || null],
      )

      res.status(201).json({
        message: "Categoría creada exitosamente",
        category: result.rows[0],
      })
    } catch (error) {
      console.error("Error creando categoría:", error)
      if (error.code === "23505") {
        // Unique violation
        return res.status(400).json({
          error: "Ya existe una categoría con ese nombre o código",
        })
      }
      res.status(500).json({ error: "Error interno del servidor" })
    }
  },
)

// Actualizar categoría (solo admin)
router.put(
  "/:id",
  authorize(["admin"]),
  [
    body("name")
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage("El nombre es requerido y debe tener máximo 100 caracteres"),
    body("code")
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage("El código es requerido y debe tener máximo 50 caracteres"),
    body("min_age")
      .optional()
      .isInt({ min: 0, max: 100 })
      .withMessage("La edad mínima debe ser un número entre 0 y 100"),
    body("max_age")
      .optional()
      .isInt({ min: 0, max: 100 })
      .withMessage("La edad máxima debe ser un número entre 0 y 100"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { id } = req.params
      const { name, code, description, min_age, max_age } = req.body

      // Validar que max_age sea mayor que min_age si ambos están definidos
      if (min_age && max_age && max_age <= min_age) {
        return res.status(400).json({
          error: "La edad máxima debe ser mayor que la edad mínima",
        })
      }

      const result = await pool.query(
        `UPDATE categories 
         SET name = $1, code = $2, description = $3, min_age = $4, max_age = $5, updated_at = CURRENT_TIMESTAMP
         WHERE id = $6 AND is_active = true
         RETURNING *`,
        [name, code.toLowerCase(), description, min_age || null, max_age || null, id],
      )

      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Categoría no encontrada" })
      }

      res.json({
        message: "Categoría actualizada exitosamente",
        category: result.rows[0],
      })
    } catch (error) {
      console.error("Error actualizando categoría:", error)
      if (error.code === "23505") {
        // Unique violation
        return res.status(400).json({
          error: "Ya existe una categoría con ese nombre o código",
        })
      }
      res.status(500).json({ error: "Error interno del servidor" })
    }
  },
)

// Eliminar categoría (solo admin)
router.delete("/:id", authorize(["admin"]), async (req, res) => {
  try {
    const { id } = req.params

    // Verificar si hay equipos usando esta categoría
    const teamsResult = await pool.query("SELECT COUNT(*) FROM teams WHERE category_id = $1 AND is_active = true", [id])

    if (Number.parseInt(teamsResult.rows[0].count) > 0) {
      return res.status(400).json({
        error: "No se puede eliminar una categoría que tiene equipos asignados",
      })
    }

    const result = await pool.query(
      "UPDATE categories SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING id",
      [id],
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Categoría no encontrada" })
    }

    res.json({ message: "Categoría eliminada exitosamente" })
  } catch (error) {
    console.error("Error eliminando categoría:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Activar/Desactivar categoría (solo admin)
router.patch("/:id/toggle", authorize(["admin"]), async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query(
      `UPDATE categories 
       SET is_active = NOT is_active, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1 
       RETURNING *`,
      [id],
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Categoría no encontrada" })
    }

    const category = result.rows[0]
    const action = category.is_active ? "activada" : "desactivada"

    res.json({
      message: `Categoría ${action} exitosamente`,
      category,
    })
  } catch (error) {
    console.error("Error cambiando estado de categoría:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

module.exports = router
