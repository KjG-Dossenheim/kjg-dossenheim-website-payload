import { render } from '@react-email/render'
import type { PayloadRequest } from 'payload'
import {
  adminNotificationEmailTemplate,
  confirmationEmailTemplate,
} from '@/app/(website)/tannenbaumaktion/melden/emailTemplate'
import type { TannenbaumMeldungData } from '@/app/(website)/tannenbaumaktion/melden/schema'

/**
 * Job to send Tannenbaumaktion missed-tree report emails asynchronously.
 *
 * Sends:
 * 1. Admin notification email
 * 2. Reporter confirmation email
 */

type SendTannenbaumMeldungEmailsInput = {
  formValues: TannenbaumMeldungData
}

export const sendTannenbaumMeldungEmailsJob = {
  slug: 'sendTannenbaumMeldungEmails',
  interfaceName: 'SendTannenbaumMeldungEmailsJob',
  handler: async ({ req, input }: { req: PayloadRequest; input: unknown }) => {
    try {
      const { formValues } = input as SendTannenbaumMeldungEmailsInput

      req.payload.logger.info(`Sending Tannenbaum-Meldung emails for ${formValues.email}`)

      // Send admin notification email
      try {
        const adminNotificationHtml = await render(adminNotificationEmailTemplate(formValues))

        await req.payload.sendEmail({
          to: 'ben.wallner@kjg-dossenheim.org',
          subject: 'Neue Meldung: Baum nicht abgeholt',
          html: adminNotificationHtml,
        })

        req.payload.logger.info('Admin notification email sent successfully')
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error)
        req.payload.logger.error(`Failed to send admin notification email: ${errorMessage}`)
        // Don't throw - we still want to try sending the confirmation email
      }

      // Send reporter confirmation email
      try {
        const confirmationHtml = await render(confirmationEmailTemplate(formValues))

        await req.payload.sendEmail({
          to: formValues.email,
          subject: 'Deine Meldung bei der Tannenbaumaktion',
          html: confirmationHtml,
        })

        req.payload.logger.info(`Confirmation email sent successfully to ${formValues.email}`)
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error)
        req.payload.logger.error(`Failed to send confirmation email: ${errorMessage}`)
        throw error // Throw here so job can be retried
      }

      return { output: {} }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      req.payload.logger.error(`Error in sendTannenbaumMeldungEmails job: ${errorMessage}`)
      return {
        state: 'failed' as const,
        errorMessage: error instanceof Error ? error.message : 'Unknown error occurred',
      }
    }
  },
  inputSchema: [
    {
      name: 'formValues',
      type: 'json',
      required: true,
    },
  ],
  retries: 3,
} satisfies import('payload').TaskConfig
