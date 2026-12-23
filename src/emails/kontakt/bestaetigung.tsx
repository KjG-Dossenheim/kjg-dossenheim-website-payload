import { confirmationEmailTemplate } from '@/emails/templates/kontakt'
import type { FormValues } from '@/app/(website)/kontakt/schema'
import { kontaktFormValues } from '@/emails/_data/sampleData'

type PreviewProps = Omit<FormValues, 'captchaToken'>

export default function KontaktBestaetigung(props: PreviewProps) {
  return confirmationEmailTemplate(props)
}

KontaktBestaetigung.PreviewProps = kontaktFormValues
