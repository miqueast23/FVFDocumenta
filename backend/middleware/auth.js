const jwt = require("jsonwebtoken")
const pool = require("../config/database")

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers["authorization"]
  const token = authHeader && authHeader.split(" ")[1]

  if (!token) {
    return res.status(401).json({ error: "Token de acceso requerido" })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Verificar que el usuario existe y está activo
    const userResult = await pool.query(
      `SELECT u.*, r.name as role_name, r.permissions 
       FROM users u 
       JOIN roles r ON u.role_id = r.id 
       WHERE u.id = $1 AND u.is_active = true`,
      [decoded.userId],
    )

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: "Usuario no válido" })
    }

    req.user = userResult.rows[0]
    next()
  } catch (error) {
    console.error("Error de autenticación:", error)
    return res.status(403).json({ error: "Token no válido" })
  }
}

const authorize = (permissions) => {
  return (req, res, next) => {
    const userPermissions = req.user.permissions

    // Admin tiene todos los permisos
    if (userPermissions.all) {
      return next()
    }

    // Verificar permisos específicos
    const hasPermission = permissions.some((permission) => userPermissions[permission])

    if (!hasPermission) {
      return res.status(403).json({ error: "No tienes permisos para esta acción" })
    }

    next()
  }
}

module.exports = { authenticateToken, authorize }
