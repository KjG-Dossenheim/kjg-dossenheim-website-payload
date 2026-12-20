import { adminPromotionNotificationEmailTemplate } from '@/app/(website)/knallbonbon/anmelden/emailTemplate'
import {
  knallbonbonConfirmationDeadline,
  knallbonbonEventTitle,
  knallbonbonRegistration,
} from '@/emails/_data/sampleData'

type PreviewProps = {
  registration: typeof knallbonbonRegistration
  eventTitle: string
  confirmationDeadline: Date
}

export default function KnallbonbonBeforderungAdmin({
  registration,
  eventTitle,
  confirmationDeadline,
}: PreviewProps) {
  return adminPromotionNotificationEmailTemplate(registration, eventTitle, confirmationDeadline)
}

KnallbonbonBeforderungAdmin.PreviewProps = {
  registration: knallbonbonRegistration,
  eventTitle: knallbonbonEventTitle,
  confirmationDeadline: knallbonbonConfirmationDeadline,
}
