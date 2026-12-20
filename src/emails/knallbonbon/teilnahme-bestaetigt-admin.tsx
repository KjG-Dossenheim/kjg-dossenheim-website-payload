import { adminConfirmationNotificationEmailTemplate } from '@/app/(website)/knallbonbon/anmelden/emailTemplate'
import { knallbonbonEventTitle, knallbonbonRegistration } from '@/emails/_data/sampleData'

type PreviewProps = {
  registration: typeof knallbonbonRegistration
  eventTitle: string
}

export default function KnallbonbonTeilnahmeBestaetigtAdmin({
  registration,
  eventTitle,
}: PreviewProps) {
  return adminConfirmationNotificationEmailTemplate(registration, eventTitle)
}

KnallbonbonTeilnahmeBestaetigtAdmin.PreviewProps = {
  registration: knallbonbonRegistration,
  eventTitle: knallbonbonEventTitle,
}
