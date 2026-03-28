const prisma = require('../utils/prisma');
const { sendTestReminder } = require('../services/reminderScheduler');

/**
 * Get reminder settings
 * GET /reminders/settings
 */
exports.getSettings = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        reminderEnabled: true,
        reminderTime: true,
        timezone: true
      }
    });

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update reminder settings
 * PUT /reminders/settings
 */
exports.updateSettings = async (req, res, next) => {
  try {
    const { enabled, time, timezone } = req.body;

    const updateData = {};

    if (typeof enabled === 'boolean') {
      updateData.reminderEnabled = enabled;
    }

    if (time) {
      // Validate time format (HH:MM)
      if (!/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid time format. Use HH:MM (e.g., 09:00)'
        });
      }
      updateData.reminderTime = time;
    }

    if (timezone) {
      updateData.timezone = timezone;
    }

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: updateData,
      select: {
        reminderEnabled: true,
        reminderTime: true,
        timezone: true
      }
    });

    res.json({
      success: true,
      data: user,
      message: user.reminderEnabled 
        ? `Reminders enabled for ${user.reminderTime} ${user.timezone}`
        : 'Reminders disabled'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Send a test reminder email
 * POST /reminders/test
 */
exports.sendTest = async (req, res, next) => {
  try {
    const result = await sendTestReminder(req.userId);

    if (result.success) {
      res.json({
        success: true,
        message: `Test email sent to ${result.sentTo}! Check your inbox.`
      });
    } else {
      let errorMessage = 'Failed to send test email';
      
      if (result.reason === 'not_configured') {
        errorMessage = 'Email service not configured. Set RESEND_API_KEY in .env';
      } else if (result.error?.statusCode === 403 || 
                 result.error?.message?.includes('own email address') ||
                 result.error?.message?.includes('domain')) {
        errorMessage = 'Set RESEND_ACCOUNT_EMAIL in .env to your Resend account email for testing.';
      } else if (result.error?.message) {
        errorMessage = result.error.message;
      }
      
      res.status(500).json({
        success: false,
        message: errorMessage
      });
    }
  } catch (error) {
    next(error);
  }
};
