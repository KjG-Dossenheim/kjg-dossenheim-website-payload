import type { WorkflowConfig } from 'payload'

export const membershipApplicationWorkflow = {
  slug: 'processMembershipApplication',
  interfaceName: 'ProcessMembershipApplicationWorkflow',
  inputSchema: [
    {
      name: 'application',
      type: 'json',
      required: true,
    },
  ],
  handler: async ({ job, tasks }) => {
    const { application } = job.input as { application: Record<string, unknown> }

    await tasks.sendMembershipApplicationAdminEmail('send-admin', {
      input: { application },
    })

    await tasks.sendMembershipApplicationConfirmationEmail('send-confirmation', {
      input: { application },
    })
  },
} satisfies WorkflowConfig
