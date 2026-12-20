import { verificationEmailTemplate } from '@/app/(website)/knallbonbon/abmelden/emailTemplate'
import { knallbonbonVerificationUrl } from '@/emails/_data/sampleData'

type PreviewProps = {
  verificationUrl: string
}

export default function KnallbonbonAbmeldungBestaetigen({ verificationUrl }: PreviewProps) {
  return verificationEmailTemplate({ verificationUrl })
}

KnallbonbonAbmeldungBestaetigen.PreviewProps = {
  verificationUrl: knallbonbonVerificationUrl,
}
