import { adminNotificationEmailTemplate } from '@/app/(website)/tannenbaumaktion/melden/emailTemplate'
import type { TannenbaumMeldungData } from '@/app/(website)/tannenbaumaktion/melden/schema'
import { tannenbaumMeldung } from '@/emails/_data/sampleData'

type PreviewProps = TannenbaumMeldungData

export default function TannenbaumMeldungAdmin(props: PreviewProps) {
  return adminNotificationEmailTemplate(props)
}

TannenbaumMeldungAdmin.PreviewProps = tannenbaumMeldung
