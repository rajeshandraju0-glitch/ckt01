import { Request, Response, NextFunction } from 'express'
import { AppError } from '../middleware/errorHandler'
import { AuthRequest } from '../types'
import { validateCreateTeam, generateSlug } from '../utils/tournament.validation'
import prisma from '../config/database'

/**
 * Create a new team
 * POST /api/tournaments/:tournamentId/teams
 * Admin only
 */
export const createTeam = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = (req as AuthRequest).user
    if (!user) {
      throw new AppError('User not authenticated', 401)
    }

    const { tournamentId } = req.params

    // Validate request body
    const validation = validateCreateTeam(req.body)
    if (!validation.valid || !validation.data) {
      throw new AppError(validation.message || 'Invalid team data', 400)
    }

    // Check if tournament exists and user has access
    const tournament = await prisma.tournament.findUnique({
      where: { id: tournamentId },
    })

    if (!tournament) {
      throw new AppError('Tournament not found', 404)
    }

    // Check access
    if (user.role !== 'SUPER_ADMIN') {
      if (tournament.organizationId !== user.organizationId) {
        throw new AppError('Access denied', 403)
      }
    }

    // Check max teams limit
    if (tournament.maxTeams) {
      const teamCount = await prisma.team.count({
        where: { tournamentId },
      })
      if (teamCount >= tournament.maxTeams) {
        throw new AppError(`Maximum teams limit (${tournament.maxTeams}) reached`, 400)
      }
    }

    const { name, shortName, logo } = validation.data

    // Generate slug
    const baseSlug = generateSlug(name)
    let slug = baseSlug
    let counter = 1

    // Ensure slug is unique
    while (await prisma.team.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`
      counter++
    }

    // Create team
    const team = await prisma.team.create({
      data: {
        name,
        slug,
        shortName,
        logo,
        tournamentId,
        organizationId: user.organizationId || null,
      },
      include: {
        tournament: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        organization: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            players: true,
          },
        },
      },
    })

    res.status(201).json({
      success: true,
      message: 'Team created successfully',
      data: { team },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Get teams for a tournament
 * GET /api/tournaments/:tournamentId/teams
 * Authenticated users
 */
export const getTournamentTeams = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { tournamentId } = req.params
    const user = (req as AuthRequest).user

    // Check if tournament exists
    const tournament = await prisma.tournament.findUnique({
      where: { id: tournamentId },
    })

    if (!tournament) {
      throw new AppError('Tournament not found', 404)
    }

    // Check access
    if (user?.role !== 'SUPER_ADMIN') {
      if (tournament.organizationId && tournament.organizationId !== user?.organizationId) {
        throw new AppError('Access denied', 403)
      }
    }

    // Get teams
    const teams = await prisma.team.findMany({
      where: { tournamentId },
      include: {
        _count: {
          select: {
            players: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    })

    res.status(200).json({
      success: true,
      data: { teams },
    })
  } catch (error) {
    next(error)
  }
}

