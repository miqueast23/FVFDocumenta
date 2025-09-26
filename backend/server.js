const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
const compression = require("compression")
const morgan = require("morgan")
const rateLimit = require("express-rate-limit")
const cron = require("node-cron")
require("dotenv").config()

const authRoutes = require("./routes/auth")
const userRoutes = require("./routes/users")
const teamRoutes = require("./routes/teams")
const categoryRoutes = require("./routes/categories")
const playerRoutes = require("./routes/players")
const documentRoutes = require("./routes/documents")
const convocationRoutes = require("./routes/convocations")
const convocationConfirmationRoutes = require("./routes/convocationConfirmation")
const notificationRoutes = require("./routes/notifications")
const dashboardRoutes = require("./routes/dashboard")

const { checkExpiringDocuments } = require("./services/notificationService")
const { authenticateToken } = require("./middleware/auth")

const app = express()
const PORT = process.env.PORT || 3000

// Middleware de seguridad
app.use(helmet())
app.use(compression())
app.use(morgan("combined"))

// Rate limiting
/*const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // límite de 100 requests por ventana por IP
})
app.use(limiter)*/

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:8080",
    credentials: true,
  }),
)
app.use(cors());

// Body parsing
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true, limit: "10mb" }))

// Servir archivos estáticos
app.use("/uploads", express.static("uploads"))

// Rutas
app.use("/auth", authRoutes)
app.use("/users", authenticateToken, userRoutes)
app.use("/teams", authenticateToken, teamRoutes)
app.use("/categories", authenticateToken, categoryRoutes)
app.use("/players", authenticateToken, playerRoutes)
app.use("/documents", authenticateToken, documentRoutes)
app.use("/convocations", authenticateToken, convocationRoutes)
app.use("/convocation-confirmation", convocationConfirmationRoutes)
app.use("/notifications", authenticateToken, notificationRoutes)
app.use("/dashboard", authenticateToken, dashboardRoutes)

// Ruta de salud
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() })
})

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({
    error: "Algo salió mal!",
    message: process.env.NODE_ENV === "development" ? err.message : "Error interno del servidor",
  })
})

// Ruta 404
app.use("*", (req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" })
})

// Cron job para verificar documentos próximos a vencer (diario a las 6 AM)
cron.schedule("0 6 * * *", async () => {
  console.log("Verificando documentos próximos a vencer...")
  try {
    await checkExpiringDocuments()
  } catch (error) {
    console.error("Error en verificación de documentos:", error)
  }
})

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`)
})

module.exports = app
