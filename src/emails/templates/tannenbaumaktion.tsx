import * as React from 'react'
import { Heading, Img, Link, Text } from 'react-email'
import MailBase from '@/components/email/Base'
import { getServerSideURL } from '@/utilities/core/getURL'
import { buildStaticMapUrl } from '@/utilities/integrations/staticMap'
import type { TannenbaumMeldungData } from '@/app/(website)/tannenbaumaktion/melden/schema'

function formatCoordinates(standort: TannenbaumMeldungData['standort']) {
  return `${standort.lat.toFixed(6)}, ${standort.lng.toFixed(6)}`
}

export function confirmationEmailTemplate(props: TannenbaumMeldungData) {
  const mapUrl = `https://www.openstreetmap.org/?mlat=${props.standort.lat}&mlon=${props.standort.lng}#map=18/${props.standort.lat}/${props.standort.lng}`
  const mapImageUrl = buildStaticMapUrl(getServerSideURL(), props.standort.lat, props.standort.lng)

  return (
    <MailBase>
      <Heading>Meldung erhalten</Heading>
      <Text>Hallo,</Text>
      <Text>
        vielen Dank für deine Meldung. Wir kümmern uns darum, dass der Baum am folgenden Standort
        abgeholt wird:
      </Text>
      <Link href={mapUrl}>
        <Img
          alt="Karte des gemeldeten Baumstandorts"
          src={mapImageUrl}
          style={{ borderRadius: '8px', display: 'block', maxWidth: '100%', height: 'auto' }}
          width="100%"
        />
      </Link>
      <Text style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
        Karte:{' '}
        <Link href="https://www.openstreetmap.org/copyright">© OpenStreetMap-Mitwirkende</Link>
      </Text>
      {props.message && <Text>Deine Nachricht: {props.message}</Text>}
      <Text>Mit freundlichen Grüßen, deine KjG Dossenheim</Text>
    </MailBase>
  )
}

export function adminNotificationEmailTemplate(props: TannenbaumMeldungData) {
  const mapUrl = `https://www.openstreetmap.org/?mlat=${props.standort.lat}&mlon=${props.standort.lng}#map=18/${props.standort.lat}/${props.standort.lng}`

  return (
    <MailBase>
      <Heading>Baum nicht abgeholt</Heading>
      <Text>Eine neue Meldung ist eingegangen.</Text>
      <Text>E-Mail: {props.email}</Text>
      <Text>Standort: {formatCoordinates(props.standort)}</Text>
      <Text>
        Auf der Karte ansehen: <Link href={mapUrl}>{mapUrl}</Link>
      </Text>
      {props.message && <Text>Nachricht: {props.message}</Text>}
    </MailBase>
  )
}
