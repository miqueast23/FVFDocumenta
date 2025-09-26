const express = require("express")
const pool = require("../config/database")

const router = express.Router()

// Obtener notificaciones del usuario
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 20, unread_only = false } = req.query
    const offset = (page - 1) * limit

    let query = `
      SELECT n.*, p.first_name as player_first_name, p.last_name as player_last_name
      FROM notifications n
      LEFT JOIN players p ON n.player_id = p.id
      WHERE n.recipient_id = $1
    `

    const params = [req.user.id]
    let paramCount = 1

    if (unread_only === "true") {
      paramCount++
      query += ` AND n.is_read = false`
    }

    query += ` ORDER BY n.created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`
    params.push(limit, offset)

    const result = await pool.query(query, params)

    // Contar total
    let countQuery = `SELECT COUNT(*) FROM notifications WHERE recipient_id = $1`
    const countParams = [req.user.id]

    if (unread_only === "true") {
      countQuery += ` AND is_read = false`
    }

    const countResult = await pool.query(countQuery, countParams)
    const total = Number.parseInt(countResult.rows[0].count)

    res.json({
      notifications: result.rows,
      pagination: {
        page: Number.parseInt(page),
        limit: Number.parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error obteniendo notificaciones:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Marcar notificación como leída
router.put("/:id/read", async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query(
      "UPDATE notifications SET is_read = true WHERE id = $1 AND recipient_id = $2 RETURNING *",
      [id, req.user.id],
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Notificación no encontrada" })
    }

    res.json({
      message: "Notificación marcada como leída",
      notification: result.rows[0],
    })
  } catch (error) {
    console.error("Error marcando notificación como leída:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Marcar todas las notificaciones como leídas
router.put("/read-all", async (req, res) => {
  try {
    const result = await pool.query(
      "UPDATE notifications SET is_read = true WHERE recipient_id = $1 AND is_read = false RETURNING *",
      [req.user.id],
    )

    res.json({
      message: "Todas las notificaciones marcadas como leídas",
      count: result.rowCount,
    })
  } catch (error) {
    console.error("Error marcando todas las notificaciones como leídas:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Eliminar notificación
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query("DELETE FROM notifications WHERE id = $1 AND recipient_id = $2 RETURNING id", [
      id,
      req.user.id,
    ])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Notificación no encontrada" })
    }

    res.json({ message: "Notificación eliminada exitosamente" })
  } catch (error) {
    console.error("Error eliminando notificación:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Obtener conteo de notificaciones no leídas
router.get("/unread-count", async (req, res) => {
  try {
    const result = await pool.query("SELECT COUNT(*) FROM notifications WHERE recipient_id = $1 AND is_read = false", [
      req.user.id,
    ])

    res.json({ count: Number.parseInt(result.rows[0].count) })
  } catch (error) {
    console.error("Error obteniendo conteo de notificaciones:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

module.exports = router
