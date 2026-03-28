const cron = require('node-cron');
const prisma = require('../utils/prisma');
const { sendReminderEmail } = require('./emailService');
const { getDateOnly } = require('./streakService');

/**
 * Initialize the reminder scheduler
 * Runs every hour to check for users who need reminders
 */
function initReminderScheduler() {
  // Run every hour at minute 0
  cron.schedule('0 * * * *', async () => {
    console.log('[Scheduler] Checking for reminders to send...');
    await sendScheduledReminders();
  });

  console.log('[Scheduler] Reminder scheduler initialized');
}

/**
 * Send reminders to users who:
 * 1. Have reminders enabled
 * 2. Haven't solved a problem today
 * 3. Current hour matches their reminder time
 */
async function sendScheduledReminders() {
  try {
    const now = new Date();
    const currentHour = now.getUTCHours().toString().padStart(2, '0');
    const today = getDateOnly(now);

    // Find users with reminders enabled for this hour
    const users = await prisma.user.findMany({
      where: {
        reminderEnabled: true,
        reminderTime: {
          startsWith: currentHour
        }
      }
    });

    console.log(`[Scheduler] Found ${users.length} users with reminders for hour ${currentHour}`);

    for (const user of users) {
      // Check if user already solved today
      const todayActivity = await prisma.dailyActivity.findUnique({
        where: {
          userId_date: {
            userId: user.id,
            date: today
          }
        }
      });

      // Only send reminder if no problems solved today
      if (!todayActivity || todayActivity.problemsSolvedCount === 0) {
        await sendReminderEmail(user);
      } else {
        console.log(`[Scheduler] Skipping ${user.email} - already solved ${todayActivity.problemsSolvedCount} today`);
      }
    }
  } catch (error) {
    console.error('[Scheduler] Error sending reminders:', error);
  }
}

/**
 * Manually trigger a reminder for testing
 * Uses RESEND_ACCOUNT_EMAIL for free tier compatibility
 */
async function sendTestReminder(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');
  return sendReminderEmail(user, true); // true = isTest, sends to RESEND_ACCOUNT_EMAIL
}

module.exports = {
  initReminderScheduler,
  sendScheduledReminders,
  sendTestReminder
};
