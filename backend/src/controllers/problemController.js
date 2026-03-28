const prisma = require('../utils/prisma');
const { parseUrl } = require('../services/urlParser');
const { updateStreak, getDateOnly } = require('../services/streakService');
const { categorizeProblem, getCategories } = require('../services/aiCategorizationService');

/**
 * Log a solved problem
 * POST /problems/log
 * Body: { url: string }
 */
exports.logProblem = async (req, res, next) => {
  try {
    const { url } = req.body;
    const userId = req.userId;

    // Validate input
    if (!url) {
      return res.status(400).json({
        success: false,
        message: 'Problem URL is required'
      });
    }

    // Parse the URL
    const parsed = parseUrl(url);
    
    if (!parsed) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported platform. Supported: LeetCode, Codeforces, HackerRank, GeeksForGeeks, CodeChef'
      });
    }

    const { platform, problemId, title, url: normalizedUrl } = parsed;

    // Find or create problem
    let problem = await prisma.problem.findUnique({
      where: { url: normalizedUrl }
    });

    if (!problem) {
      // Use AI to categorize the problem
      const categorization = await categorizeProblem(title, platform, normalizedUrl);
      
      problem = await prisma.problem.create({
        data: {
          platformName: platform,
          problemId,
          title,
          url: normalizedUrl,
          category: categorization.category,
          subcategory: categorization.subcategory,
          difficulty: categorization.difficulty,
          concepts: JSON.stringify(categorization.concepts)
        }
      });
    }

    const now = new Date();
    const today = getDateOnly(now);

    // Check if already solved today (prevent duplicates)
    const existingSolved = await prisma.solvedProblem.findFirst({
      where: {
        userId,
        problemId: problem.id,
        solvedAt: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
        }
      }
    });

    if (existingSolved) {
      return res.status(409).json({
        success: false,
        message: 'You already logged this problem today'
      });
    }

    // Create solved record
    const solvedProblem = await prisma.solvedProblem.create({
      data: {
        userId,
        problemId: problem.id,
        solvedAt: now
      },
      include: {
        problem: true
      }
    });

    // Update daily activity
    await prisma.dailyActivity.upsert({
      where: {
        userId_date: {
          userId,
          date: today
        }
      },
      create: {
        userId,
        date: today,
        problemsSolvedCount: 1
      },
      update: {
        problemsSolvedCount: {
          increment: 1
        }
      }
    });

    // Update streak
    const streakResult = await updateStreak(userId, now);

    res.status(201).json({
      success: true,
      data: {
        problem: {
          id: problem.id,
          title: problem.title,
          platform: problem.platformName,
          url: problem.url,
          category: problem.category,
          subcategory: problem.subcategory,
          difficulty: problem.difficulty,
          concepts: problem.concepts ? JSON.parse(problem.concepts) : []
        },
        solvedAt: solvedProblem.solvedAt,
        streak: {
          current: streakResult.currentStreak,
          longest: streakResult.longestStreak,
          updated: streakResult.streakUpdated
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's solved problems
 * GET /problems
 */
exports.getProblems = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { limit = 20, offset = 0, platform } = req.query;

    const where = { userId };
    
    if (platform) {
      where.problem = { platformName: platform };
    }

    const [problems, total] = await Promise.all([
      prisma.solvedProblem.findMany({
        where,
        include: {
          problem: true
        },
        orderBy: { solvedAt: 'desc' },
        take: parseInt(limit),
        skip: parseInt(offset)
      }),
      prisma.solvedProblem.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        problems: problems.map(sp => ({
          id: sp.id,
          problem: {
            id: sp.problem.id,
            title: sp.problem.title,
            platform: sp.problem.platformName,
            url: sp.problem.url,
            category: sp.problem.category,
            subcategory: sp.problem.subcategory,
            difficulty: sp.problem.difficulty,
            concepts: sp.problem.concepts ? JSON.parse(sp.problem.concepts) : []
          },
          solvedAt: sp.solvedAt
        })),
        pagination: {
          total,
          limit: parseInt(limit),
          offset: parseInt(offset)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's concept breakdown
 * GET /problems/concepts
 */
exports.getConceptBreakdown = async (req, res, next) => {
  try {
    const userId = req.userId;

    // Get all solved problems with their categories
    const solvedProblems = await prisma.solvedProblem.findMany({
      where: { userId },
      include: { problem: true }
    });

    // Build category breakdown
    const categoryBreakdown = {};
    const subcategoryBreakdown = {};
    const conceptCounts = {};
    const difficultyBreakdown = { Easy: 0, Medium: 0, Hard: 0 };

    for (const sp of solvedProblems) {
      const { category, subcategory, difficulty, concepts } = sp.problem;

      // Category count
      if (category) {
        categoryBreakdown[category] = (categoryBreakdown[category] || 0) + 1;
        
        // Subcategory count (nested under category)
        if (!subcategoryBreakdown[category]) {
          subcategoryBreakdown[category] = {};
        }
        if (subcategory) {
          subcategoryBreakdown[category][subcategory] = 
            (subcategoryBreakdown[category][subcategory] || 0) + 1;
        }
      }

      // Difficulty count
      if (difficulty && difficultyBreakdown.hasOwnProperty(difficulty)) {
        difficultyBreakdown[difficulty]++;
      }

      // Concept count
      if (concepts) {
        try {
          const conceptList = JSON.parse(concepts);
          for (const concept of conceptList) {
            conceptCounts[concept] = (conceptCounts[concept] || 0) + 1;
          }
        } catch (e) {}
      }
    }

    // Sort categories by count
    const sortedCategories = Object.entries(categoryBreakdown)
      .sort(([,a], [,b]) => b - a)
      .map(([name, count]) => ({
        name,
        count,
        subcategories: Object.entries(subcategoryBreakdown[name] || {})
          .sort(([,a], [,b]) => b - a)
          .map(([subName, subCount]) => ({ name: subName, count: subCount }))
      }));

    // Top concepts
    const topConcepts = Object.entries(conceptCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    res.json({
      success: true,
      data: {
        totalProblems: solvedProblems.length,
        categories: sortedCategories,
        difficulty: difficultyBreakdown,
        topConcepts,
        availableCategories: getCategories()
      }
    });
  } catch (error) {
    next(error);
  }
};
