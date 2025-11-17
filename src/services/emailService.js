const nodemailer = require('nodemailer');

// Gmail transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER || 'bhavking4@gmail.com',
    pass: process.env.GMAIL_APP_PASSWORD || 'xsnsvbxrrownjnfh'
  }
});

const EmailService = {
  sendResetCode: async (email, resetCode) => {
    try {
      const mailOptions = {
        from: `"TodoAPI" <${process.env.GMAIL_USER || 'bhavking4@gmail.com'}>`,
        to: email,
        subject: 'Your TodoAPI Password Reset Code',
        text: `Hello,

You requested a password reset for your TodoAPI account.

Your 4-digit reset code is: ${resetCode}

This code will expire in 10 minutes.

If you didn't request this password reset, please ignore this email.

TodoAPI Security Team`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8fafc;">
            <div style="background: white; padding: 40px; border-radius: 16px; box-shadow: 0 4px 25px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;">
              
              <div style="text-align: center; margin-bottom: 40px;">
                <h1 style="color: #1e293b; font-size: 32px; margin: 0; font-weight: 700;">🔐 Password Reset</h1>
                <p style="color: #64748b; font-size: 16px; margin: 8px 0 0 0;">TodoAPI Security</p>
              </div>
              
              <div style="margin-bottom: 32px;">
                <p style="color: #334155; font-size: 16px; line-height: 1.6; margin: 0 0 16px 0;">Hello,</p>
                <p style="color: #334155; font-size: 16px; line-height: 1.6; margin: 0;">We received a request to reset your password. Use the code below to proceed:</p>
              </div>
              
              <div style="background: linear-gradient(135deg, #4285f4 0%, #34a853 100%); padding: 32px; text-align: center; border-radius: 12px; margin: 32px 0; box-shadow: 0 8px 32px rgba(66, 133, 244, 0.3);">
                <p style="color: rgba(255,255,255,0.8); font-size: 14px; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 1px;">Your Reset Code</p>
                <h2 style="color: white; font-size: 48px; margin: 0; letter-spacing: 8px; font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace; text-shadow: 0 2px 4px rgba(0,0,0,0.2);">${resetCode}</h2>
              </div>
              
              <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; border-radius: 8px; margin: 24px 0;">
                <div style="display: flex; align-items: center;">
                  <span style="font-size: 20px; margin-right: 8px;">⏰</span>
                  <p style="color: #92400e; font-weight: 600; margin: 0; font-size: 14px;">This code expires in 10 minutes</p>
                </div>
              </div>
              
              <div style="margin: 32px 0; padding: 20px; background: #f1f5f9; border-radius: 8px;">
                <p style="color: #475569; font-size: 14px; margin: 0; line-height: 1.5;">
                  <strong>Security tip:</strong> If you didn't request this password reset, you can safely ignore this email. Your account remains secure.
                </p>
              </div>
              
              <div style="text-align: center; margin-top: 40px; padding-top: 24px; border-top: 1px solid #e2e8f0;">
                <p style="color: #94a3b8; font-size: 12px; margin: 0;">
                  🚀 <strong>TodoAPI</strong> - Secure Password Reset Service<br>
                  This is an automated message, please do not reply.
                </p>
              </div>
              
            </div>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);
      console.log(`Reset code sent to ${email} via Gmail`);
      return true;
    } catch (error) {
      console.error('Gmail authentication failed:', error.message);
      
      if (error.message.includes('Invalid login') || error.message.includes('BadCredentials')) {
        console.log('\nGMAIL SETUP REQUIRED:');
        console.log('1. Enable 2-Factor Authentication on Gmail');
        console.log('2. Go to Google Account → Security → App passwords');
        console.log('3. Generate App Password for "Mail"');
        console.log('4. Update .env: GMAIL_APP_PASSWORD=your-16-char-password\n');
      }
      
      // Fallback - show code in console
      console.log(`EMAIL FAILED - SHOWING CODE FOR TESTING:`);
      console.log(`TO: ${email}`);
      console.log(`RESET CODE: ${resetCode}`);
      console.log(`EXPIRES IN: 10 minutes\n`);
      return true;
    }
  }
};

module.exports = EmailService;