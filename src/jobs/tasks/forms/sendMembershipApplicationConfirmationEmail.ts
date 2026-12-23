import { render } from '@react-email/render'
import type { PayloadRequest, TaskConfig } from 'payload'
import { confirmationEmailTemplate } from '@/emails/templates/mitgliedsantrag'
import type { MembershipApplication } from '@/payload-types'

type SendMembershipApplicationConfirmationEmailInput = {
  application: MembershipApplication
}

export const sendMembershipApplicationConfirmationEmailJob = {
  slug: 'sendMembershipApplicationConfirmationEmail',
  interfaceName: 'SendMembershipApplicationConfirmationEmailJob',
  handler: async ({ req, input }: { req: PayloadRequest; input: unknown }) => {
    try {
      const { application } = input as SendMembershipApplicationConfirmationEmailInput

      req.payload.logger.info(`Sending Mitgliedsantrag confirmation email to ${application.email}`)

      const html = await render(confirmationEmailTemplate(application))

      await req.payload.sendEmail({
        to: application.email,
        subject: 'Dein Mitgliedschaftsantrag ist eingegangen',
        html,
      })

      req.payload.logger.info(
        `Mitgliedsantrag confirmation email sent successfully to ${application.email}`,
      )

      return { output: {} }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      req.payload.logger.error(
        `Error in sendMembershipApplicationConfirmationEmail job: ${errorMessage}`,
      )
      return {
        state: 'failed' as const,
        errorMessage,
      }
    }
  },
  inputSchema: [
    {
      name: 'application',
      type: 'json',
      required: true,
    },
  ],
  retries: 3,
} satisfies TaskConfig
