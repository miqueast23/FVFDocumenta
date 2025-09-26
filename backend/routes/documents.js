const express = require("express")
const multer = require("multer")
const path = require("path")
const fs = require("fs").promises
const mime = require("mime-types")
const archiver = require("archiver")
const { body, validationResult } = require("express-validator")
const pool = require("../config/database")
const { authorize } = require("../middleware/auth")

const router = express.Router()

// Configuración de multer para subida de documentos
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../uploads/documents")
    try {
      await fs.mkdir(uploadPath, { recursive: true })
      cb(null, uploadPath)
    } catch (error) {
      cb(error)
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9)
    cb(null, uniqueSuffix + path.extname(file.originalname))
  },
})

const upload = multer({
  storage,
  limits: {
    fileSize: Number.parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)

    if (mimetype && extname) {
      return cb(null, true)
    } else {
      cb(new Error("Tipo de archivo no permitido"))
    }
  },
})

// Subir documento - Ruta mejorada para el formulario de jugadores
router.post("/upload", authorize(["create"]), upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Archivo requerido" })
    }

    // Solo devolver la URL del archivo subido
    // El documento se asociará al jugador cuando se guarde el formulario
    res.status(201).json({
      message: "Documento subido exitosamente",
      url: "/uploads/documents/" + req.file.filename,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
    })
  } catch (error) {
    console.error("Error subiendo documento:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Obtener todos los documentos con filtros y paginación
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 20, playerId, documentTypeId, status } = req.query

    // Construir consulta base con joins
    let query = `
      SELECT 
        pd.*, 
        p.first_name, 
        p.last_name, 
        p.photo_url as player_photo,
        p.ci,
        dt.name as document_type_name,
        dt.is_required,
        t.name as team_name,
        u.first_name as uploaded_by_name,
        u.last_name as uploaded_by_lastname
      FROM player_documents pd
      JOIN players p ON pd.player_id = p.id
      JOIN document_types dt ON pd.document_type_id = dt.id
      LEFT JOIN teams t ON p.team_id = t.id
      LEFT JOIN users u ON pd.uploaded_by = u.id
    `

    const whereClauses = []
    const params = []

    // Filtros
    if (playerId) {
      whereClauses.push(`pd.player_id = $${params.length + 1}`)
      params.push(playerId)
    }

    if (documentTypeId) {
      whereClauses.push(`pd.document_type_id = $${params.length + 1}`)
      params.push(documentTypeId)
    }

    // Filtro por estado (vencimiento)
    if (status) {
      const today = new Date().toISOString().split("T")[0]
      if (status === "expired") {
        whereClauses.push(`pd.expiration_date < $${params.length + 1}`)
        params.push(today)
      } else if (status === "expiring") {
        whereClauses.push(`
          pd.expiration_date >= $${params.length + 1} 
          AND pd.expiration_date <= $${params.length + 2}
        `)
        params.push(today, new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0])
      } else if (status === "valid") {
        whereClauses.push(`(pd.expiration_date IS NULL OR pd.expiration_date >= $${params.length + 1})`)
        params.push(today)
      }
    }

    // Aplicar WHERE si hay filtros
    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(" AND ")}`
    }

    // Contar total de documentos (para paginación)
    const countQuery = `SELECT COUNT(*) FROM (${query}) as total`
    const countResult = await pool.query(countQuery, params)
    const total = Number.parseInt(countResult.rows[0].count)

    // Aplicar paginación
    query += `
      ORDER BY pd.created_at DESC
      LIMIT $${params.length + 1} 
      OFFSET $${params.length + 2}
    `
    params.push(limit, (page - 1) * limit)

    // Ejecutar consulta final
    const result = await pool.query(query, params)

    res.json({
      documents: result.rows,
      pagination: {
        page: Number.parseInt(page),
        limit: Number.parseInt(limit),
        total,
      },
    })
  } catch (error) {
    console.error("Error obteniendo documentos:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Obtener tipos de documentos
router.get("/types", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM document_types WHERE is_active = true ORDER BY name")
    res.json(result.rows)
  } catch (error) {
    console.error("Error obteniendo tipos de documentos:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Obtener todos los tipos de documentos
router.get("/all-types", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM document_types ORDER BY name")
    res.json(result.rows)
  } catch (error) {
    console.error("Error obteniendo tipos de documentos:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Crear tipo de documento
router.post(
  "/types",
  authorize(["create"]),
  [body("name").trim().isLength({ min: 1 }), body("description").optional().trim()],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { name, description, isRequired } = req.body

      const result = await pool.query(
        "INSERT INTO document_types (name, description, is_required) VALUES ($1, $2, $3) RETURNING *",
        [name, description, isRequired || false],
      )

      res.status(201).json({
        message: "Tipo de documento creado exitosamente",
        documentType: result.rows[0],
      })
    } catch (error) {
      console.error("Error creando tipo de documento:", error)
      res.status(500).json({ error: "Error interno del servidor" })
    }
  },
)

// Actualizar tipo de documento
router.put(
  "/types/:id",
  authorize(["update"]), // O el permiso que consideres adecuado, ej: ["admin"]
  [
    body("name").trim().isLength({ min: 1 }).withMessage("El nombre es requerido."),
    body("description").optional().trim(),
    body("isRequired").isBoolean().withMessage("isRequired debe ser un valor booleano."),
    body("isActive").isBoolean().withMessage("isActive debe ser un valor booleano."),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { id } = req.params
      const { name, description, isRequired, isActive } = req.body

      const result = await pool.query(
        `UPDATE document_types 
         SET name = $1, description = $2, is_required = $3, is_active = $4
         WHERE id = $5
         RETURNING *`,
        [name, description, isRequired, isActive, id],
      )

      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Tipo de documento no encontrado" })
      }

      res.json({
        message: "Tipo de documento actualizado exitosamente",
        documentType: result.rows[0],
      })
    } catch (error) {
      console.error("Error actualizando tipo de documento:", error)
      res.status(500).json({ message: "Error interno del servidor" })
    }
  },
)

// Obtener documentos de un jugador
router.get("/player/:playerId", async (req, res) => {
  try {
    const { playerId } = req.params

    const result = await pool.query(
      `
      SELECT pd.*, dt.name as document_type_name, dt.is_required,
             u.first_name as uploaded_by_name, u.last_name as uploaded_by_lastname
      FROM player_documents pd
      JOIN document_types dt ON pd.document_type_id = dt.id
      LEFT JOIN users u ON pd.uploaded_by = u.id
      WHERE pd.player_id = $1
      ORDER BY pd.created_at DESC
    `,
      [playerId],
    )

    res.json(result.rows)
  } catch (error) {
    console.error("Error obteniendo documentos:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

router.get("/view/:id", async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query("SELECT * FROM player_documents WHERE id = $1", [id])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Documento no encontrado" })
    }

    const document = result.rows[0]
    const filePath = "." + document.file_path

    try {
      await fs.access(filePath)

      // Leer el archivo como buffer
      const fileBuffer = await fs.readFile(filePath)

      // Convertir a base64
      const base64String = fileBuffer.toString("base64")

      // Obtener el tipo MIME
      const mimeType = mime.lookup(document.file_name) || "application/octet-stream"

      // Devolver la respuesta con los datos necesarios
      res.json({
        success: true,
        data: {
          base64: base64String,
          mimeType: mimeType,
          fileName: document.file_name,
        },
      })
    } catch (error) {
      console.log(error)
      res.status(404).json({ error: "Archivo no encontrado en el servidor" })
    }
  } catch (error) {
    console.error("Error obteniendo documento:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Descargar documento
router.get("/download/:id", async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query("SELECT * FROM player_documents WHERE id = $1", [id])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Documento no encontrado" })
    }

    const document = result.rows[0]
    const filePath = document.file_path

    try {
      await fs.access("." + filePath)
      res.download("." + filePath, document.file_name)
    } catch (error) {
      res.status(404).json({ error: "Archivo no encontrado en el servidor" })
    }
  } catch (error) {
    console.error("Error descargando documento:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Eliminar documento
router.delete("/:id", authorize(["delete"]), async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query("SELECT file_path FROM player_documents WHERE id = $1", [id])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Documento no encontrado" })
    }

    const filePath = result.rows[0].file_path

    // Eliminar de la base de datos
    await pool.query("DELETE FROM player_documents WHERE id = $1", [id])

    // Eliminar archivo físico
    try {
      await fs.unlink("." + filePath)
    } catch (error) {
      console.warn("No se pudo eliminar el archivo físico:", error)
    }

    res.json({ message: "Documento eliminado exitosamente" })
  } catch (error) {
    console.error("Error eliminando documento:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Obtener documentos próximos a vencer
router.get("/expiring", async (req, res) => {
  try {
    const { days = 30, type, noExpired } = req.query

    const result = await pool.query(
      `
      SELECT pd.*, p.first_name, p.last_name, p.email, dt.name as document_type_name,
             t.name as team_name, (pd.expiration_date - CURRENT_DATE) as days_until_expiration
      FROM player_documents pd
      JOIN players p ON pd.player_id = p.id
      JOIN document_types dt ON pd.document_type_id = dt.id
      LEFT JOIN teams t ON p.team_id = t.id
      WHERE pd.expiration_date IS NOT NULL 
      AND ((
        pd.expiration_date <= CURRENT_DATE + INTERVAL '${Number.parseInt(days)} days'
        AND pd.expiration_date >= CURRENT_DATE
      ) ${!noExpired ? "OR (pd.expiration_date < NOW())" : ""})
      ${type ? "AND pd.document_type_id = $1" : ""}
      ORDER BY pd.expiration_date ASC
    `,
      type ? [type] : [],
    )

    res.json(result.rows)
  } catch (error) {
    console.error("Error obteniendo documentos próximos a vencer:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

router.post("/toggleTypeStatus", async (req, res) => {
  try {
    const { id, is_active } = req.body

    const result = await pool.query(
      `
      UPDATE document_types SET is_active = $1
      WHERE id = $2
    `,
      [is_active, id],
    )

    res.json({ ok: result.rowCount > 0 })
  } catch (error) {
    console.error("Error actualizando estado del tipo:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

module.exports = router
