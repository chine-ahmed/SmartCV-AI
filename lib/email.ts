import 'server-only'
import nodemailer from 'nodemailer'

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[character]
  })
}

function createSmtpTransporter() {
  const host = process.env.SMTP_HOST?.trim()
  const port = Number(process.env.SMTP_PORT)
  const user = process.env.SMTP_USER?.trim()
  const pass = process.env.SMTP_PASS?.trim()
  const from = process.env.SMTP_FROM?.trim()

  if (!host || !Number.isInteger(port) || port < 1 || port > 65535 || !user || !pass || !from) {
    throw new Error('SMTP configuration is incomplete')
  }

  return {
    from,
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      requireTLS: port === 587,
      auth: { user, pass },
    }),
  }
}

export function createVerificationEmailJob(to: string, verificationUrl: string, name?: string) {
  const { from, transporter } = createSmtpTransporter()
  const firstName = (name ?? '').trim().replace(/[\r\n]+/g, ' ').split(/\s+/)[0]?.slice(0, 80) || 'there'
  const safeFirstName = escapeHtml(firstName)
  const safeUrl = escapeHtml(verificationUrl)

  return () =>
    transporter.sendMail({
      from,
      to,
      subject: 'Welcome to SmartCV AI — confirm your email',
      text: `Hi ${firstName},

Welcome to SmartCV AI — we’re glad you’re here.

One quick step remains: confirm your email address to activate your account and open your CV workspace:
${verificationUrl}

If you didn’t create a SmartCV AI account, you can safely ignore this message.

Thanks for joining us,
The SmartCV AI team`,
      html: `<div style="margin:0;background-color:#f4f6f8;padding:32px 12px;font-family:Arial,sans-serif;line-height:1.6;color:#172b3a"><span style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;overflow:hidden;mso-hide:all">Welcome to SmartCV AI. Confirm your email to get started.</span><table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e4e9ef;border-radius:16px"><tbody><tr><td style="padding:36px 32px"><p style="margin:0 0 18px;color:#334e68;font-size:13px;font-weight:700;letter-spacing:1.5px">SMARTCV AI</p><h1 style="margin:0 0 20px;font-size:26px;line-height:1.25;color:#172b3a">Welcome aboard</h1><p style="margin:0 0 12px">Hi ${safeFirstName},</p><p style="margin:0 0 20px">We’re glad you’re here. One quick step remains: confirm your email address to activate your account and open your CV workspace.</p><p style="margin:26px 0"><a href="${safeUrl}" style="display:inline-block;background:#334e68;color:#fff;padding:13px 22px;border-radius:8px;text-decoration:none;font-weight:700">Confirm my email</a></p><p style="margin:0 0 20px">Once confirmed, you can start building a CV that reflects your experience and goals.</p><p style="margin:0 0 20px">If you didn’t create a SmartCV AI account, you can safely ignore this message.</p><p style="margin:0 0 24px">Thanks for joining us,<br><strong>The SmartCV AI team</strong></p><hr style="border:0;border-top:1px solid #e4e9ef;margin:0 0 16px"><p style="margin:0;color:#526575;font-size:13px">If the button doesn’t open, <a href="${safeUrl}" style="color:#334e68">confirm your email here</a>.</p></td></tr></tbody></table></div>`,
    })
}

export function createPasswordResetEmailJob(to: string, resetUrl: string, name?: string) {
  const { from, transporter } = createSmtpTransporter()
  const firstName = (name ?? '').trim().replace(/[\r\n]+/g, ' ').split(/\s+/)[0]?.slice(0, 80) || 'there'
  const safeFirstName = escapeHtml(firstName)
  const safeUrl = escapeHtml(resetUrl)

  return () =>
    transporter.sendMail({
      from,
      to,
      subject: 'Reset your SmartCV AI password',
      text: `Hi ${firstName},\n\nWe received a request to reset your SmartCV AI password. Use the link below to choose a new one:\n${resetUrl}\n\nIf you didn’t request this, you can safely ignore this message. Your password will not change.\n\nThe SmartCV AI team`,
      html: `<div style="margin:0;background-color:#f4f6f8;padding:32px 12px;font-family:Arial,sans-serif;line-height:1.6;color:#172b3a"><span style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;overflow:hidden;mso-hide:all">Reset your SmartCV AI password.</span><table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e4e9ef;border-radius:16px"><tbody><tr><td style="padding:36px 32px"><p style="margin:0 0 18px;color:#334e68;font-size:13px;font-weight:700;letter-spacing:1.5px">SMARTCV AI</p><h1 style="margin:0 0 20px;font-size:26px;line-height:1.25;color:#172b3a">Reset your password</h1><p style="margin:0 0 12px">Hi ${safeFirstName},</p><p style="margin:0 0 20px">We received a request to reset your SmartCV AI password. Use the button below to choose a new one.</p><p style="margin:26px 0"><a href="${safeUrl}" style="display:inline-block;background:#334e68;color:#fff;padding:13px 22px;border-radius:8px;text-decoration:none;font-weight:700">Reset password</a></p><p style="margin:0 0 20px">If you didn’t request this, you can safely ignore this message. Your password will not change.</p><p style="margin:0;color:#526575;font-size:13px">If the button doesn’t open, <a href="${safeUrl}" style="color:#334e68">reset your password here</a>.</p></td></tr></tbody></table></div>`,
    })
}
