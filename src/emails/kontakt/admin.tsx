import { adminNotificationEmailTemplate } from '@/app/(website)/kontakt/emailTemplate'
import type { FormValues } from '@/app/(website)/kontakt/schema'
import { kontaktFormValues } from '@/emails/_data/sampleData'

type PreviewProps = Omit<FormValues, 'captchaToken'>

export default function KontaktAdmin(props: PreviewProps) {
  return adminNotificationEmailTemplate(props)
}

KontaktAdmin.PreviewProps = kontaktFormValues
