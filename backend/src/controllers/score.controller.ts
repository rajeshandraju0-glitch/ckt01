import { Request, Response, NextFunction } from 'express'
import { AppError } from '../middleware/errorHandler'
import { AuthRequest } from '../types'
import {
  validateTeamScoreUpdate,
  validateBattingScoreUpdate,
  validateBowlingScoreUpdate,
} from '../utils/score.validation'
import prisma from '../config/database'
import { Prisma } from '@prisma/client'

/**
 * Update team score for a match
 * PUT /api/matches/:matchId/scores/team/:teamId
 * Admin only
 */
export const updateTeamScore = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = (req as AuthRequest).user
    if (!user) {
      throw new AppError('User not authenticated', 401)
    }

    const { matchId, teamId } = req.params
    const { innings } = req.body

    // Validate request body
    const validation = validateTeamScoreUpdate(req.body)
    if (!validation.valid || !validation.data) {
      throw new AppError(validation.message || 'Invalid score data', 400)
    }

    // Check if match exists and user has access
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        tournament: true,
      },
    })

    if (!match) {
      throw new AppError('Match not found', 404)
    }

    // Check access
    if (user.role !== 'SUPER_ADMIN') {
      if (match.tournament?.organizationId !== user.organizationId) {
        throw new AppError('Access denied', 403)
      }
    }

    // Verify team belongs to match
    if (match.team1Id !== teamId && match.team2Id !== teamId) {
      throw new AppError('Team does not belong to this match', 400)
    }

    // Determine innings (default to 1 if not provided)
    const inningsNum = innings || 1
    if (inningsNum !== 1 && inningsNum !== 2) {
      throw new AppError('Innings must be 1 or 2', 400)
    }

    // Find or create team score
    const existingScore = await prisma.score.findFirst({
      where: {
        matchId,
        teamId,
        innings: inningsNum,
        playerId: null, // Team-level score
      },
    })

    const updateData: Prisma.ScoreUpdateInput = {}
    if (validation.data.runs !== undefined) updateData.runs = validation.data.runs
    if (validation.data.wickets !== undefined) updateData.wickets = validation.data.wickets
    if (validation.data.overs !== undefined) updateData.overs = validation.data.overs
    if (validation.data.extras !== undefined) updateData.extras = validation.data.extras

    let score
    if (existingScore) {
      // Update existing score
      score = await prisma.score.update({
        where: { id: existingScore.id },
        data: updateData,
        include: {
          match: {
            select: {
              id: true,
              status: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
              shortName: true,
            },
          },
        },
      })
    } else {
      // Create new score
      score = await prisma.score.create({
        data: {
          matchId,
          teamId,
          innings: inningsNum,
          runs: validation.data.runs || 0,
          wickets: validation.data.wickets || 0,
          overs: validation.data.overs || null,
          extras: validation.data.extras || 0,
        },
        include: {
          match: {
            select: {
              id: true,
              status: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
              shortName: true,
            },
          },
        },
      })
    }

    // Update match status to LIVE if not already
    if (match.status === 'SCHEDULED') {
      await prisma.match.update({
        where: { id: matchId },
        data: {
          status: 'LIVE',
          startDate: match.startDate || new Date(),
        },
      })
    }

    res.status(200).json({
      success: true,
      message: 'Team score updated successfully',
      data: { score },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Update player batting score
 * PUT /api/matches/:matchId/scores/player/:playerId/batting
 * Admin only
 */
export const updateBattingScore = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = (req as AuthRequest).user
    if (!user) {
      throw new AppError('User not authenticated', 401)
    }

    const { matchId, playerId } = req.params
    const { innings, teamId } = req.body

    // Validate request body
    const validation = validateBattingScoreUpdate(req.body)
    if (!validation.valid || !validation.data) {
      throw new AppError(validation.message || 'Invalid batting score data', 400)
    }

    // Check if match exists
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        tournament: true,
      },
    })

    if (!match) {
      throw new AppError('Match not found', 404)
    }

    // Check access
    if (user.role !== 'SUPER_ADMIN') {
      if (match.tournament?.organizationId !== user.organizationId) {
        throw new AppError('Access denied', 403)
      }
    }

    // Check if player exists and get team
    const player = await prisma.player.findUnique({
      where: { id: playerId },
      include: {
        team: true,
      },
    })

    if (!player) {
      throw new AppError('Player not found', 404)
    }

    // Use teamId from body or player's team
    const finalTeamId = teamId || player.teamId

    // Verify team belongs to match
    if (match.team1Id !== finalTeamId && match.team2Id !== finalTeamId) {
      throw new AppError('Player team does not belong to this match', 400)
    }

    // Determine innings
    const inningsNum = innings || 1

    // Find or create player batting score
    const existingScore = await prisma.score.findFirst({
      where: {
        matchId,
        playerId,
        teamId: finalTeamId,
        innings: inningsNum,
      },
    })

    const updateData: Prisma.ScoreUpdateInput = {}
    if (validation.data.runs !== undefined) updateData.runs = validation.data.runs
    if (validation.data.ballsFaced !== undefined) updateData.ballsFaced = validation.data.ballsFaced
    if (validation.data.fours !== undefined) updateData.fours = validation.data.fours
    if (validation.data.sixes !== undefined) updateData.sixes = validation.data.sixes
    if (validation.data.strikeRate !== undefined) updateData.strikeRate = validation.data.strikeRate

    let score
    if (existingScore) {
      score = await prisma.score.update({
        where: { id: existingScore.id },
        data: updateData,
        include: {
          match: {
            select: {
              id: true,
              status: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
            },
          },
          player: {
            select: {
              id: true,
              name: true,
              jerseyNumber: true,
            },
          },
        },
      })
    } else {
      score = await prisma.score.create({
        data: {
          matchId,
          teamId: finalTeamId,
          playerId,
          innings: inningsNum,
          runs: validation.data.runs || 0,
          ballsFaced: validation.data.ballsFaced || 0,
          fours: validation.data.fours || 0,
          sixes: validation.data.sixes || 0,
          strikeRate: validation.data.strikeRate || null,
        },
        include: {
          match: {
            select: {
              id: true,
              status: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
            },
          },
          player: {
            select: {
              id: true,
              name: true,
              jerseyNumber: true,
            },
          },
        },
      })
    }

    res.status(200).json({
      success: true,
      message: 'Batting score updated successfully',
      data: { score },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Update player bowling score
 * PUT /api/matches/:matchId/scores/player/:playerId/bowling
 * Admin only
 */
export const updateBowlingScore = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = (req as AuthRequest).user
    if (!user) {
      throw new AppError('User not authenticated', 401)
    }

    const { matchId, playerId } = req.params
    const { innings, teamId } = req.body

    // Validate request body
    const validation = validateBowlingScoreUpdate(req.body)
    if (!validation.valid || !validation.data) {
      throw new AppError(validation.message || 'Invalid bowling score data', 400)
    }

    // Check if match exists
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        tournament: true,
      },
    })

    if (!match) {
      throw new AppError('Match not found', 404)
    }

    // Check access
    if (user.role !== 'SUPER_ADMIN') {
      if (match.tournament?.organizationId !== user.organizationId) {
        throw new AppError('Access denied', 403)
      }
    }

    // Check if player exists
    const player = await prisma.player.findUnique({
      where: { id: playerId },
      include: {
        team: true,
      },
    })

    if (!player) {
      throw new AppError('Player not found', 404)
    }

    // Use teamId from body or player's team
    const finalTeamId = teamId || player.teamId

    // Verify team belongs to match
    if (match.team1Id !== finalTeamId && match.team2Id !== finalTeamId) {
      throw new AppError('Player team does not belong to this match', 400)
    }

    // Determine innings
    const inningsNum = innings || 1

    // Find or create player bowling score
    const existingScore = await prisma.score.findFirst({
      where: {
        matchId,
        playerId,
        teamId: finalTeamId,
        innings: inningsNum,
      },
    })

    const updateData: Prisma.ScoreUpdateInput = {}
    if (validation.data.oversBowled !== undefined) updateData.oversBowled = validation.data.oversBowled
    if (validation.data.runsConceded !== undefined) updateData.runsConceded = validation.data.runsConceded
    if (validation.data.wicketsTaken !== undefined) updateData.wicketsTaken = validation.data.wicketsTaken
    if (validation.data.economyRate !== undefined) updateData.economyRate = validation.data.economyRate

    let score
    if (existingScore) {
      score = await prisma.score.update({
        where: { id: existingScore.id },
        data: updateData,
        include: {
          match: {
            select: {
              id: true,
              status: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
            },
          },
          player: {
            select: {
              id: true,
              name: true,
              jerseyNumber: true,
            },
          },
        },
      })
    } else {
      score = await prisma.score.create({
        data: {
          matchId,
          teamId: finalTeamId,
          playerId,
          innings: inningsNum,
          oversBowled: validation.data.oversBowled || null,
          runsConceded: validation.data.runsConceded || 0,
          wicketsTaken: validation.data.wicketsTaken || 0,
          economyRate: validation.data.economyRate || null,
        },
        include: {
          match: {
            select: {
              id: true,
              status: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
            },
          },
          player: {
            select: {
              id: true,
              name: true,
              jerseyNumber: true,
            },
          },
        },
      })
    }

    res.status(200).json({
      success: true,
      message: 'Bowling score updated successfully',
      data: { score },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Update match status
 * PUT /api/matches/:matchId/status
 * Admin only
 */
export const updateMatchStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = (req as AuthRequest).user
    if (!user) {
      throw new AppError('User not authenticated', 401)
    }

    const { matchId } = req.params
    const { status, winnerId, result } = req.body

    // Validate status
    const validStatuses = ['SCHEDULED', 'LIVE', 'COMPLETED', 'CANCELLED', 'ABANDONED']
    if (!status || !validStatuses.includes(status)) {
      throw new AppError(`Status must be one of: ${validStatuses.join(', ')}`, 400)
    }

    // Check if match exists
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        tournament: true,
      },
    })

    if (!match) {
      throw new AppError('Match not found', 404)
    }

    // Check access
    if (user.role !== 'SUPER_ADMIN') {
      if (match.tournament?.organizationId !== user.organizationId) {
        throw new AppError('Access denied', 403)
      }
    }

    // Validate winner if status is COMPLETED
    if (status === 'COMPLETED') {
      if (winnerId) {
        if (match.team1Id !== winnerId && match.team2Id !== winnerId) {
          throw new AppError('Winner must be one of the teams in the match', 400)
        }
      }
    }

    // Update match status
    const updateData: Prisma.MatchUpdateInput = {
      status: status as any,
    }

    if (status === 'LIVE' && !match.startDate) {
      updateData.startDate = new Date()
    }

    if (status === 'COMPLETED') {
      updateData.endDate = new Date()
      if (winnerId) {
        updateData.winnerId = winnerId
      }
      if (result) {
        updateData.result = result
      }
    }

    const updatedMatch = await prisma.match.update({
      where: { id: matchId },
      data: updateData,
      include: {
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
        winner: {
          select: {
            id: true,
            name: true,
            shortName: true,
          },
        },
        tournament: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    res.status(200).json({
      success: true,
      message: 'Match status updated successfully',
      data: { match: updatedMatch },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Get match scores
 * GET /api/matches/:matchId/scores
 * Authenticated users (read-only)
 */
export const getMatchScores = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { matchId } = req.params
    const { innings } = req.query

    // Check if match exists
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        tournament: true,
      },
    })

    if (!match) {
      throw new AppError('Match not found', 404)
    }

    // Build where clause
    const where: any = { matchId }
    if (innings) {
      const inningsNum = parseInt(innings as string, 10)
      if (inningsNum === 1 || inningsNum === 2) {
        where.innings = inningsNum
      }
    }

    // Get team scores (without playerId)
    const teamScores = await prisma.score.findMany({
      where: {
        ...where,
        playerId: null,
      },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            shortName: true,
            logo: true,
          },
        },
      },
      orderBy: [{ innings: 'asc' }, { createdAt: 'asc' }],
    })

    // Get player scores
    const playerScores = await prisma.score.findMany({
      where: {
        ...where,
        playerId: { not: null },
      },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            shortName: true,
          },
        },
        player: {
          select: {
            id: true,
            name: true,
            jerseyNumber: true,
            role: true,
          },
        },
      },
      orderBy: [
        { innings: 'asc' },
        { runs: 'desc' }, // Batting scores first
        { wicketsTaken: 'desc' }, // Then bowling scores
      ],
    })

    // Separate batting and bowling stats
    const battingStats = playerScores.filter((s) => s.runs !== null && s.runs !== undefined && s.ballsFaced !== null)
    const bowlingStats = playerScores.filter((s) => s.oversBowled !== null && s.runsConceded !== null)

    res.status(200).json({
      success: true,
      data: {
        match: {
          id: match.id,
          status: match.status,
          team1: match.team1Id,
          team2: match.team2Id,
        },
        teamScores,
        battingStats,
        bowlingStats,
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Get live match score
 * GET /api/matches/:matchId/live-score
 * Authenticated users (read-only)
 */
export const getLiveScore = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { matchId } = req.params

    // Get match with scores
    const match = await prisma.match.findUnique({
      where: { id: matchId },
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
        scores: {
          where: {
            playerId: null, // Team scores only
          },
          include: {
            team: {
              select: {
                id: true,
                name: true,
                shortName: true,
              },
            },
          },
          orderBy: [{ innings: 'asc' }, { updatedAt: 'desc' }],
        },
      },
    })

    if (!match) {
      throw new AppError('Match not found', 404)
    }

    // Get current innings scores
    const currentInnings = match.scores.length > 0 ? Math.max(...match.scores.map((s) => s.innings)) : 1
    const currentScores = match.scores.filter((s) => s.innings === currentInnings)

    res.status(200).json({
      success: true,
      data: {
        match: {
          id: match.id,
          status: match.status,
          matchType: match.matchType,
          venue: match.venue,
          scheduledDate: match.scheduledDate,
          startDate: match.startDate,
          endDate: match.endDate,
          result: match.result,
        },
        teams: {
          team1: match.team1,
          team2: match.team2,
        },
        currentInnings,
        scores: currentScores,
        allScores: match.scores,
        winner: match.winner,
      },
    })
  } catch (error) {
    next(error)
  }
}

