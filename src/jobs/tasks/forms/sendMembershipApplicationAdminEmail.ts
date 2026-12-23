import { render } from '@react-email/render'
import type { PayloadRequest, TaskConfig } from 'payload'
import { adminNotificationEmailTemplate } from '@/emails/templates/mitgliedsantrag'
import type { MembershipApplication } from '@/payload-types'

type SendMembershipApplicationAdminEmailInput = {
  application: MembershipApplication
}

export const sendMembershipApplicationAdminEmailJob = {
  slug: 'sendMembershipApplicationAdminEmail',
  interfaceName: 'SendMembershipApplicationAdminEmailJob',
  handler: async ({ req, input }: { req: PayloadRequest; input: unknown }) => {
    try {
      const { application } = input as SendMembershipApplicationAdminEmailInput

      req.payload.logger.info(
        `Sending Mitgliedsantrag admin notification for ${application.email}`,
      )

      const html = await render(adminNotificationEmailTemplate(application))

      await req.payload.sendEmail({
        to: 'ben.wallner@kjg-dossenheim.org',
        subject: 'Neuer Mitgliedschaftsantrag eingegangen',
        html,
      })

      req.payload.logger.info('Mitgliedsantrag admin notification email sent successfully')

      return { output: {} }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      req.payload.logger.error(
        `Error in sendMembershipApplicationAdminEmail job: ${errorMessage}`,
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
