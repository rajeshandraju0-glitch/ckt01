import { Request, Response, NextFunction } from 'express'
import { AppError } from '../middleware/errorHandler'
import { validateRegisterBody, validateLoginBody } from '../utils/validation'
import { hashPassword, comparePassword } from '../utils/password'
import { generateToken } from '../utils/jwt'
import prisma from '../config/database'
import { RegisterBody, LoginBody, UserRole } from '../types'

/**
 * Register a new user
 * POST /api/auth/register
 */
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Validate request body
    const validation = validateRegisterBody(req.body)
    if (!validation.valid || !validation.data) {
      throw new AppError(validation.message || 'Invalid request data', 400)
    }

    const { name, email, password, role, organizationId } = validation.data

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      throw new AppError('User with this email already exists', 409)
    }

    // Validate organization if provided
    if (organizationId) {
      const organization = await prisma.organization.findUnique({
        where: { id: organizationId },
      })

      if (!organization) {
        throw new AppError('Organization not found', 404)
      }
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role as UserRole,
        organizationId: organizationId || null,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        organizationId: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role as UserRole,
      organizationId: user.organizationId || undefined,
    })

    // Send response
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user,
        token,
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Login user
 * POST /api/auth/login
 */
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Validate request body
    const validation = validateLoginBody(req.body)
    if (!validation.valid || !validation.data) {
      throw new AppError(validation.message || 'Invalid request data', 400)
    }

    const { email, password, role } = validation.data

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    })

    if (!user) {
      throw new AppError('Invalid email or password', 401)
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password)
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401)
    }

    // Check role if specified
    if (role && user.role !== role) {
      throw new AppError('Invalid role for this account', 403)
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    })

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role as UserRole,
      organizationId: user.organizationId || undefined,
    })

    // Prepare user data (exclude password)
    const userData = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      organizationId: user.organizationId,
      organization: user.organization,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }

    // Send response
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: userData,
        token,
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Get current user profile
 * GET /api/auth/me
 * Requires authentication
 */
export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // User is attached to request by auth middleware
    const userId = (req as any).user?.userId

    if (!userId) {
      throw new AppError('User not authenticated', 401)
    }

    // Fetch user from database
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        organizationId: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
        lastLoginAt: true,
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
            logo: true,
          },
        },
      },
    })

    if (!user) {
      throw new AppError('User not found', 404)
    }

    res.status(200).json({
      success: true,
      data: {
        user,
      },
    })
  } catch (error) {
    next(error)
  }
}

