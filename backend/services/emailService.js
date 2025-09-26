const nodemailer = require("nodemailer")
const pool = require("../config/database")
const dayjs = require('dayjs');
const pdfService = require("./pdfService")

// Configurar transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

const URL = process.env.FRONTEND_URL;

const calculateAge = (birthDate) => {
  return dayjs().diff(dayjs(birthDate), 'year');
};

const sendConvocationEmail = async (playerEmail, convocation, playerName, player, pdfBuffer) => {
  try {
    const convocationPlayer = await pool.query(
      "SELECT convocation_players.id, teams.name AS team_name FROM convocation_players INNER JOIN players ON players.id = convocation_players.player_id LEFT JOIN teams ON players.team_id = teams.id WHERE convocation_id = $1 AND player_id = $2",
      [convocation.id, player.id],
    )

    if(convocationPlayer.rows.length < 1) {
      console.error("Error enviando email de convocatoria: no se encontró el registro.")
      throw new Error("Error enviando email de convocatoria: no se encontró el registro.")
    }

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: playerEmail,
      subject: `Convocatoria: ${convocation.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #890a0a;">Convocatoria Oficial</h2>
          <p>Estimado/a <strong>${playerName}</strong>,</p>
          
          <p>Has sido convocado/a para el siguiente evento:</p>
          
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #1f2937;">${convocation.title}</h3>
            <p><strong>Fecha:</strong> ${new Date(convocation.start_date).toLocaleDateString([], {year: 'numeric', month: 'numeric', day: 'numeric'})} al ${new Date(convocation.end_date).toLocaleDateString([], {year: 'numeric', month: 'numeric', day: 'numeric'})}</p>
            <p><strong>Hora:</strong> ${new Date('2025-01-01 ' + convocation.convocation_time).toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"})}</p>
            <p><strong>Ubicación:</strong> ${convocation.location || "Por confirmar"}</p>
            <p><strong>Descripción:</strong> ${convocation.description || "Sin descripción adicional"}</p>
          </div>
          
          <p>Por favor, confirma tu asistencia:</p>
          
          <div style="margin: 25px 0; text-align: center;">
            <a href="${URL}/convocation-confirmation/${convocationPlayer.rows[0].id}" style="display: inline-block; background-color: #10b981; color: white; padding: 12px 25px; margin: 0 10px; border-radius: 6px; text-decoration: none; font-weight: bold;">Confirmar</a>
            ${!convocation.is_fifa_date ? `
            <a href="${URL}/convocation-confirmation/${convocationPlayer.rows[0].id}" style="display: inline-block; background-color: #ef4444; color: white; padding: 12px 25px; margin: 0 10px; border-radius: 6px; text-decoration: none; font-weight: bold;">Rechazar</a>
            `:''
            }
          </div>
          
          <p style="margin-top: 30px;">
            Saludos cordiales,<br>
            <strong>Equipo de Gestión Deportiva</strong>
          </p>
        </div>
      `,
      attachments: [
        {
          filename: `${convocation.category_name.replaceAll('-', '')}-${convocationPlayer.rows[0].team_name}-${convocation.description}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    }

    if (convocation.attachment_path) {
      mailOptions.attachments.push({
        filename: `convocatoria_${convocation.id}.pdf`,
        path: `.${convocation.attachment_path}`,
        contentType: 'application/pdf'
      })
    }

    await transporter.sendMail(mailOptions)
    console.log(`Email de convocatoria enviado a ${playerEmail}`)
  } catch (error) {
    console.error("Error enviando email de convocatoria:", error)
    throw error
  }
}

const sendConvocationEmailToRepresentative = async (representativeEmail, convocation, playerName, representativeName, player) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: representativeEmail,
      subject: `Convocatoria para ${playerName}: ${convocation.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Convocatoria para Jugador Menor de Edad</h2>
          <p>Estimado/a <strong>${representativeName}</strong>,</p>
          
          <p>Como representante de <strong>${playerName}</strong>, te informamos que ha sido convocado/a para el siguiente evento:</p>
          
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #1f2937;">${convocation.title}</h3>
            <p><strong>Fecha:</strong> ${new Date(convocation.start_date).toLocaleDateString([], {year: 'numeric', month: 'numeric', day: 'numeric'})} al ${new Date(convocation.end_date).toLocaleDateString([], {year: 'numeric', month: 'numeric', day: 'numeric'})}</p>
            <p><strong>Hora:</strong> ${new Date('2025-01-01 ' + convocation.convocation_time).toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"})}</p>
            <p><strong>Ubicación:</strong> ${convocation.location || "Por confirmar"}</p>
            <p><strong>Descripción:</strong> ${convocation.description || "Sin descripción adicional"}</p>
          </div>
          
          <p>Te pedimos que coordines con ${playerName} para confirmar su asistencia.</p>
          
          <p style="margin-top: 30px;">
            Saludos cordiales,<br>
            <strong>Equipo de Gestión Deportiva</strong>
          </p>
        </div>
      `,
      attachments: []
    }

    if (convocation.attachment_path) {
      mailOptions.attachments.push({
        filename: `convocatoria_${convocation.id}.pdf`,
        path: `.${convocation.attachment_path}`,
        contentType: 'application/pdf'
      })
    }

    await transporter.sendMail(mailOptions)
    console.log(`Email de convocatoria enviado al representante ${representativeEmail} de ${playerName}`)
  } catch (error) {
    console.error("Error enviando email de convocatoria:", error)
    throw error
  }
}

const sendExpirationAlert = async (userEmail, document) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: `Alerta: Documento próximo a vencer - ${document.document_type_name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #dc2626;">⚠️ Alerta de Vencimiento</h2>
          
          <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 20px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #991b1b;">Documento próximo a vencer</h3>
            <p><strong>Jugador:</strong> ${document.first_name} ${document.last_name}</p>
            <p><strong>Documento:</strong> ${document.document_type_name}</p>
            <p><strong>Fecha de vencimiento:</strong> ${new Date(document.expiration_date).toLocaleTimeString([], {year: 'numeric', month: 'numeric', day: 'numeric'})}</p>
            <p><strong>Días restantes:</strong> ${document.days_until_expiration}</p>
            ${document.team_name ? `<p><strong>Equipo:</strong> ${document.team_name}</p>` : ""}
          </div>
          
          <p>Es necesario renovar este documento antes de su vencimiento para evitar problemas administrativos.</p>
          
          <p style="margin-top: 30px;">
            Sistema de Gestión de Jugadores
          </p>
        </div>
      `,
    }

    await transporter.sendMail(mailOptions)
    console.log(`Alerta de vencimiento enviada a ${userEmail}`)
  } catch (error) {
    console.error("Error enviando alerta de vencimiento:", error)
    throw error
  }
}

const sendBulkConvocationEmails = async (players, convocation, file = null) => {
  const results = []

  const convocationCreatedBy = await pool.query(
      "SELECT users.first_name, users.last_name FROM convocations INNER JOIN users ON users.id = convocations.created_by WHERE convocations.id = $1",
      [convocation.id],
  )

  const convocationCategory = await pool.query(
      "SELECT name FROM categories WHERE id = $1",
      [convocation.category_id],
  )

  convocation.category_name = convocationCategory.rows[0].name

  for (const player of players) {
     // Generar PDF personalizado para cada jugador
    const pdfBuffer = await pdfService.generateConvocationPDF(convocation, player, convocationCreatedBy.rows[0])

    // Crear nombre único para el archivo
    const filename = `convocatoria_${convocation.id}_${player.id}_${Date.now()}.pdf`

    // Guardar el PDF
    const pdfPath = await pdfService.savePDF(pdfBuffer, filename)

    const playerName = `${player.first_name} ${player.last_name}`;
    try {
      await sendConvocationEmail(player.email, convocation, playerName, player, pdfBuffer);
      results.push({ playerId: player.id, status: "sent", email: player.email });

      // Verificar si el jugador es menor de edad y enviar correo al representante
      const playerDetails = await pool.query("SELECT birth_date FROM players WHERE id = $1", [player.id]);
      if (playerDetails.rows.length > 0) {
        const birthDate = playerDetails.rows[0].birth_date;
        const age = calculateAge(birthDate);
        if (age < 18) {
          const representatives = await pool.query("SELECT email, first_name, last_name FROM player_representatives WHERE player_id = $1", [player.id]);
          for (const representative of representatives.rows) {
            await sendConvocationEmailToRepresentative(representative.email, convocation, playerName, `${representative.first_name} ${representative.last_name}`, player);
            results.push({ playerId: player.id, representativeEmail: representative.email, status: "sent", type: "representative" });
          }
        }
      }
    } catch (error) {
      console.error(`Error enviando email a ${player.email}:`, error);
      results.push({ playerId: player.id, status: "failed", email: player.email, error: error.message });
    }
  }
  return results
}

/*
const sendBulkConvocationEmails = async (players, convocation) => {
  const results = []

  const convocationCreatedBy = await pool.query(
      "SELECT users.first_name, users.last_name FROM convocations INNER JOIN users ON users.id = convocations.created_by WHERE convocations.id = $1",
      [convocation.id],
  )

  for (const player of players) {
    try {
      // Generar PDF personalizado para cada jugador
      const pdfBuffer = await pdfService.generateConvocationPDF(convocation, player, convocationCreatedBy.rows[0])

      // Crear nombre único para el archivo
      const filename = `convocatoria_${convocation.id}_${player.id}_${Date.now()}.pdf`

      // Guardar el PDF
      const pdfPath = await pdfService.savePDF(pdfBuffer, filename)

      // Preparar el contenido del email
      const eventDate = new Date(convocation.event_date).toLocaleDateString("es-ES", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })

      const eventTime = new Date(convocation.event_date).toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
      })

      const emailSubject = `Convocatoria Oficial - ${convocation.title}`

      const emailBody = `
Estimado/a ${player.first_name} ${player.last_name},

Es grato dirigirnos a usted en la oportunidad de saludarle y a la vez comunicarle, que ha sido convocado/a a participar en ${convocation.title.toUpperCase()} a realizarse en ${convocation.location || "la sede a confirmar"} el próximo ${eventDate}.

Deberá presentarse a las ${eventTime} horas en ${convocation.location || "el lugar indicado"}.

${convocation.description ? `\nDetalles adicionales:\n${convocation.description}\n` : ""}

IMPORTANTE: Por favor no hacer pública esta convocatoria en ningún medio ni red social hasta tanto la FVF la haga oficial.

Adjunto encontrará el documento oficial de convocatoria.

Atentamente,

DAVID QUINTANILLA
Secretario General
Federación Venezolana de Fútbol
      `.trim()

      // Configurar el email
      const mailOptions = {
        from: process.env.SMTP_FROM || "convocatorias@fvf.org.ve",
        to: player.email,
        subject: emailSubject,
        text: emailBody,
        attachments: [
          {
            filename: `Convocatoria_${player.first_name}_${player.last_name}.pdf`,
            content: pdfBuffer,
            contentType: "application/pdf",
          },
        ],
      }

      // Enviar el email
      await transporter.sendMail(mailOptions)

      results.push({
        playerId: player.id,
        playerName: `${player.first_name} ${player.last_name}`,
        email: player.email,
        status: "sent",
        pdfPath: pdfPath,
      })
    } catch (error) {
      console.error(`Error enviando email a ${player.email}:`, error)
      results.push({
        playerId: player.id,
        playerName: `${player.first_name} ${player.last_name}`,
        email: player.email,
        status: "failed",
        error: error.message,
      })
    }
  }

  return results
}
*/

module.exports = {
  sendConvocationEmail,
  sendExpirationAlert,
  sendBulkConvocationEmails,
}
