import { render } from '@react-email/render'
import type { PayloadRequest, TaskConfig } from 'payload'
import { confirmationEmailTemplate } from '@/emails/templates/kontakt'
import type { FormValues } from '@/app/(website)/kontakt/schema'

type KontaktEmailValues = Omit<FormValues, 'captchaToken'>

type SendKontaktConfirmationEmailInput = {
  formValues: KontaktEmailValues
}

export const sendKontaktConfirmationEmailJob = {
  slug: 'sendKontaktConfirmationEmail',
  interfaceName: 'SendKontaktConfirmationEmailJob',
  handler: async ({ req, input }: { req: PayloadRequest; input: unknown }) => {
    try {
      const { formValues } = input as SendKontaktConfirmationEmailInput

      req.payload.logger.info(`Sending Kontakt confirmation email to ${formValues.email}`)

      const confirmationHtml = await render(confirmationEmailTemplate(formValues))

      await req.payload.sendEmail({
        to: formValues.email,
        subject: 'Vielen Dank für deine Nachricht',
        html: confirmationHtml,
      })

      req.payload.logger.info(`Kontakt confirmation email sent successfully to ${formValues.email}`)

      return { output: {} }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      req.payload.logger.error(`Error in sendKontaktConfirmationEmail job: ${errorMessage}`)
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
