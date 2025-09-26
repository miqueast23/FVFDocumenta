const express = require("express")
const pool = require("../config/database")

const router = express.Router()

// Obtener estadísticas del dashboard
router.get("/stats", async (req, res) => {
  try {
    // Estadísticas generales
    const [playersResult, teamsResult, documentsResult, expiringSoonResult] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM players WHERE is_active = true"),
      pool.query("SELECT COUNT(*) FROM teams WHERE is_active = true"),
      pool.query("SELECT COUNT(*) FROM player_documents"),
      pool.query(`
        SELECT COUNT(*) FROM player_documents 
        WHERE expiration_date IS NOT NULL 
        AND expiration_date <= CURRENT_DATE + INTERVAL '30 days'
        AND expiration_date >= CURRENT_DATE
      `),
    ])

    // Documentos por tipo
    const documentsByTypeResult = await pool.query(`
      SELECT dt.name, COUNT(pd.id) as count
      FROM document_types dt
      LEFT JOIN player_documents pd ON dt.id = pd.document_type_id
      WHERE dt.is_active = true
      GROUP BY dt.id, dt.name
      ORDER BY count DESC
    `)

    // Jugadores por equipo
    const playersByTeamResult = await pool.query(`
      SELECT t.name, t.category, t.gender, COUNT(p.id) as player_count
      FROM teams t
      LEFT JOIN players p ON t.id = p.team_id AND p.is_active = true
      WHERE t.is_active = true
      GROUP BY t.id, t.name, t.category, t.gender
      ORDER BY player_count DESC
    `)

    // Documentos próximos a vencer por mes
    const expiringByMonthResult = await pool.query(`
      SELECT 
        DATE_TRUNC('month', expiration_date) as month,
        COUNT(*) as count
      FROM player_documents
      WHERE expiration_date IS NOT NULL 
      AND expiration_date >= CURRENT_DATE
      AND expiration_date <= CURRENT_DATE + INTERVAL '12 months'
      GROUP BY DATE_TRUNC('month', expiration_date)
      ORDER BY month
    `)

    res.json({
      stats: {
        totalPlayers: Number.parseInt(playersResult.rows[0].count),
        totalTeams: Number.parseInt(teamsResult.rows[0].count),
        totalDocuments: Number.parseInt(documentsResult.rows[0].count),
        expiringSoon: Number.parseInt(expiringSoonResult.rows[0].count),
      },
      documentsByType: documentsByTypeResult.rows,
      playersByTeam: playersByTeamResult.rows,
      expiringByMonth: expiringByMonthResult.rows,
    })
  } catch (error) {
    console.error("Error obteniendo estadísticas:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Obtener actividad reciente
router.get("/recent-activity", async (req, res) => {
  try {
    const { limit = 10 } = req.query

    const result = await pool.query(
      `
      (
        SELECT 'player_created' as type, p.first_name || ' ' || p.last_name as description,
               p.created_at as timestamp, 'success' as status
        FROM players p
        WHERE p.created_at >= CURRENT_DATE - INTERVAL '30 days'
      )
      UNION ALL
      (
        SELECT 'document_uploaded' as type, 
               p.first_name || ' ' || p.last_name || ' - ' || dt.name as description,
               pd.created_at as timestamp, 'info' as status
        FROM player_documents pd
        JOIN players p ON pd.player_id = p.id
        JOIN document_types dt ON pd.document_type_id = dt.id
        WHERE pd.created_at >= CURRENT_DATE - INTERVAL '30 days'
      )
      UNION ALL
      (
        SELECT 'convocation_created' as type, c.title as description,
               c.created_at as timestamp, 'warning' as status
        FROM convocations c
        WHERE c.created_at >= CURRENT_DATE - INTERVAL '30 days'
      )
      ORDER BY timestamp DESC
      LIMIT $1
    `,
      [limit],
    )

    res.json(result.rows)
  } catch (error) {
    console.error("Error obteniendo actividad reciente:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

module.exports = router
