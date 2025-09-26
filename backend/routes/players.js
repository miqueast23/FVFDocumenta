const express = require("express")
const { body, validationResult } = require("express-validator")
const pool = require("../config/database")
const { authorize } = require("../middleware/auth")
const multer = require("multer")
const path = require("path")
const fs = require("fs").promises

const router = express.Router()

// Obtener todos los jugadores con filtros
router.get("/", async (req, res) => {
  try {
    const { team_id, search, page = 1, limit = 20 } = req.query
    const offset = (page - 1) * limit

    let query = `
      SELECT 
          p.*, 
          t.name as team_name, 
          t.category, 
          t.gender,
          COUNT(pd.id) as document_count,
          SUM(CASE WHEN pd.expiration_date < CURRENT_DATE THEN 1 ELSE 0 END) as expired_documents,
          SUM(CASE WHEN pd.expiration_date >= CURRENT_DATE AND pd.expiration_date <= (CURRENT_DATE + INTERVAL '1 month') THEN 1 ELSE 0 END) as documents_expiring_soon
      FROM 
          players p
      LEFT JOIN 
          teams t ON p.team_id = t.id
      LEFT JOIN 
          player_documents pd ON p.id = pd.player_id
      WHERE 
          p.is_active = true
    `

    const params = []
    let paramCount = 0

    if (team_id) {
      paramCount++
      query += ` AND p.team_id = $${paramCount}`
      params.push(team_id)
    }

    if (search) {
      paramCount++
      query += ` AND (p.first_name ILIKE $${paramCount} OR p.last_name ILIKE $${paramCount} OR p.ci ILIKE $${paramCount})`
      params.push(`%${search}%`)
    }

    query += ` GROUP BY p.id, t.name, t.category, t.gender ORDER BY p.last_name, p.first_name`
    query += ` LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`
    params.push(limit, offset)

    const result = await pool.query(query, params)

    // Contar total para paginación
    let countQuery = `SELECT COUNT(DISTINCT p.id) FROM players p LEFT JOIN teams t ON p.team_id = t.id WHERE p.is_active = true`
    const countParams = []
    let countParamCount = 0

    if (team_id) {
      countParamCount++
      countQuery += ` AND p.team_id = $${countParamCount}`
      countParams.push(team_id)
    }

    if (search) {
      countParamCount++
      countQuery += ` AND (p.first_name ILIKE $${countParamCount} OR p.last_name ILIKE $${countParamCount} OR p.ci ILIKE $${countParamCount})`
      countParams.push(`%${search}%`)
    }

    const countResult = await pool.query(countQuery, countParams)
    const total = Number.parseInt(countResult.rows[0].count)

    res.json({
      players: result.rows,
      pagination: {
        page: Number.parseInt(page),
        limit: Number.parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error obteniendo jugadores:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Ruta para obtener jugadores con documentos faltantes
router.get("/missing-documents", async (req, res) => {
  try {
    const { teamId } = req.query
    const currentDate = new Date().toISOString().split('T')[0]

    // 1. Obtener todos los tipos de documentos requeridos
    const requiredDocsQuery = await pool.query(
      "SELECT id, name FROM document_types WHERE is_active = true AND is_required = true",
    )
    const requiredDocTypes = requiredDocsQuery.rows

     // Obtener todos los tipos de documentos
    const allDocsQuery = await pool.query(
      "SELECT id, name FROM document_types",
    )
    const allDocTypes = allDocsQuery.rows

    if (requiredDocTypes.length === 0) {
      return res.json({ players: [] })
    }

    // 2. Obtener todos los jugadores activos (opcionalmente filtrados por equipo)
    let playersQuery
    const queryParams = []

    let baseQuery = `
      SELECT 
        p.id, 
        p.ci,
        p.first_name, 
        p.last_name, 
        p.email,
        p.photo_url,
        t.name as team_name,
        t.category as team_category
      FROM players p
      LEFT JOIN teams t ON p.team_id = t.id
      WHERE p.is_active = true
    `

    if (teamId) {
      baseQuery += ` AND p.team_id = $1`
      queryParams.push(teamId)
    }

    baseQuery += ` ORDER BY p.last_name, p.first_name`

    playersQuery = await pool.query(baseQuery, queryParams)
    const players = playersQuery.rows

    // 3. Para cada jugador, verificar documentos faltantes y vencidos
    const playersWithDocIssues = await Promise.all(
      players.map(async (player) => {
        // Obtener documentos existentes del jugador
        const playerDocsQuery = await pool.query(
          `SELECT document_type_id, expiration_date FROM player_documents WHERE player_id = $1`,
          [player.id]
        );
        
        const existingDocs = playerDocsQuery.rows;
        const existingDocTypes = existingDocs.map((doc) => doc.document_type_id);

        // Documentos faltantes (no existen)
        const missingDocuments = requiredDocTypes
          .filter((docType) => !existingDocTypes.includes(docType.id))
          .map((docType) => docType.name);

        // Documentos vencidos (existen pero expiraron)
        const expiredDocuments = existingDocs
          .filter(doc => {
            const docType = requiredDocTypes.find(dt => dt.id === doc.document_type_id);
            return docType && doc.expiration_date && new Date(doc.expiration_date) < new Date(currentDate);
          })
          .map((doc) => allDocTypes.find(d => d.id == doc.document_type_id)?.name);

        // Combinar ambos tipos de problemas
        const allIssues = [...missingDocuments, ...expiredDocuments];

        return {
          ...player,
          missing_documents: allIssues,
          missing_count: allIssues.length,
        };
      }),
    );

    // Filtrar solo jugadores con documentos faltantes
    const filteredPlayers = playersWithDocIssues.filter((player) => player.missing_count > 0)

    res.json({
      players: filteredPlayers,
      required_document_types: requiredDocTypes.map((doc) => doc.name),
      total_players: players.length,
      players_with_missing_docs: filteredPlayers.length,
      compliance_percentage:
        players.length > 0 ? Math.round(((players.length - filteredPlayers.length) / players.length) * 100) : 100,
    })
  } catch (error) {
    console.error("Error obteniendo jugadores con documentos vencidos o faltantes:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Obtener jugador por ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query(
      `
      SELECT p.*, t.name as team_name, t.category, t.gender
      FROM players p
      LEFT JOIN teams t ON p.team_id = t.id
      WHERE p.id = $1 AND p.is_active = true
    `,
      [id],
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Jugador no encontrado" })
    }

    // Obtener documentos del jugador
    const documentsResult = await pool.query(
      `
      SELECT pd.*, dt.name as document_type_name
      FROM player_documents pd
      JOIN document_types dt ON pd.document_type_id = dt.id
      WHERE pd.player_id = $1
      ORDER BY pd.created_at DESC
    `,
      [id],
    )

    // Obtener representantes del jugador
    const representativesResult = await pool.query(
      `
      SELECT r.*, d.file_path as document_path, d.file_name as document_name
      FROM player_representatives r
      LEFT JOIN player_representative_documents d ON r.id = d.representative_id
      WHERE r.player_id = $1
      ORDER BY r.created_at ASC
    `,
      [id],
    )

    const player = result.rows[0]
    player.documents = documentsResult.rows
    player.representatives = representativesResult.rows

    res.json(player)
  } catch (error) {
    console.error("Error obteniendo jugador:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Crear jugador
router.post(
  "/",
  authorize(["create"]),
  [
    body("ci").trim().isLength({ min: 1 }),
    body("firstName").trim().isLength({ min: 1 }),
    body("lastName").trim().isLength({ min: 1 }),
    body("email").isEmail().normalizeEmail(),
    body("birthDate").isISO8601(),
  ],
  async (req, res) => {
    const client = await pool.connect()

    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const {
        ci,
        firstName,
        lastName,
        email,
        phone,
        passportNumber,
        birthDate,
        teamId,
        position,
        jerseyNumber,
        photoUrl,
        documents = [],
        representatives = [],
      } = req.body

      // Verificar si CI o email ya existen
      const existingPlayer = await client.query("SELECT id FROM players WHERE ci = $1 OR email = $2", [ci, email])

      if (existingPlayer.rows.length > 0) {
        return res.status(400).json({ error: "Ya existe un jugador con esa CI o email" })
      }

      // Calcular edad del jugador
      const today = new Date()
      const birthDateObj = new Date(birthDate)
      let age = today.getFullYear() - birthDateObj.getFullYear()
      const monthDiff = today.getMonth() - birthDateObj.getMonth()
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDateObj.getDate())) {
        age--
      }

      // Verificar si es menor de edad y tiene representante
      const isMinor = age < 18
      if (isMinor && (!representatives || representatives.length === 0)) {
        return res.status(400).json({ error: "Los jugadores menores de edad deben tener al menos un representante" })
      }

      await client.query("BEGIN")

      // Crear jugador
      const playerResult = await client.query(
        `
        INSERT INTO players (ci, first_name, last_name, email, phone, passport_number, 
                            birth_date, team_id, position, jersey_number, photo_url)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
      `,
        [ci, firstName, lastName, email, phone, passportNumber, birthDate, teamId, position, jerseyNumber, photoUrl],
      )

      const player = playerResult.rows[0]

      // Crear documentos si existen
      if (documents && documents.length > 0) {
        for (const doc of documents) {
          if (doc.filePath && doc.documentTypeId) {
            await client.query(
              `
              INSERT INTO player_documents (player_id, document_type_id, file_name, file_path, 
                                           expiration_date, notes, uploaded_by)
              VALUES ($1, $2, $3, $4, $5, $6, $7)
              `,
              [
                player.id,
                doc.documentTypeId,
                doc.filePath
                  .split("/")
                  .pop(), // Extraer nombre del archivo
                doc.filePath,
                doc.expirationDate || null,
                doc.notes || null,
                req.user.id,
              ],
            )
          }
        }
      }

      // Crear representantes si existen
      if (representatives && representatives.length > 0) {
        for (const rep of representatives) {
          // Insertar representante
          const repResult = await client.query(
            `
            INSERT INTO player_representatives (
              player_id, ci, first_name, last_name, email, phone, created_by
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
            `,
            [
              player.id,
              rep.ci,
              rep.firstName,
              rep.lastName,
              rep.email,
              rep.phone,
              req.user.id
            ]
          )
          
          const representative = repResult.rows[0]
          
          // Si tiene documento de identidad, guardarlo
          if (rep.documentPath) {
            await client.query(
              `
              INSERT INTO player_representative_documents (
                representative_id, file_name, file_path, uploaded_by
              )
              VALUES ($1, $2, $3, $4)
              `,
              [
                representative.id,
                rep.documentPath.split("/").pop(),
                rep.documentPath,
                req.user.id
              ]
            )
          }
        }
      }

      await client.query("COMMIT")

      res.status(201).json({
        message: "Jugador creado exitosamente",
        player: player,
      })
    } catch (error) {
      await client.query("ROLLBACK")
      console.error("Error creando jugador:", error)
      res.status(500).json({ error: "Error interno del servidor" })
    } finally {
      client.release()
    }
  },
)

// Actualizar jugador
router.put(
  "/:id",
  authorize(["update"]),
  [
    body("ci").trim().isLength({ min: 1 }),
    body("firstName").trim().isLength({ min: 1 }),
    body("lastName").trim().isLength({ min: 1 }),
    body("email").isEmail().normalizeEmail(),
    body("birthDate").isISO8601(),
  ],
  async (req, res) => {
    const client = await pool.connect()

    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { id } = req.params
      const {
        ci,
        firstName,
        lastName,
        email,
        phone,
        passportNumber,
        birthDate,
        teamId,
        position,
        jerseyNumber,
        photoUrl,
        documents = [],
        representatives = [],
      } = req.body

      // Verificar si CI o email ya existen en otro jugador
      const existingPlayer = await client.query("SELECT id FROM players WHERE (ci = $1 OR email = $2) AND id != $3", [
        ci,
        email,
        id,
      ])

      if (existingPlayer.rows.length > 0) {
        return res.status(400).json({ error: "Ya existe otro jugador con esa CI o email" })
      }

      // Calcular edad del jugador
      const today = new Date()
      const birthDateObj = new Date(birthDate)
      let age = today.getFullYear() - birthDateObj.getFullYear()
      const monthDiff = today.getMonth() - birthDateObj.getMonth()
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDateObj.getDate())) {
        age--
      }

      // Verificar si es menor de edad y tiene representante
      const isMinor = age < 18
      if (isMinor && (!representatives || representatives.length === 0)) {
        return res.status(400).json({ error: "Los jugadores menores de edad deben tener al menos un representante" })
      }

      await client.query("BEGIN")

      // Actualizar jugador
      const playerResult = await client.query(
        `
        UPDATE players 
        SET ci = $1, first_name = $2, last_name = $3, email = $4, phone = $5, 
            passport_number = $6, birth_date = $7, team_id = $8, position = $9, 
            jersey_number = $10, photo_url = $11, updated_at = CURRENT_TIMESTAMP
        WHERE id = $12 AND is_active = true
        RETURNING *
      `,
        [
          ci,
          firstName,
          lastName,
          email,
          phone,
          passportNumber,
          birthDate,
          teamId,
          position,
          jerseyNumber,
          photoUrl,
          id,
        ],
      )

      if (playerResult.rows.length === 0) {
        await client.query("ROLLBACK")
        return res.status(404).json({ error: "Jugador no encontrado" })
      }

      const player = playerResult.rows[0]

      // Gestionar documentos
      if (documents && documents.length > 0) {
        // Obtener documentos existentes
        const existingDocsResult = await client.query(
          "SELECT id, document_type_id FROM player_documents WHERE player_id = $1",
          [id],
        )
        const existingDocs = existingDocsResult.rows

        // Procesar cada documento
        for (const doc of documents) {
          if (doc.filePath && doc.documentTypeId) {
            const existingDoc = existingDocs.find((ed) => ed.document_type_id === doc.documentTypeId)

            if (existingDoc && doc.id) {
              // Actualizar documento existente
              await client.query(
                `
                UPDATE player_documents 
                SET file_name = $1, file_path = $2, expiration_date = $3, notes = $4, updated_at = CURRENT_TIMESTAMP
                WHERE id = $5 AND player_id = $6
                `,
                [
                  doc.filePath.split("/").pop(),
                  doc.filePath,
                  doc.expirationDate || null,
                  doc.notes || null,
                  doc.id,
                  id,
                ],
              )
            } else if (!existingDoc) {
              // Crear nuevo documento
              await client.query(
                `
                INSERT INTO player_documents (player_id, document_type_id, file_name, file_path, 
                                             expiration_date, notes, uploaded_by)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                `,
                [
                  id,
                  doc.documentTypeId,
                  doc.filePath.split("/").pop(),
                  doc.filePath,
                  doc.expirationDate || null,
                  doc.notes || null,
                  req.user.id,
                ],
              )
            }
          }
        }

        // Eliminar documentos que ya no están en la lista (solo opcionales)
        const currentDocTypeIds = documents.map((doc) => doc.documentTypeId).filter(Boolean)
        const docsToDelete = existingDocs.filter((ed) => !currentDocTypeIds.includes(ed.document_type_id))

        for (const docToDelete of docsToDelete) {
          // Verificar que no sea un documento requerido antes de eliminar
          const docTypeResult = await client.query("SELECT is_required FROM document_types WHERE id = $1", [
            docToDelete.document_type_id,
          ])

          if (docTypeResult.rows.length > 0 && !docTypeResult.rows[0].is_required) {
            await client.query("DELETE FROM player_documents WHERE id = $1", [docToDelete.id])
          }
        }
      }

      // Gestionar representantes
      if (representatives && representatives.length > 0) {
        // Obtener representantes existentes
        const existingRepsResult = await client.query(
          "SELECT id, ci FROM player_representatives WHERE player_id = $1",
          [id]
        )
        const existingReps = existingRepsResult.rows
        
        // Procesar cada representante
        for (const rep of representatives) {
          // Buscar si ya existe un representante con la misma CI
          const existingRep = existingReps.find(er => er.ci === rep.ci)
          
          if (existingRep && rep.id) {
            // Actualizar representante existente
            await client.query(
              `
              UPDATE player_representatives
              SET first_name = $1, last_name = $2, email = $3, phone = $4, updated_at = CURRENT_TIMESTAMP
              WHERE id = $5 AND player_id = $6
              `,
              [
                rep.firstName,
                rep.lastName,
                rep.email,
                rep.phone,
                existingRep.id,
                id
              ]
            )
            
            // Actualizar documento si existe
            if (rep.documentPath) {
              // Verificar si ya tiene documento
              const docResult = await client.query(
                "SELECT id FROM player_representative_documents WHERE representative_id = $1",
                [existingRep.id]
              )
              
              if (docResult.rows.length > 0) {
                // Actualizar documento existente
                await client.query(
                  `
                  UPDATE player_representative_documents
                  SET file_name = $1, file_path = $2, updated_at = CURRENT_TIMESTAMP
                  WHERE representative_id = $3
                  `,
                  [
                    rep.documentPath.split("/").pop(),
                    rep.documentPath,
                    existingRep.id
                  ]
                )
              } else {
                // Crear nuevo documento
                await client.query(
                  `
                  INSERT INTO player_representative_documents (
                    representative_id, file_name, file_path, uploaded_by
                  )
                  VALUES ($1, $2, $3, $4)
                  `,
                  [
                    existingRep.id,
                    rep.documentPath.split("/").pop(),
                    rep.documentPath,
                    req.user.id
                  ]
                )
              }
            }
          } else if (!existingRep) {
            // Crear nuevo representante
            const repResult = await client.query(
              `
              INSERT INTO player_representatives (
                player_id, ci, first_name, last_name, email, phone, created_by
              )
              VALUES ($1, $2, $3, $4, $5, $6, $7)
              RETURNING *
              `,
              [
                id,
                rep.ci,
                rep.firstName,
                rep.lastName,
                rep.email,
                rep.phone,
                req.user.id
              ]
            )
            
            const newRep = repResult.rows[0]
            
            // Si tiene documento de identidad, guardarlo
            if (rep.documentPath) {
              await client.query(
                `
                INSERT INTO player_representative_documents (
                  representative_id, file_name, file_path, uploaded_by
                )
                VALUES ($1, $2, $3, $4)
                `,
                [
                  newRep.id,
                  rep.documentPath.split("/").pop(),
                  rep.documentPath,
                  req.user.id
                ]
              )
            }
          }
        }
        
        // Eliminar representantes que ya no están en la lista
        const currentRepIds = representatives
          .map(rep => rep.id)
          .filter(Boolean)
        
        const currentRepCIs = representatives
          .map(rep => rep.ci)
          .filter(Boolean)
        
        const repsToDelete = existingReps.filter(er => 
          !currentRepIds.includes(er.id) && !currentRepCIs.includes(er.ci)
        )
        
        for (const repToDelete of repsToDelete) {
          // Eliminar documentos del representante primero
          await client.query(
            "DELETE FROM player_representative_documents WHERE representative_id = $1",
            [repToDelete.id]
          )
          
          // Eliminar representante
          await client.query(
            "DELETE FROM player_representatives WHERE id = $1",
            [repToDelete.id]
          )
        }
      } else if (!isMinor) {
        // Si no es menor y no se enviaron representantes, eliminar todos los existentes
        await client.query(
          `
          DELETE FROM player_representative_documents
          WHERE representative_id IN (
            SELECT id FROM player_representatives WHERE player_id = $1
          )
          `,
          [id]
        )
        
        await client.query(
          "DELETE FROM player_representatives WHERE player_id = $1",
          [id]
        )
      }

      await client.query("COMMIT")

      res.json({
        message: "Jugador actualizado exitosamente",
        player: player,
      })
    } catch (error) {
      await client.query("ROLLBACK")
      console.error("Error actualizando jugador:", error)
      res.status(500).json({ error: "Error interno del servidor" })
    } finally {
      client.release()
    }
  },
)

// Eliminar jugador (soft delete)
router.delete("/:id", authorize(["delete"]), async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query("UPDATE players SET is_active = false WHERE id = $1 RETURNING id", [id])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Jugador no encontrado" })
    }

    res.json({ message: "Jugador eliminado exitosamente" })
  } catch (error) {
    console.error("Error eliminando jugador:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Configuración de multer para subida de archivos
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../uploads/photos")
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
    const allowedTypes = /jpeg|jpg|png/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)

    if (mimetype && extname) {
      return cb(null, true)
    } else {
      cb(new Error("Tipo de archivo no permitido"))
    }
  },
})

// Subir foto
router.post("/upload", authorize(["create"]), upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Archivo requerido" })
    }

    res.status(201).json({
      message: "Foto subida exitosamente",
      url: "/uploads/photos/" + req.file.filename,
    })
  } catch (error) {
    console.error("Error subiendo la foto:", error)
    res.status(500).json({ error: "Error interno del servidor" })
  }
})

