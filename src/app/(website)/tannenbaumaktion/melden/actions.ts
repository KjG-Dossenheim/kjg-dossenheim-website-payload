'use server'

import { getPayload } from 'payload'
import config from '@payload-config'
import { JOBS_QUEUE } from '@/jobs/queue'
import { verifyCaptchaToken } from '@/utilities/core/verifyCaptcha'
import { formSchema } from './schema'

type SubmitResult = {
  success: boolean
  error?: 'validation-error' | 'invalid-captcha' | 'server-error'
  message?: string
}

export async function submitTannenbaumMeldung(formData: unknown): Promise<SubmitResult> {
  try {
    const parsed = formSchema.safeParse(formData)

    if (!parsed.success) {
      return {
        success: false,
        error: 'validation-error',
        message: 'Bitte prüfe deine Eingaben.',
      }
    }

    const { captchaToken, ...formValues } = parsed.data

    if (!formValues.standort) {
      return {
        success: false,
        error: 'validation-error',
        message: 'Bitte markiere den Standort des Baums auf der Karte.',
      }
    }

    const isValidCaptcha = await verifyCaptchaToken(captchaToken)

    if (!isValidCaptcha) {
      return {
        success: false,
        error: 'invalid-captcha',
        message: 'Bitte bestätige die Captcha-Prüfung erneut.',
      }
    }

    const payloadClient = await getPayload({ config })
    const standort = formValues.standort

    await payloadClient.create({
      collection: 'tannenbaumMeldung',
      overrideAccess: true, // captcha-validated public server action
      data: {
        email: formValues.email,
        // Stored as `[latitude, longitude]`, matching `vekaufsort.location`.
        standort: [standort.lat, standort.lng],
        message: formValues.message || undefined,
        status: 'new',
      },
    })

    // Queue email sending so the form stays responsive and failures can be retried.
    try {
      await payloadClient.jobs.queue({
        task: 'sendTannenbaumMeldungEmails',
        queue: JOBS_QUEUE,
        input: {
          formValues: {
            email: formValues.email,
            standort,
            message: formValues.message,
          },
        },
      })
    } catch (queueError) {
      console.error('Failed to queue Tannenbaum-Meldung email job:', queueError)
      // Don't fail the form submission — the report was already created
    }

    // Notify the Tannenbaumaktion WhatsApp group about the new report.
    try {
      await payloadClient.jobs.queue({
        task: 'sendTannenbaumMeldungWhatsapp',
        queue: JOBS_QUEUE,
        input: {
          formValues: {
            email: formValues.email,
            standort,
            message: formValues.message,
          },
        },
      })
    } catch (queueError) {
      console.error('Failed to queue Tannenbaum-Meldung WhatsApp job:', queueError)
      // Don't fail the form submission — the report was already created
    }

    return { success: true }
  } catch (error) {
    console.error('Unexpected error while submitting Tannenbaum-Meldung:', error)
    return {
      success: false,
      error: 'server-error',
      message: 'Fehler beim Übermitteln der Meldung.',
    }
  }
}
