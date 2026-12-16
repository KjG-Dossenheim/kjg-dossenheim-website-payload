import * as React from 'react'
import { Heading, Link, Text } from 'react-email'
import MailBase from '@/components/email/Base'
import type { TannenbaumMeldungData } from './schema'

function formatCoordinates(standort: TannenbaumMeldungData['standort']) {
  return `${standort.lat.toFixed(6)}, ${standort.lng.toFixed(6)}`
}

export function confirmationEmailTemplate(props: TannenbaumMeldungData) {
  return (
    <MailBase>
      <Heading>Meldung erhalten</Heading>
      <Text>Hallo,</Text>
      <Text>
        vielen Dank für deine Meldung. Wir kümmern uns darum, dass der Baum am Standort{' '}
        {formatCoordinates(props.standort)} abgeholt wird.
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
