import app from './app'
import env from './config/env'

// Start server
const PORT = env.PORT

const server = app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════════════╗
  ║                                                       ║
  ║   🏏 Cricket Score SaaS Backend Server                ║
  ║                                                       ║
  ║   Server running on: http://localhost:${PORT}          ║
  ║   Environment: ${env.NODE_ENV.padEnd(30)}║
  ║   Health check: http://localhost:${PORT}/api/health    ║
  ║                                                       ║
  ╚═══════════════════════════════════════════════════════╝
  `)
})

// Graceful shutdown
const gracefulShutdown = (signal: string) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`)
  
  server.close(() => {
    console.log('HTTP server closed.')
    process.exit(0)
  })

  // Force close after 10 seconds
  setTimeout(() => {
    console.error('Forced shutdown after timeout')
    process.exit(1)
  }, 10000)
}

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
process.on('SIGINT', () => gracefulShutdown('SIGINT'))

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: Error) => {
  console.error('Unhandled Rejection:', reason)
  gracefulShutdown('unhandledRejection')
})

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  console.error('Uncaught Exception:', error)
  gracefulShutdown('uncaughtException')
})

export default server
