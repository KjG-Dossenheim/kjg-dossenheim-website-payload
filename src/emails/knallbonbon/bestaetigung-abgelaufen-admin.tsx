import { adminExpirationNotificationEmailTemplate } from '@/app/(website)/knallbonbon/anmelden/emailTemplate'
import { knallbonbonEventTitle, knallbonbonRegistration } from '@/emails/_data/sampleData'

type PreviewProps = {
  registration: typeof knallbonbonRegistration
  eventTitle: string
}

export default function KnallbonbonBestaetigungAbgelaufenAdmin({
  registration,
  eventTitle,
}: PreviewProps) {
  return adminExpirationNotificationEmailTemplate(registration, eventTitle)
}

KnallbonbonBestaetigungAbgelaufenAdmin.PreviewProps = {
  registration: knallbonbonRegistration,
  eventTitle: knallbonbonEventTitle,
}
