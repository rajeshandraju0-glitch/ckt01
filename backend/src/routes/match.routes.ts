import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import {
  createMatch,
  getTournamentMatches,
  getMatches,
} from '../controllers/match.controller'

const router = Router({ mergeParams: true })

/**
 * GET /api/tournaments/:tournamentId/matches
 * Get matches for a tournament (authenticated users)
 */
router.get('/', authenticate, getTournamentMatches)

/**
 * POST /api/tournaments/:tournamentId/matches
 * Create match (admin only)
 */
router.post('/', authenticate, requireAdmin, createMatch)

export default router

