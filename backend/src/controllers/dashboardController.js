const prisma = require('../utils/prisma');
const { getDateOnly, checkAndResetStreak } = require('../services/streakService');

/**
 * Get dashboard data
 * GET /dashboard
 */
exports.getDashboard = async (req, res, next) => {
  try {
    const userId = req.userId;

    // Check and reset streak if needed
    await checkAndResetStreak(userId);

    // Get user data
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        currentStreak: true,
        longestStreak: true,
        lastActivityDate: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get today's count
    const today = getDateOnly(new Date());
    const todayActivity = await prisma.dailyActivity.findUnique({
      where: {
        userId_date: {
          userId,
          date: today
        }
      }
    });

    // Get total problems solved
    const totalSolved = await prisma.solvedProblem.count({
      where: { userId }
    });

    // Get heatmap data (last 90 days)
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    ninetyDaysAgo.setHours(0, 0, 0, 0);

    const activities = await prisma.dailyActivity.findMany({
      where: {
        userId,
        date: {
          gte: ninetyDaysAgo
        }
      },
      orderBy: { date: 'asc' }
    });

    // Format heatmap data
    const heatmapData = activities.map(activity => ({
      date: activity.date.toISOString().split('T')[0],
      count: activity.problemsSolvedCount
    }));

    // Get recent problems
    const recentProblems = await prisma.solvedProblem.findMany({
      where: { userId },
      include: { problem: true },
      orderBy: { solvedAt: 'desc' },
      take: 5
    });

    // Get platform breakdown
    const platformStats = await prisma.solvedProblem.groupBy({
      by: ['problemId'],
      where: { userId },
      _count: true
    });

    // Get unique platforms from problems
    const problemIds = platformStats.map(p => p.problemId);
    const problems = await prisma.problem.findMany({
      where: { id: { in: problemIds } },
      select: { id: true, platformName: true }
    });

    const platformBreakdown = problems.reduce((acc, problem) => {
      acc[problem.platformName] = (acc[problem.platformName] || 0) + 1;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        stats: {
          currentStreak: user.currentStreak,
          longestStreak: user.longestStreak,
          todayCount: todayActivity?.problemsSolvedCount || 0,
          totalSolved
        },
        heatmap: heatmapData,
        recentProblems: recentProblems.map(sp => ({
          id: sp.id,
          title: sp.problem.title,
          platform: sp.problem.platformName,
          url: sp.problem.url,
          solvedAt: sp.solvedAt
        })),
        platformBreakdown
      }
    });
  } catch (error) {
    next(error);
  }
};
