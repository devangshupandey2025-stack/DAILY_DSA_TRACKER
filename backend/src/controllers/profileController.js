const prisma = require('../utils/prisma');
const { getDateOnly } = require('../services/streakService');

/**
 * Get user profile
 * GET /profile/:id
 */
exports.getProfile = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        currentStreak: true,
        longestStreak: true,
        lastActivityDate: true,
        createdAt: true,
        platformAccounts: {
          select: {
            platformName: true,
            username: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get total problems solved
    const totalSolved = await prisma.solvedProblem.count({
      where: { userId: id }
    });

    // Get problems by platform
    const solvedProblems = await prisma.solvedProblem.findMany({
      where: { userId: id },
      include: { problem: true }
    });

    const platformBreakdown = solvedProblems.reduce((acc, sp) => {
      const platform = sp.problem.platformName;
      acc[platform] = (acc[platform] || 0) + 1;
      return acc;
    }, {});

    // Get heatmap data (last 90 days)
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    ninetyDaysAgo.setHours(0, 0, 0, 0);

    const activities = await prisma.dailyActivity.findMany({
      where: {
        userId: id,
        date: {
          gte: ninetyDaysAgo
        }
      },
      orderBy: { date: 'asc' }
    });

    const heatmapData = activities.map(activity => ({
      date: activity.date.toISOString().split('T')[0],
      count: activity.problemsSolvedCount
    }));

    // Calculate days since joined
    const daysSinceJoined = Math.floor(
      (Date.now() - new Date(user.createdAt).getTime()) / (1000 * 60 * 60 * 24)
    );

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          currentStreak: user.currentStreak,
          longestStreak: user.longestStreak,
          memberSince: user.createdAt,
          daysSinceJoined
        },
        stats: {
          totalSolved,
          platformBreakdown
        },
        platformAccounts: user.platformAccounts,
        heatmap: heatmapData
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update platform account
 * POST /profile/platforms
 */
exports.addPlatformAccount = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { platformName, username } = req.body;

    if (!platformName || !username) {
      return res.status(400).json({
        success: false,
        message: 'Platform name and username are required'
      });
    }

    const validPlatforms = ['leetcode', 'codeforces', 'hackerrank', 'geeksforgeeks', 'codechef'];
    if (!validPlatforms.includes(platformName.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid platform. Supported: ${validPlatforms.join(', ')}`
      });
    }

    const account = await prisma.platformAccount.upsert({
      where: {
        userId_platformName: {
          userId,
          platformName: platformName.toLowerCase()
        }
      },
      create: {
        userId,
        platformName: platformName.toLowerCase(),
        username
      },
      update: {
        username
      }
    });

    res.json({
      success: true,
      data: account
    });
  } catch (error) {
    next(error);
  }
};
