'use server'

import { getPayload } from 'payload'
import config from '@payload-config'
import { JOBS_QUEUE } from '@/jobs/queue'
import { verifyCaptchaToken } from '@/utilities/core/verifyCaptcha'
import { z } from 'zod'

import { formSchema, type FormValues } from './schema'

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

  try {
    const payload = await getPayload({ config })

    await payload.jobs.queue({
      workflow: 'processKontakt',
      queue: JOBS_QUEUE,
      input: {
        formValues: { ...formValues, email },
      },
    })
  } catch (error) {
    console.error('Error queueing Kontakt workflow:', error)
    return { success: false, error: 'server-error' }
  }

  return { success: true }
}