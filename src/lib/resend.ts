import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY)

export const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'noreply@elvaris.com'
export const FROM_NAME = process.env.RESEND_FROM_NAME || 'Elvaris'
export const FROM = `${FROM_NAME} <${FROM_EMAIL}>`

export interface SendEmailOptions {
  to: string | string[]
  subject: string
  html: string
  text?: string
  replyTo?: string
}

export async function sendEmail(options: SendEmailOptions) {
  try {
    const result = await resend.emails.send({
      from: FROM,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
      replyTo: options.replyTo,
    })
    return { success: true, data: result }
  } catch (error) {
    console.error('Email send error:', error)
    return { success: false, error }
  }
}

// ============================================================
// EMAIL TEMPLATE HELPERS
// ============================================================

const baseStyle = `
  body { margin: 0; padding: 0; background-color: #0A0A0A; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
  .wrapper { max-width: 600px; margin: 0 auto; background-color: #111111; border-radius: 16px; overflow: hidden; }
  .header { background: linear-gradient(135deg, #1a1a1a 0%, #0A0A0A 100%); padding: 40px 40px 30px; text-align: center; border-bottom: 1px solid #2a2a2a; }
  .logo { font-size: 32px; font-weight: 800; color: #D4AF37; letter-spacing: 4px; text-transform: uppercase; }
  .logo-sub { font-size: 11px; color: #9CA3AF; letter-spacing: 3px; margin-top: 4px; text-transform: uppercase; }
  .content { padding: 40px; }
  .title { font-size: 24px; font-weight: 700; color: #ffffff; margin: 0 0 16px; }
  .body-text { font-size: 15px; color: #9CA3AF; line-height: 1.7; margin: 0 0 24px; }
  .btn { display: inline-block; background: linear-gradient(135deg, #D4AF37, #E6C66A); color: #0A0A0A; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 700; font-size: 15px; margin: 8px 0; }
  .card { background: #1a1a1a; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin: 24px 0; }
  .card-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #2a2a2a; }
  .card-label { color: #9CA3AF; font-size: 13px; }
  .card-value { color: #ffffff; font-size: 14px; font-weight: 600; }
  .gold-text { color: #D4AF37; }
  .footer { padding: 30px 40px; text-align: center; border-top: 1px solid #1a1a1a; }
  .footer-text { font-size: 12px; color: #4B5563; line-height: 1.6; }
  .divider { height: 1px; background: linear-gradient(90deg, transparent, #2a2a2a, transparent); margin: 24px 0; }
`

function baseTemplate(content: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Elvaris</title>
      <style>${baseStyle}</style>
    </head>
    <body>
      <div style="padding: 40px 20px;">
        <div class="wrapper">
          <div class="header">
            <div class="logo">ELVARIS</div>
            <div class="logo-sub">Elite Prop Trading</div>
          </div>
          <div class="content">${content}</div>
          <div class="footer">
            <div class="footer-text">
              © ${new Date().getFullYear()} Elvaris. All rights reserved.<br>
              You are receiving this email because you have an account with Elvaris.<br>
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/unsubscribe" style="color: #D4AF37;">Unsubscribe</a>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `
}

export function getWelcomeEmail(name: string, verificationUrl: string): string {
  return baseTemplate(`
    <h1 class="title">Welcome to Elvaris 🏆</h1>
    <p class="body-text">Hello <strong style="color:#fff">${name}</strong>,</p>
    <p class="body-text">Thank you for joining Elvaris — the elite proprietary trading firm for serious traders. Please verify your email address to activate your account.</p>
    <div style="text-align:center;margin:32px 0;">
      <a href="${verificationUrl}" class="btn">Verify My Email →</a>
    </div>
    <p class="body-text">This link expires in <strong style="color:#D4AF37">24 hours</strong>. If you didn't create an account, please ignore this email.</p>
  `)
}

export function getPasswordResetEmail(name: string, resetUrl: string): string {
  return baseTemplate(`
    <h1 class="title">Reset Your Password</h1>
    <p class="body-text">Hello <strong style="color:#fff">${name}</strong>,</p>
    <p class="body-text">We received a request to reset your password. Click below to create a new password:</p>
    <div style="text-align:center;margin:32px 0;">
      <a href="${resetUrl}" class="btn">Reset Password →</a>
    </div>
    <p class="body-text">This link expires in <strong style="color:#D4AF37">1 hour</strong>. If you did not request this, please ignore this email and your account will remain secure.</p>
  `)
}

