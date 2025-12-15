import { Request, Response, NextFunction } from 'express'
import { AppError } from '../middleware/errorHandler'
import { AuthRequest } from '../types'
import { validateCreateTournament, generateSlug } from '../utils/tournament.validation'
import prisma from '../config/database'

/**
 * Create a new tournament
 * POST /api/tournaments
 * Admin only
 */
export const createTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = (req as AuthRequest).user
    if (!user) {
      throw new AppError('User not authenticated', 401)
    }

    // Validate request body
    const validation = validateCreateTournament(req.body)
    if (!validation.valid || !validation.data) {
      throw new AppError(validation.message || 'Invalid tournament data', 400)
    }

    const { name, description, startDate, endDate, location, maxTeams, format } = validation.data

    // Generate slug
    const baseSlug = generateSlug(name)
    let slug = baseSlug
    let counter = 1

    // Ensure slug is unique
    while (await prisma.tournament.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`
      counter++
    }

    // Create tournament
    const tournament = await prisma.tournament.create({
      data: {
        name,
        slug,
        description,
        startDate,
        endDate,
        location,
        maxTeams,
        format,
        createdById: user.userId,
        organizationId: user.organizationId || null,
        status: 'DRAFT',
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    })

    res.status(201).json({
      success: true,
      message: 'Tournament created successfully',
      data: { tournament },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Get all tournaments
 * GET /api/tournaments
 * Authenticated users
 */
export const getTournaments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = (req as AuthRequest).user
    const { status, organizationId, page = '1', limit = '10' } = req.query

    const pageNum = parseInt(page as string, 10)
    const limitNum = parseInt(limit as string, 10)
    const skip = (pageNum - 1) * limitNum

    // Build where clause
    const where: any = {}

    // Filter by organization if user is not super admin
    if (user?.role !== 'SUPER_ADMIN') {
      if (user?.organizationId) {
        where.organizationId = user.organizationId
      } else {
        // Users without organization can only see public tournaments
        where.organizationId = null
      }
    } else if (organizationId) {
      where.organizationId = organizationId as string
    }

    // Filter by status
    if (status && ['DRAFT', 'UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'].includes(status as string)) {
      where.status = status
    }

    // Get tournaments
    const [tournaments, total] = await Promise.all([
      prisma.tournament.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          organization: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          _count: {
            select: {
              teams: true,
              matches: true,
            },
          },
        },
      }),
      prisma.tournament.count({ where }),
    ])

    res.status(200).json({
      success: true,
      data: {
        tournaments,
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
 * Get tournament by ID
 * GET /api/tournaments/:id
 * Authenticated users
 */
export const getTournamentById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params
    const user = (req as AuthRequest).user

    const tournament = await prisma.tournament.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        teams: {
          select: {
            id: true,
            name: true,
            slug: true,
            shortName: true,
            logo: true,
            _count: {
              select: {
                players: true,
              },
            },
          },
        },
        matches: {
          select: {
            id: true,
            status: true,
            matchType: true,
            venue: true,
            scheduledDate: true,
            team1: {
              select: {
                id: true,
                name: true,
                shortName: true,
              },
            },
            team2: {
              select: {
                id: true,
                name: true,
                shortName: true,
              },
            },
          },
          orderBy: { scheduledDate: 'asc' },
        },
        _count: {
          select: {
            teams: true,
            matches: true,
          },
        },
      },
    })

    if (!tournament) {
      throw new AppError('Tournament not found', 404)
    }

    // Check access (non-super-admin users can only access their organization's tournaments)
    if (user?.role !== 'SUPER_ADMIN') {
      if (tournament.organizationId && tournament.organizationId !== user?.organizationId) {
        throw new AppError('Access denied', 403)
      }
    }

    res.status(200).json({
      success: true,
      data: { tournament },
    })
  } catch (error) {
    next(error)
  }
}

