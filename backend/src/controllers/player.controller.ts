import { Request, Response, NextFunction } from 'express'
import { AppError } from '../middleware/errorHandler'
import { AuthRequest } from '../types'
import { validateCreatePlayer, generateSlug } from '../utils/tournament.validation'
import prisma from '../config/database'

/**
 * Create a new player
 * POST /api/teams/:teamId/players
 * Admin only
 */
export const createPlayer = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = (req as AuthRequest).user
    if (!user) {
      throw new AppError('User not authenticated', 401)
    }

    const { teamId } = req.params

    // Validate request body
    const validation = validateCreatePlayer(req.body)
    if (!validation.valid || !validation.data) {
      throw new AppError(validation.message || 'Invalid player data', 400)
    }

    // Check if team exists and user has access
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: {
        tournament: true,
        organization: true,
      },
    })

    if (!team) {
      throw new AppError('Team not found', 404)
    }

    // Check access
    if (user.role !== 'SUPER_ADMIN') {
      if (team.organizationId !== user.organizationId) {
        throw new AppError('Access denied', 403)
      }
    }

    const { name, dateOfBirth, nationality, role, jerseyNumber, photo } = validation.data

    // Check if jersey number is already taken in the team
    if (jerseyNumber) {
      const existingPlayer = await prisma.player.findFirst({
        where: {
          teamId,
          jerseyNumber,
        },
      })
      if (existingPlayer) {
        throw new AppError(`Jersey number ${jerseyNumber} is already taken in this team`, 400)
      }
    }

    // Generate slug
    const baseSlug = generateSlug(name)
    let slug = baseSlug
    let counter = 1

    // Ensure slug is unique
    while (await prisma.player.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`
      counter++
    }

    // Create player
    const player = await prisma.player.create({
      data: {
        name,
        slug,
        dateOfBirth,
        nationality,
        role,
        jerseyNumber,
        photo,
        teamId,
      },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            slug: true,
            tournament: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    })

    res.status(201).json({
      success: true,
      message: 'Player created successfully',
      data: { player },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Get players for a team
 * GET /api/teams/:teamId/players
 * Authenticated users
 */
export const getTeamPlayers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { teamId } = req.params
    const user = (req as AuthRequest).user

    // Check if team exists
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: {
        tournament: true,
        organization: true,
      },
    })

    if (!team) {
      throw new AppError('Team not found', 404)
    }

    // Check access
    if (user?.role !== 'SUPER_ADMIN') {
      if (team.organizationId && team.organizationId !== user?.organizationId) {
        throw new AppError('Access denied', 403)
      }
    }

    // Get players
    const players = await prisma.player.findMany({
      where: { teamId },
      orderBy: [
        { jerseyNumber: 'asc' },
        { name: 'asc' },
      ],
    })

    res.status(200).json({
      success: true,
      data: { players },
    })
  } catch (error) {
    next(error)
  }
}

