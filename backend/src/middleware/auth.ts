import { Request, Response, NextFunction } from 'express'
import { AppError } from './errorHandler'
import { verifyToken, extractTokenFromHeader } from '../utils/jwt'
import { AuthRequest, JWTPayload, UserRole } from '../types'

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization
    const token = extractTokenFromHeader(authHeader)

    if (!token) {
      throw new AppError('No token provided. Authorization required.', 401)
    }

    // Verify token
    const decoded = verifyToken(token) as JWTPayload

    // Attach user to request
    ;(req as AuthRequest).user = decoded

    next()
  } catch (error) {
    if (error instanceof AppError) {
      next(error)
    } else {
      next(new AppError('Invalid or expired token', 401))
    }
  }
}

/**
 * Role-based access control middleware
 * Checks if user has required role(s)
 */
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const user = (req as AuthRequest).user

      if (!user) {
        throw new AppError('User not authenticated', 401)
      }

      // Check if user's role is in allowed roles
      if (!allowedRoles.includes(user.role)) {
        throw new AppError(
          `Access denied. Required role: ${allowedRoles.join(' or ')}`,
          403
        )
      }

      next()
    } catch (error) {
      next(error)
    }
  }
}

/**
 * Middleware to check if user is Super Admin
 */
export const requireSuperAdmin = authorize(UserRole.SUPER_ADMIN)

/**
 * Middleware to check if user is Admin or Super Admin
 */
export const requireAdmin = authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN)

/**
 * Middleware to check if user is authenticated (any role)
 */
export const requireAuth = authenticate
