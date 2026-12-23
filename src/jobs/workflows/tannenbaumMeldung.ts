import type { WorkflowConfig } from 'payload'

export const tannenbaumMeldungWorkflow = {
  slug: 'processTannenbaumMeldung',
  interfaceName: 'ProcessTannenbaumMeldungWorkflow',
  inputSchema: [
    {
      name: 'formValues',
      type: 'json',
      required: true,
    },
  ],
  handler: async ({ job, tasks }) => {
    const { formValues } = job.input as { formValues: Record<string, unknown> }

    await tasks.sendTannenbaumMeldungEmails('send-emails', {
      input: { formValues },
    })

    await tasks.sendTannenbaumMeldungWhatsapp('send-whatsapp', {
      input: { formValues },
    })
  },
} satisfies WorkflowConfig
