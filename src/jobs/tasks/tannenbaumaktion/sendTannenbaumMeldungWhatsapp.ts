import type { PayloadRequest } from 'payload'
import type { TannenbaumMeldungData } from '@/app/(website)/tannenbaumaktion/melden/schema'
import { sendOpenWaGroupLocation, sendOpenWaGroupMessage } from '@/utilities/integrations/openwa'

/**
 * Job to notify the Tannenbaumaktion WhatsApp group when a tree is reported as
 * not picked up. Runs in the jobs queue so failures are retried.
 */

type SendTannenbaumMeldungWhatsappInput = {
  formValues: TannenbaumMeldungData
}

function buildMessage(formValues: TannenbaumMeldungData): string {
  const { email, message } = formValues

  return [
    '🌲 Baum nicht abgeholt!',
    '',
    `E-Mail: ${email}`,
    ...(message ? [`Nachricht: ${message}`] : []),
  ].join('\n')
}

export const sendTannenbaumMeldungWhatsappJob = {
  slug: 'sendTannenbaumMeldungWhatsapp',
  interfaceName: 'SendTannenbaumMeldungWhatsappJob',
  handler: async ({ req, input }: { req: PayloadRequest; input: unknown }) => {
    try {
      const { formValues } = input as SendTannenbaumMeldungWhatsappInput

      req.payload.logger.info(
        `Sending Tannenbaum-Meldung WhatsApp message for ${formValues.email}`,
      )

      const result = await sendOpenWaGroupMessage(buildMessage(formValues))

      req.payload.logger.info(
        `WhatsApp text message sent successfully: ${result.messageId ?? 'ok'}`,
      )

      const locationResult = await sendOpenWaGroupLocation(
        formValues.standort.lat,
        formValues.standort.lng,
        { description: formValues.email },
      )

      req.payload.logger.info(
        `WhatsApp location sent successfully: ${locationResult.messageId ?? 'ok'}`,
      )

      return { output: {} }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      req.payload.logger.error(`Error in sendTannenbaumMeldungWhatsapp job: ${errorMessage}`)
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
