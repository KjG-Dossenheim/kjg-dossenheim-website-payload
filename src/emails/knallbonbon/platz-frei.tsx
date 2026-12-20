import { spotAvailableEmailTemplate } from '@/app/(website)/knallbonbon/anmelden/emailTemplate'
import {
  knallbonbonConfirmationDeadline,
  knallbonbonConfirmationUrl,
  knallbonbonEventTitle,
  knallbonbonRegistration,
} from '@/emails/_data/sampleData'

type PreviewProps = {
  registration: typeof knallbonbonRegistration
  eventTitle: string
  confirmationUrl: string
  confirmationDeadline: Date
}

export default function KnallbonbonPlatzFrei({
  registration,
  eventTitle,
  confirmationUrl,
  confirmationDeadline,
}: PreviewProps) {
  return spotAvailableEmailTemplate(registration, eventTitle, confirmationUrl, confirmationDeadline)
}

KnallbonbonPlatzFrei.PreviewProps = {
  registration: knallbonbonRegistration,
  eventTitle: knallbonbonEventTitle,
  confirmationUrl: knallbonbonConfirmationUrl,
  confirmationDeadline: knallbonbonConfirmationDeadline,
}
