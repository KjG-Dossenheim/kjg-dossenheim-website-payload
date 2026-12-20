import type { MembershipApplication } from '@/payload-types'
import type { FormValues as KnallbonbonFormValues } from '@/app/(website)/knallbonbon/anmelden/schema'
import type { FormValues as KontaktFormValues } from '@/app/(website)/kontakt/schema'
import type { TannenbaumMeldungData } from '@/app/(website)/tannenbaumaktion/melden/schema'

export const knallbonbonEventTitle = 'Knallbonbon 2026'

export const knallbonbonConfirmationUrl =
  'https://kjg-dossenheim.org/knallbonbon/bestaetigen/sample-token'

export const knallbonbonConfirmationDeadline = new Date('2026-06-15T18:00:00+02:00')

export const knallbonbonVerificationUrl =
  'https://kjg-dossenheim.org/knallbonbon/abmelden/bestaetigen/sample-token'

const sampleChild = {
  firstName: 'Laura',
  lastName: 'Schmidt',
  dateOfBirth: '2015-05-20',
  gender: 'female' as const,
  photoConsent: true,
  pickupInfo: 'pickedUp' as const,
  healthInfo: 'Keine besonderen Informationen',
}

export const knallbonbonFormValues: Omit<KnallbonbonFormValues, 'captchaToken'> = {
  event: 'event-sample-id',
  firstName: 'Anna',
  lastName: 'Schmidt',
  email: 'anna.schmidt@example.com',
  phone: '+49123456789',
  address: 'Hauptstraße 10, 12345 Dossenheim',
  city: 'Dossenheim',
  postalCode: '69221',
  child: [sampleChild],
}

export const knallbonbonRegistration = {
  id: 'registration-sample-id',
  firstName: 'Anna',
  lastName: 'Schmidt',
  email: 'anna.schmidt@example.com',
  phone: '+49123456789',
  address: 'Hauptstraße 10, 12345 Dossenheim',
  city: 'Dossenheim',
  postalCode: '69221',
  child: [sampleChild],
}

export const kontaktFormValues: Omit<KontaktFormValues, 'captchaToken'> = {
  firstName: 'Thomas',
  lastName: 'Weber',
  email: 'thomas.weber@example.com',
  phone: '+49123456789',
  message: 'Ich hätte eine Frage zur Mitgliedschaft.',
}

export const tannenbaumMeldung: TannenbaumMeldungData = {
  email: 'max.mustermann@example.com',
  standort: { lat: 49.449242, lng: 8.6732428 },
  message: 'Der Baum steht am Rand des Parkplatzes.',
}

export const membershipApplication: MembershipApplication = {
  id: 'sample-id',
  firstName: 'Max',
  lastName: 'Mustermann',
  name: 'Max Mustermann',
  birthDate: '2000-01-15T00:00:00.000Z',
  address: 'Musterstraße 1',
  city: 'Musterstadt',
  postalCode: '12345',
  email: 'max.mustermann@example.com',
  phone: '+49123456789',
  status: 'new',
  notes: null,
  consentToDataProcessing: true,
  createdAt: '2026-01-15T10:00:00.000Z',
  updatedAt: '2026-01-15T10:00:00.000Z',
}

export const customRegistrationEmail = {
  firstName: 'Anna',
  lastName: 'Schmidt',
  subject: 'Information zum Knallbonbon-Event',
  message:
    'Liebe Eltern,\n\nhiermit möchten wir Sie über den Ablauf des Knallbonbon-Events informieren.',
}
