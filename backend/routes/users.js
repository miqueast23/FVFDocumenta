const express = require("express")
const bcrypt = require("bcryptjs")
const { body, validationResult } = require("express-validator")
const pool = require("../config/database")
const { authorize } = require("../middleware/auth")

const router = express.Router()

// Obtener todos los usuarios (solo admin)
router.get("/", authorize(["all"]), async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query
    const offset = (page - 1) * limit

    const result = await pool.query(
      `
      SELECT u.id, u.email, u.first_name, u.last_name, u.is_active, u.created_at,
             r.name as role_name, r.description as role_description, r.id as role_id
      FROM users u
      JOIN roles r ON u.role_id = r.id
      ORDER BY u.created_at DESC
      LIMIT $1 OFFSET $2
    `,
      [limit, offset],
    )

    const countResult = await pool.query("SELECT COUNT(*) FROM users")
    const total = Number.parseInt(countResult.rows[0].count)

    res.json({
      users: result.rows,
      pagination: {
        page: Number.parseInt(page),
        limit: Number.parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error obteniendo usuarios:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Obtener roles disponibles
router.get("/roles", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM roles ORDER BY name")
    res.json(result.rows)
  } catch (error) {
    console.error("Error obteniendo roles:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Crear usuario (solo admin)
router.post(
  "/",
  authorize(["all"]),
  [
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 6 }),
    body("firstName").trim().isLength({ min: 1 }),
    body("lastName").trim().isLength({ min: 1 }),
    body("roleId").isInt(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { email, password, firstName, lastName, roleId } = req.body

      // Verificar si el usuario ya existe
      const existingUser = await pool.query("SELECT id FROM users WHERE email = $1", [email])
      if (existingUser.rows.length > 0) {
        return res.status(400).json({ error: "El usuario ya existe" })
      }

      // Hashear contraseña
      const saltRounds = 12
      const passwordHash = await bcrypt.hash(password, saltRounds)

      // Crear usuario
      const result = await pool.query(
        `INSERT INTO users (email, password_hash, first_name, last_name, role_id) 
         VALUES ($1, $2, $3, $4, $5) 
         RETURNING id, email, first_name, last_name, is_active, created_at`,
        [email, passwordHash, firstName, lastName, roleId],
      )

      res.status(201).json({
        message: "Usuario creado exitosamente",
        user: result.rows[0],
      })
    } catch (error) {
      console.error("Error creando usuario:", error)
      res.status(500).json({ error: "Error interno del servidor" })
    }
  },
)

// Actualizar usuario
router.put(
  "/:id",
  authorize(["all"]),
  [
    body("email").isEmail().normalizeEmail(),
    body("firstName").trim().isLength({ min: 1 }),
    body("lastName").trim().isLength({ min: 1 }),
    //body("roleId").isInt(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { id } = req.params
      const { email, firstName, lastName, roleId, isActive } = req.body

      // Verificar si el email ya existe en otro usuario
      const existingUser = await pool.query("SELECT id FROM users WHERE email = $1 AND id != $2", [email, id])
      if (existingUser.rows.length > 0) {
        return res.status(400).json({ error: "El email ya está en uso por otro usuario" })
      }

      let result;
      if(roleId) {
        result = await pool.query(
          `UPDATE users 
          SET email = $1, first_name = $2, last_name = $3, role_id = $4, is_active = $5, updated_at = CURRENT_TIMESTAMP
          WHERE id = $6 
          RETURNING id, email, first_name, last_name, is_active, updated_at`,
          [email, firstName, lastName, roleId, isActive, id],
        )
      }else{
        result = await pool.query(
          `UPDATE users 
          SET email = $1, first_name = $2, last_name = $3, updated_at = CURRENT_TIMESTAMP
          WHERE id = $4 
          RETURNING id, email, first_name, last_name, is_active, updated_at`,
          [email, firstName, lastName, id],
        )
      }

      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Usuario no encontrado" })
      }

      res.json({
        message: "Usuario actualizado exitosamente",
        user: result.rows[0],
      })
    } catch (error) {
      console.error("Error actualizando usuario:", error)
      res.status(500).json({ error: "Error interno del servidor" })
    }
  },
)

// Cambiar contraseña
router.put(
  "/:id/password",
  [body("newPassword").isLength({ min: 6 })],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { id } = req.params
      const { currentPassword, newPassword } = req.body

      // Solo el propio usuario o admin puede cambiar la contraseña
      if (req.user.id !== id && !req.user.permissions.all) {
        return res.status(403).json({ error: "No tienes permisos para esta acción" })
      }

      // Obtener usuario actual
      const userResult = await pool.query("SELECT password_hash FROM users WHERE id = $1", [id])
      if (userResult.rows.length === 0) {
        return res.status(404).json({ error: "Usuario no encontrado" })
      }

      // Verificar contraseña actual (solo si no es admin)
      if (!req.user.permissions.all) {
        const isValidPassword = await bcrypt.compare(currentPassword, userResult.rows[0].password_hash)
        if (!isValidPassword) {
          return res.status(400).json({ error: "Contraseña actual incorrecta" })
        }
      }

      // Hashear nueva contraseña
      const saltRounds = 12
      const newPasswordHash = await bcrypt.hash(newPassword, saltRounds)

      // Actualizar contraseña
      await pool.query("UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2", [
        newPasswordHash,
        id,
      ])

      res.json({ message: "Contraseña actualizada exitosamente" })
    } catch (error) {
      console.error("Error cambiando contraseña:", error)
      res.status(500).json({ error: "Error interno del servidor" })
    }
  },
)

// Eliminar usuario (soft delete)
router.delete("/:id", authorize(["all"]), async (req, res) => {
  try {
    const { id } = req.params

    // No permitir que el usuario se elimine a sí mismo
    if (req.user.id === id) {
      return res.status(400).json({ error: "No puedes eliminar tu propia cuenta" })
    }

    const result = await pool.query("UPDATE users SET is_active = false WHERE id = $1 RETURNING id", [id])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" })
    }

    res.json({ message: "Usuario eliminado exitosamente" })
  } catch (error) {
    console.error("Error eliminando usuario:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

module.exports = router
