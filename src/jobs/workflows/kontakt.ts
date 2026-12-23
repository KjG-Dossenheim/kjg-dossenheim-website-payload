import type { WorkflowConfig } from 'payload'

export const kontaktWorkflow = {
  slug: 'processKontakt',
  interfaceName: 'ProcessKontaktWorkflow',
  inputSchema: [
    {
      name: 'formValues',
      type: 'json',
      required: true,
    },
  ],
  handler: async ({ job, tasks }) => {
    const { formValues } = job.input as { formValues: Record<string, unknown> }

    await tasks.sendKontaktAdminEmail('send-admin', {
      input: { formValues },
    })

    await tasks.sendKontaktConfirmationEmail('send-confirmation', {
      input: { formValues },
    })
  },
} satisfies WorkflowConfig