// Ruta para ver documento de representante (convertido a base64)
router.get("/representatives/:id/document/view", async (req, res) => {
  try {
    const { id } = req.params;
    
    // Obtener información del documento del representante
    const docResult = await pool.query(
      `
      SELECT rd.*, r.first_name, r.last_name
      FROM player_representative_documents rd
      JOIN player_representatives r ON rd.representative_id = r.id
      WHERE rd.representative_id = $1
      `,
      [id]
    );
    
    if (docResult.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: "Documento no encontrado" 
      });
    }
    
    const document = docResult.rows[0];
    
    // Ruta completa al archivo
    const filePath = path.join(__dirname, "..", document.file_path);
    
    // Verificar si el archivo existe
    try {
      await fs.access(filePath);
    } catch (error) {
      return res.status(404).json({ 
        success: false, 
        error: "Archivo no encontrado en el servidor" 
      });
    }
    
    // Leer el archivo
    const fileData = await fs.readFile(filePath);
    
    // Determinar el tipo MIME
    const mimeType = getMimeType(document.file_name);
    
    // Convertir a base64
    const base64Data = fileData.toString("base64");
    
    res.json({
      success: true,
      data: {
        base64: base64Data,
        mimeType: mimeType,
        fileName: document.file_name,
        representativeName: `${document.first_name} ${document.last_name}`
      }
    });
  } catch (error) {
    console.error("Error obteniendo documento de representante:", error);
    res.status(500).json({ 
      success: false, 
      error: "Error interno del servidor" 
    });
  }
});

