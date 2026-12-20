import { confirmationEmailTemplate } from '@/app/(website)/tannenbaumaktion/melden/emailTemplate'
import type { TannenbaumMeldungData } from '@/app/(website)/tannenbaumaktion/melden/schema'
import { tannenbaumMeldung } from '@/emails/_data/sampleData'

type PreviewProps = TannenbaumMeldungData

export default function TannenbaumMeldungBestaetigung(props: PreviewProps) {
  return confirmationEmailTemplate(props)
}

TannenbaumMeldungBestaetigung.PreviewProps = tannenbaumMeldung
