import { confirmationSuccessEmailTemplate } from '@/app/(website)/knallbonbon/anmelden/emailTemplate'
import { knallbonbonEventTitle, knallbonbonRegistration } from '@/emails/_data/sampleData'

type PreviewProps = {
  registration: typeof knallbonbonRegistration
  eventTitle: string
}

export default function KnallbonbonTeilnahmeBestaetigt({ registration, eventTitle }: PreviewProps) {
  return confirmationSuccessEmailTemplate(registration, eventTitle)
}

KnallbonbonTeilnahmeBestaetigt.PreviewProps = {
  registration: knallbonbonRegistration,
  eventTitle: knallbonbonEventTitle,
}