// Ruta para descargar documento de representante
router.get("/representatives/:id/document/download", async (req, res) => {
  try {
    const { id } = req.params;
    
    // Obtener información del documento del representante
    const docResult = await pool.query(
      `
      SELECT rd.*, r.first_name, r.last_name
      FROM player_representative_documents rd
      JOIN player_representatives r ON rd.representative_id = r.id
      WHERE rd.representative_id = $1
      `,
      [id]
    );
    
    if (docResult.rows.length === 0) {
      return res.status(404).json({ error: "Documento no encontrado" });
    }
    
    const document = docResult.rows[0];
    
    // Ruta completa al archivo
    const filePath = path.join(__dirname, "..", document.file_path);
    
    // Verificar si el archivo existe
    try {
      await fs.access(filePath);
    } catch (error) {
      return res.status(404).json({ error: "Archivo no encontrado en el servidor" });
    }
    
    // Enviar el archivo
    await fs.access(filePath)
    res.download(filePath, document.file_name)
  } catch (error) {
    console.error("Error descargando documento de representante:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// Función auxiliar para determinar el tipo MIME basado en la extensión del archivo
function getMimeType(fileName) {
  const extension = path.extname(fileName).toLowerCase();
  
  const mimeTypes = {
    '.pdf': 'application/pdf',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.xls': 'application/vnd.ms-excel',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.txt': 'text/plain'
  };
  
  return mimeTypes[extension] || 'application/octet-stream';
}

module.exports = router