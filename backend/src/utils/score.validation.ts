import { AppError } from '../middleware/errorHandler'

/**
 * Validate team score update
 */
export const validateTeamScoreUpdate = (body: any): {
  valid: boolean
  data?: any
  message?: string
} => {
  const { runs, wickets, overs, extras, innings } = body

  // Validate innings
  if (innings !== undefined) {
    if (typeof innings !== 'number' || (innings !== 1 && innings !== 2)) {
      return { valid: false, message: 'Innings must be 1 or 2' }
    }
  }

  // Validate runs
  if (runs !== undefined) {
    if (typeof runs !== 'number' || runs < 0) {
      return { valid: false, message: 'Runs must be a non-negative number' }
    }
  }

  // Validate wickets
  if (wickets !== undefined) {
    if (typeof wickets !== 'number' || wickets < 0 || wickets > 10) {
      return { valid: false, message: 'Wickets must be between 0 and 10' }
    }
  }

  // Validate overs
  if (overs !== undefined && overs !== null) {
    if (typeof overs !== 'number' && typeof overs !== 'string') {
      return { valid: false, message: 'Overs must be a number' }
    }
    const oversNum = typeof overs === 'string' ? parseFloat(overs) : overs
    if (isNaN(oversNum) || oversNum < 0) {
      return { valid: false, message: 'Overs must be a valid non-negative number' }
    }
    // Check if overs format is valid (e.g., 20.5 means 20 overs and 5 balls)
    const [wholeOvers, balls] = oversNum.toString().split('.')
    if (balls && parseInt(balls) >= 6) {
      return { valid: false, message: 'Balls in an over cannot exceed 5' }
    }
  }

  // Validate extras
  if (extras !== undefined) {
    if (typeof extras !== 'number' || extras < 0) {
      return { valid: false, message: 'Extras must be a non-negative number' }
    }
  }

  return {
    valid: true,
    data: {
      runs: runs !== undefined ? runs : undefined,
      wickets: wickets !== undefined ? wickets : undefined,
      overs: overs !== undefined && overs !== null ? (typeof overs === 'string' ? parseFloat(overs) : overs) : undefined,
      extras: extras !== undefined ? extras : undefined,
      innings: innings !== undefined ? innings : undefined,
    },
  }
}

/**
 * Validate batting score update
 */
export const validateBattingScoreUpdate = (body: any): {
  valid: boolean
  data?: any
  message?: string
} => {
  const { runs, ballsFaced, fours, sixes } = body

  // Validate runs
  if (runs !== undefined) {
    if (typeof runs !== 'number' || runs < 0) {
      return { valid: false, message: 'Runs must be a non-negative number' }
    }
  }

  // Validate ballsFaced
  if (ballsFaced !== undefined) {
    if (typeof ballsFaced !== 'number' || ballsFaced < 0) {
      return { valid: false, message: 'Balls faced must be a non-negative number' }
    }
  }

  // Validate fours
  if (fours !== undefined) {
    if (typeof fours !== 'number' || fours < 0) {
      return { valid: false, message: 'Fours must be a non-negative number' }
    }
  }

  // Validate sixes
  if (sixes !== undefined) {
    if (typeof sixes !== 'number' || sixes < 0) {
      return { valid: false, message: 'Sixes must be a non-negative number' }
    }
  }

  // Calculate strike rate if runs and ballsFaced are provided
  let strikeRate: number | undefined
  if (runs !== undefined && ballsFaced !== undefined && ballsFaced > 0) {
    strikeRate = parseFloat(((runs / ballsFaced) * 100).toFixed(2))
  }

  return {
    valid: true,
    data: {
      runs: runs !== undefined ? runs : undefined,
      ballsFaced: ballsFaced !== undefined ? ballsFaced : undefined,
      fours: fours !== undefined ? fours : undefined,
      sixes: sixes !== undefined ? sixes : undefined,
      strikeRate,
    },
  }
}

/**
 * Validate bowling score update
 */
export const validateBowlingScoreUpdate = (body: any): {
  valid: boolean
  data?: any
  message?: string
} => {
  const { oversBowled, runsConceded, wicketsTaken } = body

  // Validate oversBowled
  if (oversBowled !== undefined && oversBowled !== null) {
    if (typeof oversBowled !== 'number' && typeof oversBowled !== 'string') {
      return { valid: false, message: 'Overs bowled must be a number' }
    }
    const oversNum = typeof oversBowled === 'string' ? parseFloat(oversBowled) : oversBowled
    if (isNaN(oversNum) || oversNum < 0) {
      return { valid: false, message: 'Overs bowled must be a valid non-negative number' }
    }
    const [wholeOvers, balls] = oversNum.toString().split('.')
    if (balls && parseInt(balls) >= 6) {
      return { valid: false, message: 'Balls in an over cannot exceed 5' }
    }
  }

  // Validate runsConceded
  if (runsConceded !== undefined) {
    if (typeof runsConceded !== 'number' || runsConceded < 0) {
      return { valid: false, message: 'Runs conceded must be a non-negative number' }
    }
  }

  // Validate wicketsTaken
  if (wicketsTaken !== undefined) {
    if (typeof wicketsTaken !== 'number' || wicketsTaken < 0) {
      return { valid: false, message: 'Wickets taken must be a non-negative number' }
    }
  }

  // Calculate economy rate if oversBowled and runsConceded are provided
  let economyRate: number | undefined
  if (runsConceded !== undefined && oversBowled !== undefined && oversBowled !== null) {
    const oversNum = typeof oversBowled === 'string' ? parseFloat(oversBowled) : oversBowled
    if (oversNum > 0) {
      economyRate = parseFloat((runsConceded / oversNum).toFixed(2))
    }
  }

  return {
    valid: true,
    data: {
      oversBowled: oversBowled !== undefined && oversBowled !== null ? (typeof oversBowled === 'string' ? parseFloat(oversBowled) : oversBowled) : undefined,
      runsConceded: runsConceded !== undefined ? runsConceded : undefined,
      wicketsTaken: wicketsTaken !== undefined ? wicketsTaken : undefined,
      economyRate,
    },
  }
}

/**
 * Convert overs to decimal format (e.g., "20.5" -> 20.5)
 */
export const parseOvers = (overs: number | string): number => {
  if (typeof overs === 'number') {
    return overs
  }
  return parseFloat(overs)
}

/**
 * Format overs for display (e.g., 20.5 -> "20.5")
 */
export const formatOvers = (overs: number | null | undefined): string | null => {
  if (overs === null || overs === undefined) {
    return null
  }
  return overs.toFixed(1)
}

