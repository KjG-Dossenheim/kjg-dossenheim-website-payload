import { adminNotificationEmailTemplate } from '@/collections/membershipApplication/email'
import type { MembershipApplication } from '@/payload-types'
import { membershipApplication } from '@/emails/_data/sampleData'

type PreviewProps = MembershipApplication

export default function MitgliedsantragAdmin(props: PreviewProps) {
  return adminNotificationEmailTemplate(props)
}

MitgliedsantragAdmin.PreviewProps = membershipApplication
