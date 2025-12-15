import dotenv from 'dotenv'

// Load environment variables from .env file
dotenv.config()

interface EnvConfig {
  // Server Configuration
  PORT: number
  NODE_ENV: string
  
  // Database
  DATABASE_URL: string
  
  // JWT Configuration
  JWT_SECRET: string
  JWT_EXPIRES_IN: string
  
  // CORS Configuration
  FRONTEND_URL: string
  
  // Application Configuration
  APP_NAME: string
  APP_URL: string
  
  // Stripe Configuration
  STRIPE_SECRET_KEY: string
  STRIPE_WEBHOOK_SECRET: string
}

// Validate required environment variables
const requiredEnvVars = [
  'DATABASE_URL',
  'JWT_SECRET',
  'FRONTEND_URL',
  'STRIPE_SECRET_KEY',
  'STRIPE_WEBHOOK_SECRET',
]

const missingEnvVars = requiredEnvVars.filter(
  (varName) => !process.env[varName]
)

if (missingEnvVars.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missingEnvVars.join(', ')}`
  )
}

// Export validated environment configuration
export const env: EnvConfig = {
  // Server Configuration
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // Database
  DATABASE_URL: process.env.DATABASE_URL!,
  
  // JWT Configuration
  JWT_SECRET: process.env.JWT_SECRET!,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  
  // CORS Configuration
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',
  
  // Application Configuration
  APP_NAME: process.env.APP_NAME || 'Cricket Score SaaS',
  APP_URL: process.env.APP_URL || `http://localhost:${process.env.PORT || '5000'}`,
  
  // Stripe Configuration
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY!,
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET!,
}

// Validate PORT is a valid number
if (isNaN(env.PORT) || env.PORT < 1 || env.PORT > 65535) {
  throw new Error('PORT must be a number between 1 and 65535')
}

// Validate NODE_ENV
if (!['development', 'production', 'test'].includes(env.NODE_ENV)) {
  throw new Error('NODE_ENV must be one of: development, production, test')
}

export default env
