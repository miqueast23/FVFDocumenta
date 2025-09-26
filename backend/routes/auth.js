const express = require("express")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const { body, validationResult } = require("express-validator")
const pool = require("../config/database")

const router = express.Router()

// Registro de usuario
router.post(
  "/register",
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
       VALUES ($1, $2, $3, $4, $5) RETURNING id, email, first_name, last_name`,
        [email, passwordHash, firstName, lastName, roleId],
      )

      res.status(201).json({
        message: "Usuario creado exitosamente",
        user: result.rows[0],
      })
    } catch (error) {
      console.error("Error en registro:", error)
      res.status(500).json({ error: "Error interno del servidor" })
    }
  },
)

// Login
router.post("/login", [body("email").isEmail().normalizeEmail(), body("password").exists()], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const { email, password } = req.body

    // Buscar usuario
    const result = await pool.query(
      `SELECT u.*, r.name as role_name, r.permissions 
       FROM users u 
       JOIN roles r ON u.role_id = r.id 
       WHERE u.email = $1 AND u.is_active = true`,
      [email],
    )

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Credenciales inválidas" })
    }

    const user = result.rows[0]

    // Verificar contraseña
    const isValidPassword = await bcrypt.compare(password, user.password_hash)
    if (!isValidPassword) {
      return res.status(401).json({ error: "Credenciales inválidas" })
    }

    // Generar JWT
    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role_name }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "24h",
    })

    // Remover password_hash de la respuesta
    delete user.password_hash

    res.json({
      message: "Login exitoso",
      token,
      user,
    })
  } catch (error) {
    console.error("Error en login:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Verificar token
router.get("/verify", async (req, res) => {
  const authHeader = req.headers["authorization"]
  const token = authHeader && authHeader.split(" ")[1]

  if (!token) {
    return res.status(401).json({ error: "Token requerido" })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const result = await pool.query(
      `SELECT u.*, r.name as role_name, r.permissions 
       FROM users u 
       JOIN roles r ON u.role_id = r.id 
       WHERE u.id = $1 AND u.is_active = true`,
      [decoded.userId],
    )

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Usuario no válido" })
    }

    const user = result.rows[0]
    delete user.password_hash

    res.json({ user })
  } catch (error) {
    res.status(403).json({ error: "Token no válido" })
  }
})

module.exports = router
