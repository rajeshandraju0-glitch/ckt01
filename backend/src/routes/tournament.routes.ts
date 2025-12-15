import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import {
  createTournament,
  getTournaments,
  getTournamentById,
} from '../controllers/tournament.controller'
import teamRoutes from './team.routes'
import matchRoutes from './match.routes'

const router = Router()

/**
 * POST /api/tournaments
 * Create tournament (admin only)
 */
router.post('/', authenticate, requireAdmin, createTournament)

/**
 * GET /api/tournaments
 * Get all tournaments (authenticated users)
 */
router.get('/', authenticate, getTournaments)

// Nested routes (must be before /:id route)
router.use('/:tournamentId/teams', teamRoutes)
router.use('/:tournamentId/matches', matchRoutes)

/**
 * GET /api/tournaments/:id
 * Get tournament by ID (authenticated users)
 */
router.get('/:id', authenticate, getTournamentById)

export default router

