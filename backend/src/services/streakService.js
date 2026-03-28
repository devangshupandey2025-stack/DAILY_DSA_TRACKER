const prisma = require('../utils/prisma');

/**
 * Streak Service
 * Handles all streak calculation logic
 */

/**
 * Calculate and update user streak after logging a problem
 * 
 * STREAK RULES:
 * - Valid day: ≥1 problem solved
 * - Same day: no change to streak
 * - Yesterday: streak +1
 * - Gap >1 day: reset to 1
 * - Backfill: allowed within 12 hours only
 * - Always update last_activity_date and longest_streak if needed
 */
async function updateStreak(userId, solvedAt = new Date()) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      currentStreak: true,
      longestStreak: true,
      lastActivityDate: true
    }
  });

  if (!user) {
    throw new Error('User not found');
  }

  const today = getDateOnly(new Date());
  const solvedDate = getDateOnly(solvedAt);
  const lastActivity = user.lastActivityDate ? getDateOnly(user.lastActivityDate) : null;

  let newStreak = user.currentStreak;
  let shouldUpdate = false;

  // Check if this is a backfill (solving for a past date)
  const hoursSinceSolved = (Date.now() - solvedAt.getTime()) / (1000 * 60 * 60);
  const isBackfill = solvedDate.getTime() < today.getTime();

  // Backfill rule: only allowed within 12 hours
  if (isBackfill && hoursSinceSolved > 12) {
    // Don't update streak for old backfills, but still log the problem
    return {
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      streakUpdated: false,
      reason: 'backfill_expired'
    };
  }

  const activityDate = isBackfill ? solvedDate : today;

  if (!lastActivity) {
    // First ever activity
    newStreak = 1;
    shouldUpdate = true;
  } else {
    const daysDiff = getDaysDifference(lastActivity, activityDate);

    if (daysDiff === 0) {
      // Same day - no streak change
      shouldUpdate = false;
    } else if (daysDiff === 1) {
      // Consecutive day - increment streak
      newStreak = user.currentStreak + 1;
      shouldUpdate = true;
    } else if (daysDiff === -1) {
      // Backfill for yesterday when we already have today
      // Check if yesterday was already counted
      shouldUpdate = false;
    } else if (daysDiff > 1) {
      // Gap - reset streak
      newStreak = 1;
      shouldUpdate = true;
    }
  }

  // Update user if needed
  if (shouldUpdate || !lastActivity || activityDate > lastActivity) {
    const newLongestStreak = Math.max(newStreak, user.longestStreak);
    
    await prisma.user.update({
      where: { id: userId },
      data: {
        currentStreak: newStreak,
        longestStreak: newLongestStreak,
        lastActivityDate: activityDate
      }
    });

    return {
      currentStreak: newStreak,
      longestStreak: newLongestStreak,
      streakUpdated: true,
      reason: shouldUpdate ? 'streak_updated' : 'activity_date_updated'
    };
  }

  return {
    currentStreak: user.currentStreak,
    longestStreak: user.longestStreak,
    streakUpdated: false,
    reason: 'same_day'
  };
}

/**
 * Get date without time component
 */
function getDateOnly(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Get difference in days between two dates
 */
function getDaysDifference(date1, date2) {
  const d1 = getDateOnly(date1);
  const d2 = getDateOnly(date2);
  const diffTime = d2.getTime() - d1.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Check if user's streak should be reset (called daily via cron or on login)
 */
async function checkAndResetStreak(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      currentStreak: true,
      lastActivityDate: true
    }
  });

  if (!user || !user.lastActivityDate) {
    return;
  }

  const today = getDateOnly(new Date());
  const lastActivity = getDateOnly(user.lastActivityDate);
  const daysSinceLastActivity = getDaysDifference(lastActivity, today);

  // If more than 1 day has passed, reset streak
  if (daysSinceLastActivity > 1) {
    await prisma.user.update({
      where: { id: userId },
      data: { currentStreak: 0 }
    });
  }
}

module.exports = {
  updateStreak,
  checkAndResetStreak,
  getDateOnly,
  getDaysDifference
};
