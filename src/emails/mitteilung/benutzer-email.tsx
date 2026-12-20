import { emailTemplate } from '@/collections/knallbonbonRegistration/beforeDocumentControls/SendMail/emailTemplate'
import { customRegistrationEmail } from '@/emails/_data/sampleData'

type PreviewProps = {
  firstName: string
  lastName: string
  subject: string
  message: string
}

export default function BenutzerEmail(props: PreviewProps) {
  return emailTemplate(props)
}

BenutzerEmail.PreviewProps = customRegistrationEmail
