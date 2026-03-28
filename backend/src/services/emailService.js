const { Resend } = require('resend');

const resend = process.env.RESEND_API_KEY 
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_EMAIL = process.env.FROM_EMAIL || 'DSA Tracker <onboarding@resend.dev>';

// For Resend free tier: emails can only be sent to the account owner's email
const RESEND_ACCOUNT_EMAIL = process.env.RESEND_ACCOUNT_EMAIL || null;

/**
 * Send daily reminder email
 * @param {Object} user - User object
 * @param {boolean} isTest - If true, sends to RESEND_ACCOUNT_EMAIL for free tier
 */
async function sendReminderEmail(user, isTest = false) {
  if (!resend) {
    console.log('[Email] Resend not configured, skipping email to:', user.email);
    return { success: false, reason: 'not_configured' };
  }

  // For free tier testing, send to the Resend account email
  const targetEmail = isTest && RESEND_ACCOUNT_EMAIL ? RESEND_ACCOUNT_EMAIL : user.email;

  try {
    const streakMessage = user.currentStreak > 0
      ? `You're on a 🔥 ${user.currentStreak} day streak! Don't break it!`
      : `Start a new streak today! Solve just one problem.`;

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: targetEmail,
      subject: `⏰ Daily DSA Reminder - ${streakMessage}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #1a1a1a; color: #eff1f6; }
            .container { max-width: 500px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 20px 0; }
            .header h1 { color: #ffa116; }
            .streak { font-size: 48px; text-align: center; margin: 20px 0; }
            .message { text-align: center; color: #afafb3; font-size: 18px; }
            .cta { text-align: center; margin: 30px 0; }
            .button { 
              background: #ffa116; 
              color: #1a1a1a; 
              padding: 14px 28px; 
              text-decoration: none; 
              border-radius: 8px;
              font-weight: bold;
              display: inline-block;
            }
            .footer { text-align: center; color: #8a8a8a; font-size: 12px; margin-top: 40px; }
            .footer a { color: #ffa116; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔥 DSA Tracker</h1>
            </div>
            
            <div class="streak">
              ${user.currentStreak > 0 ? `${user.currentStreak} 🔥` : '0 days'}
            </div>
            
            <p class="message">
              Hey ${user.name.split(' ')[0]}!<br><br>
              ${streakMessage}
            </p>
            
            <div class="cta">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard" class="button">
                Log a Problem Now
              </a>
            </div>
            
            <p class="footer">
              You're receiving this because you enabled daily reminders.<br>
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard">Manage preferences</a>
            </p>
          </div>
        </body>
        </html>
      `
    });

    if (error) {
      console.error('[Email] Failed to send:', error);
      return { success: false, error };
    }

    console.log('[Email] Sent reminder to:', targetEmail);
    return { success: true, id: data.id, sentTo: targetEmail };
  } catch (error) {
    console.error('[Email] Error:', error);
    return { success: false, error };
  }
}

/**
 * Send welcome email
 */
async function sendWelcomeEmail(user) {
  if (!resend) {
    console.log('[Email] Resend not configured, skipping welcome email');
    return { success: false, reason: 'not_configured' };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: user.email,
      subject: '🎉 Welcome to DSA Tracker!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
            .container { max-width: 500px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 20px 0; }
            .content { color: #333; line-height: 1.6; }
            .feature { padding: 10px 0; }
            .cta { text-align: center; margin: 30px 0; }
            .button { 
              background: #0ea5e9; 
              color: white; 
              padding: 14px 28px; 
              text-decoration: none; 
              border-radius: 8px;
              font-weight: bold;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔥 Welcome to DSA Tracker!</h1>
            </div>
            
            <div class="content">
              <p>Hey ${user.name.split(' ')[0]}! 👋</p>
              
              <p>You're all set to track your DSA journey. Here's what you can do:</p>
              
              <div class="feature">⚡ <strong>Log problems in 3 steps</strong> - Just paste a URL</div>
              <div class="feature">🔥 <strong>Maintain streaks</strong> - Stay consistent daily</div>
              <div class="feature">📊 <strong>Track progress</strong> - See your heatmap grow</div>
              
              <p>Start by logging your first problem!</p>
            </div>
            
            <div class="cta">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard" class="button">
                Go to Dashboard
              </a>
            </div>
          </div>
        </body>
        </html>
      `
    });

    if (error) {
      console.error('[Email] Failed to send welcome:', error);
      return { success: false, error };
    }

    return { success: true, id: data.id };
  } catch (error) {
    console.error('[Email] Error:', error);
    return { success: false, error };
  }
}

module.exports = {
  sendReminderEmail,
  sendWelcomeEmail
};
