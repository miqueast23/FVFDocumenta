const pool = require("../config/database")
const emailService = require("./emailService")

const checkExpiringDocuments = async () => {
  try {
    // Obtener documentos que vencen en 30 días o menos
    const result = await pool.query(`
      SELECT pd.*, p.first_name, p.last_name, p.email, dt.name as document_type_name,
             t.name as team_name, (pd.expiration_date - CURRENT_DATE) as days_until_expiration
      FROM player_documents pd
      JOIN players p ON pd.player_id = p.id
      JOIN document_types dt ON pd.document_type_id = dt.id
      LEFT JOIN teams t ON p.team_id = t.id
      WHERE pd.expiration_date IS NOT NULL 
      AND pd.expiration_date <= CURRENT_DATE + INTERVAL '30 days'
      AND pd.expiration_date >= CURRENT_DATE
    `)

    const expiringDocs = result.rows

    // Crear notificaciones para usuarios especialistas y admin
    const usersResult = await pool.query(`
      SELECT u.* FROM users u 
      JOIN roles r ON u.role_id = r.id 
      WHERE r.name IN ('admin', 'especialista') AND u.is_active = true
    `)

    for (const doc of expiringDocs) {
      const message = `El documento ${doc.document_type_name} de ${doc.first_name} ${doc.last_name} vence en ${doc.days_until_expiration} días (${new Date(doc.expiration_date).toLocaleTimeString([], {year: 'numeric', month: 'numeric', day: 'numeric'})})`

      for (const user of usersResult.rows) {
        // Verificar si ya existe una notificación reciente para este documento
        const existingNotification = await pool.query(
          `
          SELECT id FROM notifications 
          WHERE document_id = $1 AND recipient_id = $2 
          AND created_at > CURRENT_DATE - INTERVAL '7 days'
        `,
          [doc.id, user.id],
        )

        if (existingNotification.rows.length === 0) {
          // Crear notificación
          await pool.query(
            `
            INSERT INTO notifications (type, title, message, recipient_id, player_id, document_id)
            VALUES ($1, $2, $3, $4, $5, $6)
          `,
            ["document_expiring", "Documento próximo a vencer", message, user.id, doc.player_id, doc.id],
          )

          // Enviar email si es crítico (menos de 7 días)
          if (doc.days_until_expiration <= 15) {
            await emailService.sendExpirationAlert(user.email, doc)
          }
        }
      }
    }

    console.log(`Procesados ${expiringDocs.length} documentos próximos a vencer`)
    return expiringDocs
  } catch (error) {
    console.error("Error verificando documentos próximos a vencer:", error)
    throw error
  }
}

const createNotification = async (type, title, message, recipientId, playerId = null, documentId = null) => {
  try {
    const result = await pool.query(
      `
      INSERT INTO notifications (type, title, message, recipient_id, player_id, document_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `,
      [type, title, message, recipientId, playerId, documentId],
    )

    return result.rows[0]
  } catch (error) {
    console.error("Error creando notificación:", error)
    throw error
  }
}

module.exports = {
  checkExpiringDocuments,
  createNotification,
}
