import type { MembershipApplication } from '@/payload-types'
import type { FormValues as KontaktFormValues } from '@/app/(website)/kontakt/schema'
import type { TannenbaumMeldungData } from '@/app/(website)/tannenbaumaktion/melden/schema'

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
