import { adminNotificationEmailTemplate } from '@/app/(website)/knallbonbon/anmelden/emailTemplate'
import type { FormValues } from '@/app/(website)/knallbonbon/anmelden/schema'
import { knallbonbonEventTitle, knallbonbonFormValues } from '@/emails/_data/sampleData'

type PreviewProps = {
  formValues: Omit<FormValues, 'captchaToken'>
  eventTitle: string
  isWaitlist: boolean
}

export default function KnallbonbonAnmeldungAdmin({
  formValues,
  eventTitle,
  isWaitlist,
}: PreviewProps) {
  return adminNotificationEmailTemplate(formValues, eventTitle, isWaitlist)
}

KnallbonbonAnmeldungAdmin.PreviewProps = {
  formValues: knallbonbonFormValues,
  eventTitle: knallbonbonEventTitle,
  isWaitlist: false,
}
