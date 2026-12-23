import { render } from '@react-email/render'
import type { PayloadRequest, TaskConfig } from 'payload'
import { adminNotificationEmailTemplate } from '@/emails/templates/kontakt'
import type { FormValues } from '@/app/(website)/kontakt/schema'

type KontaktEmailValues = Omit<FormValues, 'captchaToken'>

type SendKontaktAdminEmailInput = {
  formValues: KontaktEmailValues
}

export const sendKontaktAdminEmailJob = {
  slug: 'sendKontaktAdminEmail',
  interfaceName: 'SendKontaktAdminEmailJob',
  handler: async ({ req, input }: { req: PayloadRequest; input: unknown }) => {
    try {
      const { formValues } = input as SendKontaktAdminEmailInput

      req.payload.logger.info(`Sending Kontakt admin notification for ${formValues.email}`)

      const adminNotificationHtml = await render(adminNotificationEmailTemplate(formValues))

      await req.payload.sendEmail({
        to: 'ben.wallner@kjg-dossenheim.org',
        subject: 'Neue Kontaktanfrage',
        html: adminNotificationHtml,
        replyTo: formValues.email,
      })

      req.payload.logger.info('Kontakt admin notification email sent successfully')

      return { output: {} }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      req.payload.logger.error(`Error in sendKontaktAdminEmail job: ${errorMessage}`)
      return {
        state: 'failed' as const,
        errorMessage,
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
} satisfies TaskConfig