export function getChallengePurchasedEmail(name: string, details: {
  challengeName: string
  accountSize: string
  orderId: string
  amount: string
}): string {
  return baseTemplate(`
    <h1 class="title">Challenge Purchase Confirmed ✅</h1>
    <p class="body-text">Hello <strong style="color:#fff">${name}</strong>,</p>
    <p class="body-text">Your challenge purchase has been confirmed and is being processed. Your trading account credentials will be delivered to your dashboard shortly.</p>
    <div class="card">
      <div class="card-row">
        <span class="card-label">Challenge</span>
        <span class="card-value gold-text">${details.challengeName}</span>
      </div>
      <div class="card-row">
        <span class="card-label">Account Size</span>
        <span class="card-value">$${details.accountSize}</span>
      </div>
      <div class="card-row">
        <span class="card-label">Order ID</span>
        <span class="card-value">${details.orderId}</span>
      </div>
      <div class="card-row" style="border:none">
        <span class="card-label">Amount Paid</span>
        <span class="card-value">${details.amount}</span>
      </div>
    </div>
    <p class="body-text">Your account credentials will be emailed within <strong style="color:#D4AF37">15 minutes</strong>. Check your dashboard for updates.</p>
    <div style="text-align:center;margin:24px 0;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/challenges" class="btn">View Dashboard →</a>
    </div>
  `)
}

export function getChallengeCredentialsEmail(name: string, credentials: {
  accountNumber: string
  password: string
  investorPassword: string
  server: string
  platform: string
  balance: string
  challengeName: string
}): string {
  return baseTemplate(`
    <h1 class="title">Your Trading Credentials Are Ready! 🎯</h1>
    <p class="body-text">Hello <strong style="color:#fff">${name}</strong>,</p>
    <p class="body-text">Your <strong style="color:#D4AF37">${credentials.challengeName}</strong> account is ready. Here are your trading credentials:</p>
    <div class="card">
      <div class="card-row">
        <span class="card-label">Platform</span>
        <span class="card-value gold-text">${credentials.platform}</span>
      </div>
      <div class="card-row">
        <span class="card-label">Account Number</span>
        <span class="card-value">${credentials.accountNumber}</span>
      </div>
      <div class="card-row">
        <span class="card-label">Password</span>
        <span class="card-value">${credentials.password}</span>
      </div>
      <div class="card-row">
        <span class="card-label">Investor Password</span>
        <span class="card-value">${credentials.investorPassword}</span>
      </div>
      <div class="card-row">
        <span class="card-label">Server</span>
        <span class="card-value">${credentials.server}</span>
      </div>
      <div class="card-row" style="border:none">
        <span class="card-label">Starting Balance</span>
        <span class="card-value">$${credentials.balance}</span>
      </div>
    </div>
    <p class="body-text" style="color:#FF5252">⚠️ Keep these credentials secure. Never share your main password with anyone.</p>
    <p class="body-text">Log in to your dashboard to track your progress in real-time. Good luck, trader!</p>
    <div style="text-align:center;margin:24px 0;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/challenges" class="btn">Open Dashboard →</a>
    </div>
  `)
}

export function getPayoutApprovedEmail(name: string, details: {
  amount: string
  wallet: string
  txHash?: string
  certificateUrl?: string
}): string {
  return baseTemplate(`
    <h1 class="title">Payout Approved! 💰</h1>
    <p class="body-text">Hello <strong style="color:#fff">${name}</strong>,</p>
    <p class="body-text">Congratulations! Your payout request has been approved and processed.</p>
    <div class="card">
      <div class="card-row">
        <span class="card-label">Amount</span>
        <span class="card-value gold-text">$${details.amount}</span>
      </div>
      <div class="card-row">
        <span class="card-label">Wallet</span>
        <span class="card-value">${details.wallet}</span>
      </div>
      ${details.txHash ? `<div class="card-row" style="border:none"><span class="card-label">Transaction</span><span class="card-value">${details.txHash}</span></div>` : ''}
    </div>
    ${details.certificateUrl ? `<p class="body-text">Your payout certificate has been generated and is available in your dashboard.</p>` : ''}
    <div style="text-align:center;margin:24px 0;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/payouts" class="btn">View Payout →</a>
    </div>
  `)
}

export function getKYCStatusEmail(name: string, status: 'approved' | 'rejected', reason?: string): string {
  const isApproved = status === 'approved'
  return baseTemplate(`
    <h1 class="title">KYC ${isApproved ? 'Approved ✅' : 'Update Required ⚠️'}</h1>
    <p class="body-text">Hello <strong style="color:#fff">${name}</strong>,</p>
    ${isApproved
      ? `<p class="body-text">Your KYC verification has been <strong style="color:#00C853">approved</strong>. You can now submit payout requests.</p>`
      : `<p class="body-text">Your KYC submission was <strong style="color:#FF5252">rejected</strong>. Please resubmit with the following correction:</p>
         <div class="card"><p style="color:#FF5252;margin:0">${reason || 'Please resubmit valid documents'}</p></div>`
    }
    <div style="text-align:center;margin:24px 0;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/kyc" class="btn">${isApproved ? 'Go to Dashboard →' : 'Resubmit KYC →'}</a>
    </div>
  `)
}
