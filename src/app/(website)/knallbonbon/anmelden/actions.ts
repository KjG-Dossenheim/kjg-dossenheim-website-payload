'use server'

import { getPayload } from 'payload'
import config from '@payload-config'
import { JOBS_QUEUE } from '@/jobs/queue'
import { verifyCaptchaToken } from '@/utilities/verifyCaptcha'

import { formSchema } from './schema'

function calcAgeAtDate(birthDate: Date, referenceDate: Date): number {
  let age = referenceDate.getFullYear() - birthDate.getFullYear()
  const m = referenceDate.getMonth() - birthDate.getMonth()
  if (m < 0 || (m === 0 && referenceDate.getDate() < birthDate.getDate())) age--
  return age
}

export async function submitKnallbonbonRegistration(formData: unknown) {
  try {
    const parsed = formSchema.safeParse(formData)

    if (!parsed.success) {
      return {
        success: false,
        error: 'validation-error',
        message: 'Bitte prüfen Sie Ihre Eingaben.',
        issues: parsed.error.flatten(),
      }
    }

    const { captchaToken, ...formValues } = parsed.data
    const isValidCaptcha = await verifyCaptchaToken(captchaToken)

    if (!isValidCaptcha) {
      return {
        success: false,
        error: 'invalid-captcha',
        message: 'Bitte bestätigen Sie die Captcha-Prüfung erneut.',
      }
    }

    const payloadClient = await getPayload({ config })

    // Fetch event details to get the event title and check availability
    const event = await payloadClient.findByID({
      collection: 'knallbonbonEvents',
      id: formValues.event,
    })

    // Validate child ages against event age limits
    if ((event.minAge != null || event.maxAge != null) && event.date) {
      const eventDate = new Date(event.date)
      for (const child of formValues.child ?? []) {
        if (!child.dateOfBirth) continue
        const birthDate = new Date(child.dateOfBirth)
        const ageAtEvent = calcAgeAtDate(birthDate, eventDate)
        if (event.minAge != null && ageAtEvent < event.minAge) {
          return {
            success: false,
            error: 'age-limit',
            message: `Ein Kind ist zu jung für diese Veranstaltung (Mindestalter: ${event.minAge} Jahre).`,
          }
        }
        if (event.maxAge != null && ageAtEvent > event.maxAge) {
          return {
            success: false,
            error: 'age-limit',
            message: `Ein Kind ist zu alt für diese Veranstaltung (Höchstalter: ${event.maxAge} Jahre).`,
          }
        }
      }
    }

    // Calculate total children in this registration
    const childrenCount = formValues.child?.length || 0

    // Determine if this registration should be on the waitlist
    let isWaitlist = false
    if (event.maxParticipants) {
      const currentCount = event.participantCount || 0
      const availableSpots = event.maxParticipants - currentCount

      // If there aren't enough spots for all children, put on waitlist
      if (availableSpots < childrenCount) {
        isWaitlist = true
      }
    }

    // If waitlisted, create ONLY in waitlist collection (will be moved to registration on confirmation)
    if (isWaitlist) {
      await payloadClient.create({
        collection: 'knallbonbonWaitlist',
        overrideAccess: true, // captcha-validated public server action
        data: {
          // Event relationship
          event: formValues.event,

          // Parent/Guardian Information (snapshot)
          parentName: `${formValues.firstName} ${formValues.lastName}`,
          firstName: formValues.firstName,
          lastName: formValues.lastName,
          email: formValues.email,
          phone: formValues.phone,
          address: formValues.address,
          postalCode: formValues.postalCode,
          city: formValues.city,

          // Children (snapshot)
          children: formValues.child,
          childrenCount: childrenCount,

          // Waitlist Status
          status: 'pending',
          queuePosition: 999999, // Will be recalculated by hook
        },
      })
    } else {
      // If NOT waitlisted, create directly in registration collection
      await payloadClient.create({
        collection: 'knallbonbonRegistration',
        overrideAccess: true, // captcha-validated public server action
        data: {
          ...formValues,
        },
      })
    }

    // Queue email sending job to run asynchronously
    // This improves response time and handles email failures gracefully.
    // Wrapped in its own try/catch so job failures don't cause the form to report an error.
    try {
      await payloadClient.jobs.queue({
        task: 'sendRegistrationEmails',
        queue: JOBS_QUEUE,
        input: {
          formValues,
          eventTitle: event.title,
          isWaitlist,
        },
      })
    } catch (queueError) {
      console.error('Failed to queue registration email job:', queueError)
      // Don't fail the form submission — the registration was already created
    }

    return { success: true, isWaitlist }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    const errorStack = error instanceof Error ? error.stack : undefined
    console.error('Unexpected error while submitting Knallbonbon registration:', {
      message: errorMessage,
      stack: errorStack,
      formDataKind: typeof formData,
    })
    return {
      success: false,
      error: 'server-error',
      message: 'Fehler beim Verarbeiten der Anmeldung.',
    }
  }
}
