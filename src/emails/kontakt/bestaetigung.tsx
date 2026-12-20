import { confirmationEmailTemplate } from '@/app/(website)/kontakt/emailTemplate'
import type { FormValues } from '@/app/(website)/kontakt/schema'
import { kontaktFormValues } from '@/emails/_data/sampleData'

type PreviewProps = Omit<FormValues, 'captchaToken'>

export default function KontaktBestaetigung(props: PreviewProps) {
  return confirmationEmailTemplate(props)
}

KontaktBestaetigung.PreviewProps = kontaktFormValues
