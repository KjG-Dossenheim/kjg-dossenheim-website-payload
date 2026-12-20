import { confirmationEmailTemplate } from '@/app/(website)/knallbonbon/anmelden/emailTemplate'
import type { FormValues } from '@/app/(website)/knallbonbon/anmelden/schema'
import { knallbonbonEventTitle, knallbonbonFormValues } from '@/emails/_data/sampleData'

type PreviewProps = {
  formValues: Omit<FormValues, 'captchaToken'>
  eventTitle: string
  isWaitlist: boolean
}

export default function KnallbonbonAnmeldungBestaetigung({
  formValues,
  eventTitle,
  isWaitlist,
}: PreviewProps) {
  return confirmationEmailTemplate(formValues, eventTitle, isWaitlist)
}

KnallbonbonAnmeldungBestaetigung.PreviewProps = {
  formValues: knallbonbonFormValues,
  eventTitle: knallbonbonEventTitle,
  isWaitlist: false,
}
