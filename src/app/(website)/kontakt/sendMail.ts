'use server'

import { getPayload } from 'payload'
import config from '@payload-config'
import { render } from '@react-email/render';
import { confirmationEmailTemplate, adminNotificationEmailTemplate } from './emailTemplate';
import { verifyCaptchaToken } from '@/utilities/verifyCaptcha'
import { z } from 'zod'

import { formSchema, type FormValues } from './schema';

type SendMailResult = {
  success: boolean
  error?: 'invalid-captcha' | 'validation-error' | 'server-error'
}

export async function sendMail(values: FormValues): Promise<SendMailResult> {
  const parsed = formSchema.safeParse(values)
  if (!parsed.success) {
    return { success: false, error: 'validation-error' }
  }

  const { captchaToken, ...formValues } = parsed.data

  const isValidCaptcha = await verifyCaptchaToken(captchaToken)
  if (!isValidCaptcha) {
    return { success: false, error: 'invalid-captcha' }
  }

  // Ensure only a single recipient address is used for the confirmation.
  const email = z.string().email().parse(formValues.email).trim().toLowerCase()

  const payload = await getPayload({ config })
  const adminNotificationHtml = await render(adminNotificationEmailTemplate({ ...formValues, email }))

  await payload.sendEmail({
    to: 'ben.wallner@kjg-dossenheim.org',
    subject: 'Neue Kontaktanfrage',
    html: adminNotificationHtml,
    replyTo: email,
  })

  try {
    const confirmationHtml = await render(confirmationEmailTemplate({ ...formValues, email }))
    await payload.sendEmail({
      to: email,
      subject: 'Vielen Dank für deine Nachricht',
      html: confirmationHtml,
    })
  } catch (error) {
    console.error('Error sending confirmation email:', error)
  }

  return { success: true }
}