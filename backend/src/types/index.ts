// TypeScript type definitions for the backend

// User role types
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  USER = 'USER',
}

// JWT Payload interface
export interface JWTPayload {
  userId: string
  email: string
  role: UserRole
  organizationId?: string
}

// Request with authenticated user
import { Request } from 'express'

export interface AuthRequest extends Request {
  user?: JWTPayload
}

// Register request body
export interface RegisterBody {
  name: string
  email: string
  password: string
  role?: UserRole
  organizationId?: string
}

// Login request body
export interface LoginBody {
  email: string
  password: string
  role?: UserRole
}
