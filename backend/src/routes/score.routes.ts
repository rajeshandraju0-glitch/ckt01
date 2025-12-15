import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import {
  updateTeamScore,
  updateBattingScore,
  updateBowlingScore,
  updateMatchStatus,
  getMatchScores,
  getLiveScore,
} from '../controllers/score.controller'

const router = Router({ mergeParams: true })

/**
 * GET /api/matches/:matchId/scores
 * Get match scores (authenticated users - read-only)
 */
router.get('/', authenticate, getMatchScores)

/**
 * GET /api/matches/:matchId/live-score
 * Get live match score (authenticated users - read-only)
 */
router.get('/live-score', authenticate, getLiveScore)

/**
 * PUT /api/matches/:matchId/scores/team/:teamId
 * Update team score (admin only)
 */
router.put('/team/:teamId', authenticate, requireAdmin, updateTeamScore)

/**
 * PUT /api/matches/:matchId/scores/player/:playerId/batting
 * Update player batting score (admin only)
 */
router.put('/player/:playerId/batting', authenticate, requireAdmin, updateBattingScore)

/**
 * PUT /api/matches/:matchId/scores/player/:playerId/bowling
 * Update player bowling score (admin only)
 */
router.put('/player/:playerId/bowling', authenticate, requireAdmin, updateBowlingScore)

export default router

