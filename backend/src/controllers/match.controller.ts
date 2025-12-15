import { Request, Response, NextFunction } from 'express'
import { AppError } from '../middleware/errorHandler'
import { AuthRequest } from '../types'
import { validateCreateMatch } from '../utils/tournament.validation'
import prisma from '../config/database'

/**
 * Create a new match
 * POST /api/tournaments/:tournamentId/matches
 * Admin only
 */
export const createMatch = async (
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
    const validation = validateCreateMatch(req.body)
    if (!validation.valid || !validation.data) {
      throw new AppError(validation.message || 'Invalid match data', 400)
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

    const { team1Id, team2Id, matchType, venue, scheduledDate } = validation.data

    // Check if teams exist and belong to the tournament
    const [team1, team2] = await Promise.all([
      prisma.team.findUnique({
        where: { id: team1Id },
      }),
      prisma.team.findUnique({
        where: { id: team2Id },
      }),
    ])

    if (!team1) {
      throw new AppError('Team 1 not found', 404)
    }

    if (!team2) {
      throw new AppError('Team 2 not found', 404)
    }

    // Verify teams belong to the tournament
    if (team1.tournamentId !== tournamentId) {
      throw new AppError('Team 1 does not belong to this tournament', 400)
    }

    if (team2.tournamentId !== tournamentId) {
      throw new AppError('Team 2 does not belong to this tournament', 400)
    }

    // Create match
    const match = await prisma.match.create({
      data: {
        tournamentId,
        team1Id,
        team2Id,
        matchType: matchType || tournament.format || null,
        venue,
        scheduledDate,
        status: 'SCHEDULED',
      },
      include: {
        tournament: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        team1: {
          select: {
            id: true,
            name: true,
            shortName: true,
            logo: true,
          },
        },
        team2: {
          select: {
            id: true,
            name: true,
            shortName: true,
            logo: true,
          },
        },
      },
    })

    res.status(201).json({
      success: true,
      message: 'Match created successfully',
      data: { match },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Get matches for a tournament
 * GET /api/tournaments/:tournamentId/matches
 * Authenticated users
 */
export const getTournamentMatches = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { tournamentId } = req.params
    const { status, page = '1', limit = '20' } = req.query
    const user = (req as AuthRequest).user

    const pageNum = parseInt(page as string, 10)
    const limitNum = parseInt(limit as string, 10)
    const skip = (pageNum - 1) * limitNum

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

    // Build where clause
    const where: any = { tournamentId }
    if (status && ['SCHEDULED', 'LIVE', 'COMPLETED', 'CANCELLED', 'ABANDONED'].includes(status as string)) {
      where.status = status
    }

    // Get matches
    const [matches, total] = await Promise.all([
      prisma.match.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { scheduledDate: 'asc' },
        include: {
          team1: {
            select: {
              id: true,
              name: true,
              shortName: true,
              logo: true,
            },
          },
          team2: {
            select: {
              id: true,
              name: true,
              shortName: true,
              logo: true,
            },
          },
          winner: {
            select: {
              id: true,
              name: true,
              shortName: true,
            },
          },
          _count: {
            select: {
              scores: true,
            },
          },
        },
      }),
      prisma.match.count({ where }),
    ])

    res.status(200).json({
      success: true,
      data: {
        matches,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Get all matches (for users to view)
 * GET /api/matches
 * Authenticated users
 */
export const getMatches = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status, tournamentId, page = '1', limit = '20' } = req.query
    const user = (req as AuthRequest).user

    const pageNum = parseInt(page as string, 10)
    const limitNum = parseInt(limit as string, 10)
    const skip = (pageNum - 1) * limitNum

    // Build where clause
    const where: any = {}

    // Filter by tournament
    if (tournamentId) {
      where.tournamentId = tournamentId as string
    }

    // Filter by status
    if (status && ['SCHEDULED', 'LIVE', 'COMPLETED', 'CANCELLED', 'ABANDONED'].includes(status as string)) {
      where.status = status
    }

    // For non-super-admin users, filter by organization
    if (user?.role !== 'SUPER_ADMIN') {
      if (user?.organizationId) {
        where.tournament = {
          organizationId: user.organizationId,
        }
      } else {
        // Users without organization can only see public tournaments' matches
        where.tournament = {
          organizationId: null,
        }
      }
    }

    // Get matches
    const [matches, total] = await Promise.all([
      prisma.match.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { scheduledDate: 'asc' },
        include: {
          tournament: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          team1: {
            select: {
              id: true,
              name: true,
              shortName: true,
              logo: true,
            },
          },
          team2: {
            select: {
              id: true,
              name: true,
              shortName: true,
              logo: true,
            },
          },
          winner: {
            select: {
              id: true,
              name: true,
              shortName: true,
            },
          },
        },
      }),
      prisma.match.count({ where }),
    ])

    res.status(200).json({
      success: true,
      data: {
        matches,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    })
  } catch (error) {
    next(error)
  }
}

