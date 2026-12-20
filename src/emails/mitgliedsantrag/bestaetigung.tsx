import { confirmationEmailTemplate } from '@/collections/membershipApplication/email'
import type { MembershipApplication } from '@/payload-types'
import { membershipApplication } from '@/emails/_data/sampleData'

type PreviewProps = MembershipApplication

export default function MitgliedsantragBestaetigung(props: PreviewProps) {
  return confirmationEmailTemplate(props)
}

MitgliedsantragBestaetigung.PreviewProps = membershipApplication
