const PdfPrinter = require("pdfmake")
const fs = require("fs").promises
const path = require("path")
const pool = require("../config/database")

class PDFService {
  constructor() {
    this.fondo = path.join(__dirname, "../assets/fondofvf.png")
    this.sello = path.join(__dirname, "../assets/SELLO_CONVOCATORIA.png")
    this.firma = path.join(__dirname, "../assets/FIRMA_CONVOCATORIA.png")

    // Definir las fuentes para pdfmake
    this.fonts = {
      Helvetica: {
        normal: "Helvetica",
        bold: "Helvetica-Bold",
        italics: "Helvetica-Oblique",
        bolditalics: "Helvetica-BoldOblique",
      },
    }

    this.printer = new PdfPrinter(this.fonts)
  }

  async generateConvocationPDF(convocation, player, createdByUser) {
    const convocationCategory = await pool.query("SELECT name FROM categories WHERE id = $1", [convocation.category_id])

    // Preparar fechas
    const creationDate = new Date(convocation.created_at).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })

    const formatDate = (dateString) => {
        if (!dateString) return ''
        return new Date(dateString).toLocaleDateString("es-ES", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }).replaceAll('/', '.');
    }

    const startDate = formatDate(convocation.start_date)
    const endDate = formatDate(convocation.end_date)
    const trainingDate = formatDate(convocation.training_date)
    const competitionStartDate = formatDate(convocation.competition_start_date)
    const competitionEndDate = formatDate(convocation.competition_end_date)
    
    // Términos dependientes del género
    const playerWord = convocation.gender === 'Femenino' ? 'jugadora' : 'jugador';
    const playerPrefix = convocation.gender === 'Femenino' ? 'la' : 'el';
    const playerPrefixUpper = convocation.gender === 'Femenino' ? 'La' : 'El';
    const playerLetterEnd = convocation.gender === 'Femenino' ? 'a' : 'o';
    const principlesText = convocation.gender === 'Femenino' ? 'para el fútbol femenino' : 'para el fútbol masculino';
    
    const docDefinition = {
      pageSize: "A4",
      pageMargins: [50, 50, 50, 50],
      background: {
        image: this.fondo,
        width: 595.28,
        height: 841.89,
      },
      content: [
        // Header (espacios en blanco para alinear con el fondo)
        { text: "", margin: [0, 80, 0, 0] }, 

        // Destinatario
        { text: `Sres. ${player.team_name || "CLUB DEPORTIVO"}`, style: "bold" },
        { text: "Presidente y demás miembros", style: "bold", margin: [0, 0, 0, 15] },

        // Asunto con fondo gris
        {
          table: {
            widths: ["*"],
            body: [
              [
                {
                  text: [
                    { text: " Asunto: ", style: "bold" },
                    { text: convocation.title, style: "bold" },
                  ],
                  fillColor: "#dddddd",
                  border: [true, true, true, true],
                  borderWidth: 0.5,
                  margin: [1, 1, 1, 1],
                },
              ],
            ],
          },
          layout: {
            defaultBorder: true,
          },
          margin: [0, 0, 0, 20],
        },
        
        // Fecha
        { text: `Caracas, ${creationDate}`, alignment: "right", margin: [0, 0, 0, 20] },

        // Saludo
        { text: "Estimados Señores:", margin: [0, 0, 0, 15] },

        // Cuerpo del mensaje principal
        {
          text: [
            "En esta oportunidad me dirijo a ustedes para saludarles y a la vez comunicarles, que nuestro ",
            { text: `Seleccionador ${convocation.convocation_type}, `, bold: false },
            { text: `${createdByUser.first_name.toUpperCase()} ${createdByUser.last_name.toUpperCase()}`, bold: true },
            `, ha convocado a ${playerPrefix} siguiente ${playerWord} a participar en la `,
            { text: `${convocation.description || ''}`, bold: true},
            convocation.event_month ? ` correspondiente al mes de ${convocation.event_month}`: '',
            `, la cual se llevará a cabo en la ciudad de `,
            { text: `${convocation.city}, ${convocation.country}`, bold: true },
            ` del `,
            { text: `${startDate}`, bold: true },
            ` al `,
            { text: `${endDate}`, bold: true },
            convocation.preparation_for ? `, para realizar la preparación para la ` : '.',
            { text: `${convocation.preparation_for || ''}`, bold: true },
            convocation.training_date ? `. Posteriormente, la selección viajará a ` : '',
            { text: `${convocation.training_city} - ${convocation.training_country }`, bold: true },
            { text: ` el `, bold: false },
            { text: `${trainingDate}`, bold: true },
            convocation.competition_start_date ? ` para continuar con los entrenamientos y se incorporará a la competición desde el` : '',
            { text: ` ${competitionStartDate}`, bold: true },
            { text: ` al `, bold: false },
            { text: `${competitionStartDate}.`, bold: true },
          ],
          alignment: "justify",
          lineHeight: 1.3,
          margin: [0, 0, 0, 15],
        },

        convocation.is_fifa_date ?
        {
          table: {
            widths: ["*"],
            body: [
              [
                {
                  text: `Convocatoria que se realiza en cumplimiento con el Reglamento sobre el Estatuto y Transferencia de los jugadores, correspondiente a los principios establecidos ${principlesText}. ${playerPrefixUpper} ${playerWord} estará de regreso en su club al finalizar sus compromisos con la selección.`,
                  //fillColor: "#e8ff52",
                  border: [false, false, false, false],
                  margin: [1, 1, 1, 1],
                  alignment: "justify",
                },
              ],
            ],
          },
          layout: "noBorders",
          margin: [0, 0, 0, 15],
        } : '',

        // Nombre del jugador
        { text: `• ${player.first_name.toUpperCase()} ${player.last_name.toUpperCase()}`, margin: [20, 0, 0, 20], bold: true },

        // Lugares de concentración, con "Lugar de Concentración:" en negrita
        { text: [{ text: 'Lugar de Concentración: ', bold: true }, { text: convocation.location || 'A confirmar' }], margin: [0, 0, 0, 5] },
        ...(convocation.training_location ? [{ text: [{ text: 'Lugar de Concentración: ', bold: true }, {text: `${convocation.training_location}`}], margin: [0, 0, 0, 20] }] : []),

        // Petición final
        { text: `Por tal motivo, pedimos a ustedes sírvanse comunicarle a ${playerPrefix} ${playerWord} convocad${playerLetterEnd}.`, alignment: "justify", lineHeight: 1.3, margin: [0, 0, 0, 20] },

        // Nota de no hacer pública
        { text: "Por favor no hacer pública esta convocatoria en ningún medio ni red social hasta tanto la FVF la haga oficial oportunamente.", alignment: "justify", lineHeight: 1.3, margin: [0, 0, 0, 40], bold: true, italics: true },
        
        // Firma
        { text: "Atentamente,", alignment: "center", margin: [0, 0, 0, 70] },
        { text: "DAVID QUINTANILLA", style: "bold", alignment: "center", margin: [0, 0, 0, 5] },
        { text: "Secretario General", style: "bold", alignment: "center", margin: [0, 0, 0, 5] },
        { text: "Federación Venezolana de Fútbol", style: "bold", alignment: "center" },
        {
          columns: [
            {
              image: this.firma,
              width: 150,
              height: 50,
              alignment: "center",
              margin: [0, -80, 0, 0],
            },
            {
              image: this.sello,
              width: 80,
              height: 80,
              alignment: "center",
              margin: [0, -100, 0, 0],
            },
          ],
          margin: [150, -10, 0, 0],
        },
      ],

      styles: {
        bold: { bold: true, font: "Helvetica" },
      },

      defaultStyle: {
        fontSize: 11,
        font: "Helvetica",
        color: "#000000",
      },
    }

    return new Promise((resolve, reject) => {
      try {
        const pdfDoc = this.printer.createPdfKitDocument(docDefinition)
        const chunks = []

        pdfDoc.on("data", (chunk) => chunks.push(chunk))
        pdfDoc.on("end", () => resolve(Buffer.concat(chunks)))
        pdfDoc.on("error", reject)

        pdfDoc.end()
      } catch (error) {
        reject(error)
      }
    })
  }

  async savePDF(pdfBuffer, filename) {
    const uploadsDir = path.join(__dirname, "../uploads/convocations")
    await fs.mkdir(uploadsDir, { recursive: true })
    const filePath = path.join(uploadsDir, filename)
    await fs.writeFile(filePath, pdfBuffer)
    return `/uploads/convocations/${filename}`
  }
}

module.exports = new PDFService()
