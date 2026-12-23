import * as React from 'react'
import { Button, Hr, Text, Heading } from 'react-email'
import MailBase from '@/components/email/Base'
import { MembershipApplication } from '@/payload-types'
import { getServerSideURL } from '@/utilities/core/getURL'
import { formatDate } from 'date-fns/format'

export function confirmationEmailTemplate(props: MembershipApplication) {
  return (
    <MailBase>
      <Heading>Mitgliedsantrag eingereicht</Heading>
      <Text> Hallo {props.firstName},</Text>
      <Text>
        Vielen Dank für die Einreichung Deines Mitgliedschaftsantrags bei der KjG Dossenheim! Wir
        haben Deinen Antrag erhalten und werden ihn so bald wie möglich bearbeiten.
      </Text>
      <Text>
        Sollten wir weitere Informationen benötigen, werden wir uns bei Dir melden. Ansonsten wirst
        Du in Kürze von uns hören.
      </Text>
      <Text>Mit freundlichen Grüßen,</Text>
      <Text>Deine KjG Dossenheim</Text>
    </MailBase>
  )
}

export function adminNotificationEmailTemplate(props: MembershipApplication) {
  return (
    <MailBase>
      <Text>Neuer Mitgliedschaftsantrag eingegangen</Text>
      <Hr />
      <Text>
        Name: {props.firstName} {props.lastName}
      </Text>
      <Text>E-Mail: {props.email}</Text>
      <Text>Telefon: {props.phone}</Text>
      <Text>Adresse: {props.address}</Text>
      <Text>Geburtsdatum: {formatDate(props.birthDate, 'dd.MM.yyyy')}</Text>
      <Button
        className="bg-primary px-3 py-2 leading-4 font-medium text-white"
        href={`${getServerSideURL()}/admin/collections/membershipApplication/${props.id}`}
      >
        Antrag ansehen
      </Button>
    </MailBase>
  )
}
