'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast, Toaster } from 'sonner'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { PhoneInput } from '@/components/ui/phone-input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Item, ItemGroup, ItemContent, ItemActions } from '@/components/ui/item'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

import type { SommerfreizeitAnmeldung, SommerfreizeitChild } from '@/payload-types'

import { completeOrderCheckAction, getOrderFlowView } from '../actions'
import { Pen, RefreshCw, Trash, Plus, Download } from 'lucide-react'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'

type PositionView = {
  positionId: string
  orderPosition: string
  firstName: string
  lastName: string
  pretixOrderID: string
  pretixSecret: string
}

type CheckFormProps = {
  accountDefaults: {
    phone: string
    address: string
    postalCode: string
    city: string
  }
  orderCode: string
  pretixOrderID: string
  pretixSecret: string
  pretixEvent: string
  pretixEventId: string
  positions: PositionView[]
  showAccountCreatedMessage: boolean
}

type ChildFormState = {
  positionId: string
  orderPosition: string
  pretixOrderID: string
  pretixSecret: string
  firstName: SommerfreizeitChild['firstName']
  lastName: SommerfreizeitChild['lastName']
  dateOfBirth: string
  gender: SommerfreizeitChild['gender'] | undefined
  class: SommerfreizeitAnmeldung['class'] | undefined
  krankenversicherung: string
  krankenversicherungArt: SommerfreizeitAnmeldung['krankenversicherungArt']
  krankenversicherungNummer: string
  krankenkassenKarte: SommerfreizeitAnmeldung['krankenkassenKarte']
  foodAllergies: string
  otherAllergies: string
  medicalConditions: string
  medikamente: string
  medikamenteArray: SommerfreizeitAnmeldung['medikamenteArray']
  arzt: string
  arztTelefon: string
  hausarztmodell: SommerfreizeitAnmeldung['hausarztmodell']
  schwimmer: SommerfreizeitAnmeldung['schwimmer']
  schwimmabzeichen: SommerfreizeitAnmeldung['schwimmabzeichen']
  bemerkungen: string
  impfpass: SommerfreizeitAnmeldung['impfpass']
  zimmerwunsch: SommerfreizeitAnmeldung['zimmerwunsch']
  foodPreferences: SommerfreizeitAnmeldung['foodPreferences']
  agbAkzeptiert: SommerfreizeitAnmeldung['agbAkzeptiert']
  datenschutzAkzeptiert: SommerfreizeitAnmeldung['datenschutzAkzeptiert']
  bildrechteAkzeptiert: SommerfreizeitAnmeldung['bildrechteAkzeptiert']
  bildrechte: SommerfreizeitAnmeldung['bildrechte']
}

const genderLabels = {
  male: 'Männlich',
  female: 'Weiblich',
  diverse: 'Divers',
} as const

const classLabels = {
  '3': '3. Klasse',
  '4': '4. Klasse',
  '5': '5. Klasse',
  '6': '6. Klasse',
  '7': '7. Klasse',
  '8': '8. Klasse',
  '9': '9. Klasse',
  '10': '10. Klasse',
} as const

const krankenversicherungArtLabels = {
  gesetzlich: 'Gesetzlich',
  privat: 'Privat',
} as const

const schwimmabzeichenLabels = {
  none: 'Kein Abzeichen',
  seepferdchen: 'Seepferdchen',
  bronze: 'Bronze',
  silber: 'Silber',
  gold: 'Gold',
} as const

function buildInitialChild(position: PositionView): ChildFormState {
  return {
    positionId: position.positionId,
    orderPosition: position.orderPosition,
    pretixOrderID: position.pretixOrderID,
    pretixSecret: position.pretixSecret,
    firstName: position.firstName,
    lastName: position.lastName,
    dateOfBirth: '',
    gender: undefined,
    class: undefined,
    krankenversicherung: '',
    krankenversicherungArt: undefined,
    krankenversicherungNummer: '',
    krankenkassenKarte: false,
    foodAllergies: '',
    otherAllergies: '',
    medicalConditions: '',
    medikamente: '',
    medikamenteArray: undefined,
    arzt: '',
    arztTelefon: '',
    hausarztmodell: false,
    schwimmer: false,
    schwimmabzeichen: undefined,
    bemerkungen: '',
    zimmerwunsch: [],
    impfpass: false,
    foodPreferences: 'none',
    agbAkzeptiert: false,
    datenschutzAkzeptiert: false,
    bildrechteAkzeptiert: false,
    bildrechte: [],
  }
}

export function CheckForm({
  accountDefaults,
  orderCode,
  pretixOrderID,
  pretixSecret,
  pretixEventId,
  positions,
  showAccountCreatedMessage,
}: CheckFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [phone, setPhone] = useState(accountDefaults.phone)
  const [address, setAddress] = useState(accountDefaults.address)
  const [postalCode, setPostalCode] = useState(accountDefaults.postalCode)
  const [city, setCity] = useState(accountDefaults.city)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [children, setChildren] = useState<ChildFormState[]>(() =>
    positions.map((position) => buildInitialChild(position)),
  )
  useEffect(() => {
    if (showAccountCreatedMessage) {
      toast.success('Für diese Bestellung wurde ein Konto angelegt.', {
        toasterId: 'sommerfreizeit-check',
        closeButton: true,
        duration: Infinity,
      })
    }
  }, [showAccountCreatedMessage])

  const isFormValid =
    children.length > 0 &&
    phone.trim().length > 0 &&
    address.trim().length > 0 &&
    postalCode.trim().length > 0 &&
    city.trim().length > 0 &&
    children.every(
      (child) =>
        child.firstName.trim().length > 0 &&
        child.lastName.trim().length > 0 &&
        child.dateOfBirth.trim().length > 0 &&
        child.gender != null &&
        child.class != null &&
        child.krankenversicherung.trim().length > 0 &&
        child.krankenversicherungArt != null &&
        child.arzt.trim().length > 0 &&
        child.arztTelefon.trim().length > 0 &&
        child.agbAkzeptiert === true &&
        child.datenschutzAkzeptiert === true &&
        child.bildrechteAkzeptiert === true,
    )
  const pretixModifyHref = `${process.env.NEXT_PUBLIC_PRETIX_URL}/${process.env.NEXT_PUBLIC_PRETIX_ORGANIZER}/${pretixEventId}/order/${pretixOrderID}/${pretixSecret}/modify`
  const updateChild = <K extends keyof ChildFormState>(
    index: number,
    key: K,
    value: ChildFormState[K],
  ) => {
    setChildren((prev) => {
      const clone = [...prev]
      clone[index] = {
        ...clone[index],
        [key]: value,
      }
      return clone
    })
  }

  const handleRefresh = () => {
    startTransition(async () => {
      setIsRefreshing(true)

      try {
        const flow = await getOrderFlowView({ orderCode })

        if (!flow) {
          toast.error('Die Bestellung konnte nicht geladen werden.', {
            toasterId: 'sommerfreizeit-check',
            closeButton: true,
            duration: Infinity,
          })
          return
        }

        // Reconcile positions by positionId — preserve existing editable fields
        const refreshed = flow.positions

        const newChildren: ChildFormState[] = refreshed.map((pos) => {
          const existing = children.find((c) => c.positionId === pos.positionId)

          if (existing) {
            return {
              ...existing,
              firstName: pos.firstName,
              lastName: pos.lastName,
              pretixOrderID: pos.pretixOrderID,
              pretixSecret: pos.pretixSecret,
            }
          }

          return buildInitialChild(pos)
        })

        // Detect removed positions
        const removed = children.filter(
          (c) => !refreshed.some((p) => p.positionId === c.positionId),
        )

        setChildren(newChildren)

        if (removed.length > 0) {
          toast.error(
            `Einige Positionen wurden in Pretix entfernt (${removed.length}). Die Bestellung wurde aktualisiert.`,
            {
              toasterId: 'sommerfreizeit-check',
              closeButton: true,
              duration: Infinity,
            },
          )
        } else {
          toast.success('Die Bestellung wurde aktualisiert.', {
            toasterId: 'sommerfreizeit-check',
            closeButton: true,
            duration: Infinity,
          })
        }
      } catch (_err) {
        toast.error('Beim Aktualisieren ist ein Fehler aufgetreten. Bitte versuche es erneut.', {
          toasterId: 'sommerfreizeit-check',
          closeButton: true,
          duration: Infinity,
        })
      } finally {
        setIsRefreshing(false)
      }
    })
  }

  const handleExport = () => {
    const exportData = {
      orderCode,
      pretixOrderID,
      pretixEvent: pretixEventId,
      contact: {
        phone,
        address,
        postalCode,
        city,
      },
      children: children.map((child) => ({
        positionId: child.positionId,
        orderPosition: child.orderPosition,
        firstName: child.firstName,
        lastName: child.lastName,
        dateOfBirth: child.dateOfBirth,
        gender: child.gender,
        class: child.class,
        krankenversicherung: child.krankenversicherung,
        krankenversicherungArt: child.krankenversicherungArt,
        krankenversicherungNummer: child.krankenversicherungNummer,
        krankenkassenKarte: child.krankenkassenKarte,
        foodAllergies: child.foodAllergies,
        foodPreferences: child.foodPreferences,
        otherAllergies: child.otherAllergies,
        medicalConditions: child.medicalConditions,
        medikamente: child.medikamente,
        arzt: child.arzt,
        arztTelefon: child.arztTelefon,
        hausarztmodell: child.hausarztmodell,
        schwimmer: child.schwimmer,
        schwimmabzeichen: child.schwimmabzeichen,
        bemerkungen: child.bemerkungen,
        impfpass: child.impfpass,
        zimmerwunsch: child.zimmerwunsch,
        agbAkzeptiert: child.agbAkzeptiert,
        datenschutzAkzeptiert: child.datenschutzAkzeptiert,
        bildrechteAkzeptiert: child.bildrechteAkzeptiert,
        bildrechte: child.bildrechte,
      })),
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `anmeldung-${orderCode}.json`
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)
    URL.revokeObjectURL(url)

    toast.success('Daten wurden als JSON exportiert.', {
      toasterId: 'sommerfreizeit-check',
      closeButton: true,
      duration: Infinity,
    })
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // previous notifications are handled via toasts

    startTransition(async () => {
      const result = await completeOrderCheckAction({
        orderCode,
        phone,
        address,
        postalCode,
        city,
        children: children.map((child) => ({
          positionId: child.positionId,
          firstName: child.firstName,
          lastName: child.lastName,
          dateOfBirth: child.dateOfBirth,
          gender: child.gender as SommerfreizeitChild['gender'],
          class: child.class as SommerfreizeitAnmeldung['class'],
          krankenversicherung: child.krankenversicherung,
          krankenversicherungArt: child.krankenversicherungArt ?? null,
          krankenversicherungNummer: child.krankenversicherungNummer,
          krankenkassenKarte: child.krankenkassenKarte,
          foodAllergies: child.foodAllergies,
          foodPreferences: child.foodPreferences,
          otherAllergies: child.otherAllergies,
          medicalConditions: child.medicalConditions,
          medikamente: child.medikamente,
          medikamenteArray: child.medikamenteArray,
          arzt: child.arzt,
          arztTelefon: child.arztTelefon,
          hausarztmodell: child.hausarztmodell,
          schwimmer: child.schwimmer,
          schwimmabzeichen: child.schwimmabzeichen,
          bemerkungen: child.bemerkungen,
          impfpass: child.impfpass,
          zimmerwunsch: child.zimmerwunsch?.map((zimmerwunsch) => ({
            firstName: zimmerwunsch.firstName,
            lastName: zimmerwunsch.lastName ?? '',
          })),
          datenschutzAkzeptiert: child.datenschutzAkzeptiert,
          agbAkzeptiert: child.agbAkzeptiert,
          bildrechte: child.bildrechte,
          bildrechteAkzeptiert: child.bildrechteAkzeptiert,
        })),
      })

      if (!result.success) {
        toast.error(result.message || 'Die Anmeldung konnte nicht abgeschlossen werden.', {
          toasterId: 'sommerfreizeit-check',
          closeButton: true,
          duration: Infinity,
        })
        return
      }

      toast.success(result.message, {
        toasterId: 'sommerfreizeit-check',
        closeButton: true,
        duration: Infinity,
      })
      if (process.env.NODE_ENV !== 'development') {
        router.push('/sommerfreizeit/account')
        router.refresh()
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Toaster richColors id="sommerfreizeit-check" />
      <Card>
        <CardHeader>
          <CardTitle>Kontaktdaten</CardTitle>
          <CardDescription>Bitte überprüfe und vervollständige deine Kontaktdaten.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="phone" required>
              Telefonnummer
            </Label>
            <PhoneInput
              id="phone"
              value={phone}
              onChange={(value) => setPhone(value ?? '')}
              required
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address" required>
              Adresse
            </Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="postalCode" required>
              Postleitzahl
            </Label>
            <Input
              id="postalCode"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              required
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city" required>
              Ort
            </Label>
            <Input
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
              disabled={isPending}
            />
          </div>
        </CardContent>
      </Card>

      {children.map((child, index) => (
        <Card key={child.positionId}>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle>
                {child.firstName} {child.lastName}
              </CardTitle>
              <CardDescription>Position ID: {child.orderPosition}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleRefresh}
                disabled={isRefreshing}
                aria-label="Pretix aktualisieren"
              >
                <RefreshCw />
              </Button>
              <Link
                href={pretixModifyHref}
                target="_blank"
                rel="noopener"
                className={buttonVariants({ variant: 'outline', size: 'icon' })}
              >
                <Pen />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <FieldGroup>
              <FieldSet>
                <FieldLegend>Persönliche Informationen</FieldLegend>
                <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor={`firstName-${child.positionId}`}>Vorname</FieldLabel>
                    <Input id={`firstName-${child.positionId}`} value={child.firstName} disabled />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`lastName-${child.positionId}`}>Nachname</FieldLabel>
                    <Input id={`lastName-${child.positionId}`} value={child.lastName} disabled />
                  </Field>
                </FieldGroup>
                <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Field>
                    <FieldLabel htmlFor={`birthDate-${child.positionId}`} required>
                      Geburtsdatum
                    </FieldLabel>
                    <Input
                      id={`birthDate-${child.positionId}`}
                      type="date"
                      value={child.dateOfBirth ?? ''}
                      onChange={(event) => updateChild(index, 'dateOfBirth', event.target.value)}
                      required
                      disabled={isPending}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`gender-${child.positionId}`} required>
                      Geschlecht
                    </FieldLabel>
                    <Select
                      value={child.gender}
                      onValueChange={(value) =>
                        updateChild(index, 'gender', value as ChildFormState['gender'])
                      }
                      required
                      disabled={isPending}
                    >
                      <SelectTrigger
                        id={`gender-${child.positionId}`}
                        aria-label={`Geschlecht fuer Kind ${index + 1}`}
                        className="w-full"
                      >
                        <SelectValue placeholder="Bitte wählen">
                          {(value) => genderLabels[value as keyof typeof genderLabels] ?? value}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="male" label="Männlich">
                            Männlich
                          </SelectItem>
                          <SelectItem value="female" label="Weiblich">
                            Weiblich
                          </SelectItem>
                          <SelectItem value="diverse" label="Divers">
                            Divers
                          </SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`class-${child.positionId}`} required>
                      Klasse
                    </FieldLabel>
                    <Select
                      value={child.class}
                      onValueChange={(value) =>
                        updateChild(index, 'class', value as ChildFormState['class'])
                      }
                      required
                      disabled={isPending}
                    >
                      <SelectTrigger
                        id={`class-${child.positionId}`}
                        aria-label={`Klasse fuer Kind ${index + 1}`}
                        className="w-full"
                      >
                        <SelectValue placeholder="Keine Angabe">
                          {(value) => classLabels[value as keyof typeof classLabels] ?? value}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="3" label="3. Klasse">
                            3. Klasse
                          </SelectItem>
                          <SelectItem value="4" label="4. Klasse">
                            4. Klasse
                          </SelectItem>
                          <SelectItem value="5" label="5. Klasse">
                            5. Klasse
                          </SelectItem>
                          <SelectItem value="6" label="6. Klasse">
                            6. Klasse
                          </SelectItem>
                          <SelectItem value="7" label="7. Klasse">
                            7. Klasse
                          </SelectItem>
                          <SelectItem value="8" label="8. Klasse">
                            8. Klasse
                          </SelectItem>
                          <SelectItem value="9" label="9. Klasse">
                            9. Klasse
                          </SelectItem>
                          <SelectItem value="10" label="10. Klasse">
                            10. Klasse
                          </SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                </FieldGroup>
              </FieldSet>
              <FieldSet className="md:max-w-2/3 md:pr-1">
                <Field>
                  <FieldLabel>Zimmerwunsch</FieldLabel>
                  <ItemGroup>
                    {(child.zimmerwunsch || []).map((roomMate, roomIndex) => (
                      <Item key={roomIndex} size="sm" variant="outline">
                        <ItemContent className="flex gap-1 sm:flex-row">
                          <Input
                            id={`zimmer-first-${child.positionId}-${roomIndex}`}
                            placeholder="Vorname"
                            value={roomMate.firstName || ''}
                            onChange={(e) => {
                              const updated = [...(child.zimmerwunsch || [])]
                              updated[roomIndex] = {
                                ...updated[roomIndex],
                                firstName: e.target.value,
                              }
                              updateChild(index, 'zimmerwunsch', updated)
                            }}
                            disabled={isPending}
                            required
                          />
                          <Input
                            id={`zimmer-last-${child.positionId}-${roomIndex}`}
                            placeholder="Nachname (optional)"
                            value={roomMate.lastName || ''}
                            onChange={(e) => {
                              const updated = [...(child.zimmerwunsch || [])]
                              updated[roomIndex] = {
                                ...updated[roomIndex],
                                lastName: e.target.value,
                              }
                              updateChild(index, 'zimmerwunsch', updated)
                            }}
                            disabled={isPending}
                          />
                        </ItemContent>
                        <ItemActions>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              const updated = (child.zimmerwunsch || []).filter(
                                (_, i) => i !== roomIndex,
                              )
                              updateChild(index, 'zimmerwunsch', updated)
                            }}
                            disabled={isPending}
                            aria-label="Zimmerwunsch entfernen"
                          >
                            <Trash className="size-4" />
                          </Button>
                        </ItemActions>
                      </Item>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const updated = [
                          ...(child.zimmerwunsch || []),
                          { firstName: '', lastName: '' },
                        ]
                        updateChild(index, 'zimmerwunsch', updated)
                      }}
                      disabled={isPending}
                      className="w-full"
                    >
                      <Plus className="mr-2 size-4" />
                      Zimmerwunsch hinzufügen
                    </Button>
                  </ItemGroup>
                </Field>
              </FieldSet>
              <FieldSet>
                <FieldLegend>Krankenkasse</FieldLegend>
                <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Field>
                    <FieldLabel htmlFor={`insurance-${child.positionId}`} required>
                      Krankenversicherung
                    </FieldLabel>
                    <Input
                      id={`insurance-${child.positionId}`}
                      value={child.krankenversicherung}
                      onChange={(event) =>
                        updateChild(index, 'krankenversicherung', event.target.value)
                      }
                      required
                      disabled={isPending}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`insurance-type-${child.positionId}`} required>
                      Versicherungsart
                    </FieldLabel>
                    <Select
                      value={child.krankenversicherungArt}
                      onValueChange={(value) =>
                        updateChild(
                          index,
                          'krankenversicherungArt',
                          value as ChildFormState['krankenversicherungArt'],
                        )
                      }
                      required
                      disabled={isPending}
                    >
                      <SelectTrigger
                        id={`insurance-type-${child.positionId}`}
                        aria-label={`Versicherungsart fuer Kind ${index + 1}`}
                        className="w-full"
                      >
                        <SelectValue>
                          {(value) =>
                            krankenversicherungArtLabels[
                              value as keyof typeof krankenversicherungArtLabels
                            ] ?? value
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="gesetzlich" label="Gesetzlich">
                            Gesetzlich
                          </SelectItem>
                          <SelectItem value="privat" label="Privat">
                            Privat
                          </SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`insurance-number-${child.positionId}`}>
                      Versichertennummer
                    </FieldLabel>
                    <Input
                      id={`insurance-number-${child.positionId}`}
                      value={child.krankenversicherungNummer}
                      onChange={(event) =>
                        updateChild(index, 'krankenversicherungNummer', event.target.value)
                      }
                      disabled={isPending}
                    />
                  </Field>
                </FieldGroup>
                <FieldSet>
                  <FieldGroup data-slot="checkbox-group">
                    <Field orientation="horizontal">
                      <Checkbox
                        id={`krankenkassenkarte-${child.positionId}`}
                        checked={child.krankenkassenKarte ?? false}
                        onCheckedChange={(checked) =>
                          updateChild(index, 'krankenkassenKarte', checked == true)
                        }
                        disabled={isPending}
                      />
                      <FieldContent>
                        <FieldLabel htmlFor={`krankenkassenkarte-${child.positionId}`}>
                          Krankenkassenkarte vorhanden
                        </FieldLabel>
                        <FieldDescription>
                          {child.firstName} hat eine Krankenkassenkarte und bringt sie mit.
                        </FieldDescription>
                      </FieldContent>
                    </Field>
                    <Field orientation="horizontal">
                      <Checkbox
                        id={`Impfpass-${child.positionId}`}
                        checked={child.impfpass ?? false}
                        onCheckedChange={(checked) =>
                          updateChild(index, 'impfpass', checked == true)
                        }
                        disabled={isPending}
                      />
                      <FieldContent>
                        <FieldLabel htmlFor={`Impfpass-${child.positionId}`}>
                          Impfpass vorhanden
                        </FieldLabel>
                        <FieldDescription>
                          {child.firstName} hat einen Impfpass und bringt ihn mit.
                        </FieldDescription>
                      </FieldContent>
                    </Field>
                  </FieldGroup>
                </FieldSet>
              </FieldSet>
              <FieldSet>
                <FieldLegend>Ernährung</FieldLegend>
                <FieldGroup className="grid grid-cols-1 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor={`food-allergies-${child.positionId}`}>
                      Lebensmittelallergien
                    </FieldLabel>
                    <Textarea
                      id={`food-allergies-${child.positionId}`}
                      value={child.foodAllergies}
                      onChange={(event) => updateChild(index, 'foodAllergies', event.target.value)}
                      disabled={isPending}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`foodPreferences-${child.positionId}`}>
                      Ernährungspräferenzen
                    </FieldLabel>
                    <RadioGroup
                      id={`foodPreferences-${child.positionId}`}
                      defaultValue="none"
                      value={child.foodPreferences}
                      onValueChange={(value) =>
                        updateChild(
                          index,
                          'foodPreferences',
                          value as ChildFormState['foodPreferences'],
                        )
                      }
                    >
                      <Field orientation="horizontal">
                        <RadioGroupItem
                          value="none"
                          id={`none-${child.positionId}`}
                          disabled={isPending}
                        />
                        <FieldContent>
                          <FieldLabel htmlFor={`none-${child.positionId}`}>Keine</FieldLabel>
                        </FieldContent>
                      </Field>
                      <Field orientation="horizontal">
                        <RadioGroupItem
                          value="vegetarisch"
                          id={`vegetarisch-${child.positionId}`}
                          disabled={isPending}
                        />
                        <FieldContent>
                          <FieldLabel htmlFor={`vegetarisch-${child.positionId}`}>
                            Vegetarisch
                          </FieldLabel>
                        </FieldContent>
                      </Field>
                      <Field orientation="horizontal">
                        <RadioGroupItem
                          value="vegan"
                          id={`vegan-${child.positionId}`}
                          disabled={isPending}
                        />
                        <FieldContent>
                          <FieldLabel htmlFor={`vegan-${child.positionId}`}>Vegan</FieldLabel>
                        </FieldContent>
                      </Field>
                    </RadioGroup>
                  </Field>
                </FieldGroup>
              </FieldSet>
              <FieldSet className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor={`other-allergies-${child.positionId}`}>
                    Sonstige Allergien
                  </FieldLabel>
                  <Textarea
                    id={`other-allergies-${child.positionId}`}
                    value={child.otherAllergies}
                    onChange={(event) => updateChild(index, 'otherAllergies', event.target.value)}
                    disabled={isPending}
                  />
                </Field>
              </FieldSet>
              <FieldSet className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor={`medical-conditions-${child.positionId}`}>
                    Vorerkrankungen
                  </FieldLabel>
                  <Textarea
                    id={`medical-conditions-${child.positionId}`}
                    value={child.medicalConditions}
                    onChange={(event) =>
                      updateChild(index, 'medicalConditions', event.target.value)
                    }
                    disabled={isPending}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor={`medikamente-${child.positionId}`}>Medikamente</FieldLabel>
                  <Textarea
                    id={`medikamente-${child.positionId}`}
                    value={child.medikamente}
                    onChange={(event) => updateChild(index, 'medikamente', event.target.value)}
                    disabled={isPending}
                  />
                </Field>
              </FieldSet>
              <FieldSet>
                <FieldLegend>Ärztliche Versorgung</FieldLegend>
                <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor={`doctor-${child.positionId}`} required>
                      Arzt
                    </FieldLabel>
                    <Input
                      id={`doctor-${child.positionId}`}
                      value={child.arzt}
                      onChange={(event) => updateChild(index, 'arzt', event.target.value)}
                      required
                      disabled={isPending}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`doctor-phone-${child.positionId}`} required>
                      Arzt-Telefonnummer
                    </FieldLabel>
                    <PhoneInput
                      id={`doctor-phone-${child.positionId}`}
                      value={child.arztTelefon}
                      onChange={(value) => updateChild(index, 'arztTelefon', value ?? '')}
                      required
                      disabled={isPending}
                    />
                  </Field>
                </FieldGroup>
                <FieldGroup>
                  <Field orientation="horizontal">
                    <Checkbox
                      id={`hausarztmodell-${child.positionId}`}
                      checked={child.hausarztmodell ?? false}
                      onCheckedChange={(checked) =>
                        updateChild(index, 'hausarztmodell', checked === true)
                      }
                      disabled={isPending}
                    />
                    <FieldContent>
                      <FieldLabel htmlFor={`hausarztmodell-${child.positionId}`}>
                        Hausarztmodell
                      </FieldLabel>
                      <FieldDescription>
                        Bitte gib an, ob {child.firstName} am{' '}
                        <Link
                          href="https://www.bundesgesundheitsministerium.de/hausarztsystem"
                          target="_blank"
                          rel="noopener"
                        >
                          Hausarztmodell
                        </Link>{' '}
                        teilnimmt.
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                </FieldGroup>
              </FieldSet>
              <FieldSet>
                <FieldLegend>Programm</FieldLegend>
                <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field orientation="horizontal">
                    <Checkbox
                      id={`schwimmer-${child.positionId}`}
                      checked={child.schwimmer ?? false}
                      onCheckedChange={(checked) =>
                        updateChild(index, 'schwimmer', checked === true)
                      }
                      disabled={isPending}
                    />
                    <FieldContent>
                      <FieldLabel htmlFor={`schwimmer-${child.positionId}`}>
                        {child.firstName} kann schwimmen
                      </FieldLabel>
                    </FieldContent>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`schwimmabzeichen-${child.positionId}`}>
                      Schwimmabzeichen
                    </FieldLabel>
                    <Select
                      value={child.schwimmabzeichen}
                      onValueChange={(value) =>
                        updateChild(
                          index,
                          'schwimmabzeichen',
                          value as ChildFormState['schwimmabzeichen'],
                        )
                      }
                      disabled={isPending}
                    >
                      <SelectTrigger
                        id={`schwimmabzeichen-${child.positionId}`}
                        aria-label={`Schwimmabzeichen fuer Kind ${index + 1}`}
                        className="w-full"
                      >
                        <SelectValue placeholder="Kein Abzeichen">
                          {(value) =>
                            value === null
                              ? 'Kein Abzeichen'
                              : (schwimmabzeichenLabels[
                                  value as keyof typeof schwimmabzeichenLabels
                                ] ?? value)
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value={null}>Kein Abzeichen</SelectItem>
                          <SelectItem value="seepferdchen">Seepferdchen</SelectItem>
                          <SelectItem value="bronze">Bronze</SelectItem>
                          <SelectItem value="silber">Silber</SelectItem>
                          <SelectItem value="gold">Gold</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                </FieldGroup>
              </FieldSet>
              <FieldSet>
                <FieldLegend>Sonstiges</FieldLegend>
                <Field>
                  <FieldLabel htmlFor={`bemerkungen-${child.positionId}`}>
                    Weitere Hinweise
                  </FieldLabel>
                  <Textarea
                    id={`bemerkungen-${child.positionId}`}
                    value={child.bemerkungen ?? ''}
                    onChange={(event) => updateChild(index, 'bemerkungen', event.target.value)}
                    disabled={isPending}
                  />
                </Field>
              </FieldSet>
              <FieldSet>
                <FieldLegend>Bildrechte</FieldLegend>
                <FieldGroup>
                  <Field orientation="horizontal">
                    <Checkbox
                      id={`bildrechte-${child.positionId}`}
                      checked={child.bildrechteAkzeptiert}
                      onCheckedChange={(checked) =>
                        updateChild(index, 'bildrechteAkzeptiert', checked === true)
                      }
                      required
                      disabled={isPending}
                    />
                    <FieldContent>
                      <FieldLabel htmlFor={`bildrechte-${child.positionId}`} required>
                        Ich akzeptiere, dass Fotos von {child.firstName} gemacht werden
                      </FieldLabel>
                    </FieldContent>
                  </Field>
                  <FieldGroup data-slot="checkbox-group">
                    <FieldLabel>Für welche Zwecke dürfen die Fotos verwendet werden?</FieldLabel>
                    <FieldGroup data-slot="checkbox-group">
                      <Field orientation="horizontal">
                        <Checkbox
                          id={`bildrechte-internal-${child.positionId}`}
                          checked={child.bildrechte?.includes('internal') ?? false}
                          onCheckedChange={(checked) => {
                            const updated = checked
                              ? [...(child.bildrechte ?? []), 'internal' as const]
                              : (child.bildrechte ?? []).filter((value) => value !== 'internal')
                            updateChild(index, 'bildrechte', updated as ('public' | 'internal')[])
                          }}
                          disabled={isPending}
                        />
                        <FieldContent>
                          <FieldLabel htmlFor={`bildrechte-internal-${child.positionId}`}>
                            Interne Zwecke (z. B. Fotoalben)
                          </FieldLabel>
                        </FieldContent>
                      </Field>
                      <Field orientation="horizontal">
                        <Checkbox
                          id={`bildrechte-public-${child.positionId}`}
                          checked={child.bildrechte?.includes('public') ?? false}
                          onCheckedChange={(checked) => {
                            const updated = checked
                              ? [...(child.bildrechte ?? []), 'public' as const]
                              : (child.bildrechte ?? []).filter((value) => value !== 'public')
                            updateChild(index, 'bildrechte', updated as ('public' | 'internal')[])
                          }}
                          disabled={isPending}
                        />
                        <FieldContent>
                          <FieldLabel htmlFor={`bildrechte-public-${child.positionId}`}>
                            Öffentliche Zwecke (z. B. Presse- und Öffentlichkeitsarbeit)
                          </FieldLabel>
                        </FieldContent>
                      </Field>
                    </FieldGroup>
                  </FieldGroup>
                </FieldGroup>
              </FieldSet>
              <FieldSet>
                <FieldLegend>Rechtliches</FieldLegend>
                <FieldGroup className="gap-3">
                  <Field orientation="horizontal">
                    <Checkbox
                      id={`agb-${child.positionId}`}
                      checked={child.agbAkzeptiert}
                      onCheckedChange={(checked) =>
                        updateChild(index, 'agbAkzeptiert', checked === true)
                      }
                      required
                      disabled={isPending}
                    />
                    <FieldContent>
                      <FieldLabel htmlFor={`agb-${child.positionId}`} required>
                        <span className="gap-1">
                          <span>Ich habe die</span>
                          <Link
                            href="/agb"
                            target="_blank"
                            rel="noopener"
                            className="mx-1 underline"
                          >
                            AGB
                          </Link>
                          <span>gelesen und akzeptiere sie.</span>
                        </span>
                      </FieldLabel>
                    </FieldContent>
                  </Field>
                  <Field orientation="horizontal">
                    <Checkbox
                      id={`datenschutz-${child.positionId}`}
                      checked={child.datenschutzAkzeptiert}
                      onCheckedChange={(checked) =>
                        updateChild(index, 'datenschutzAkzeptiert', checked === true)
                      }
                      required
                      disabled={isPending}
                    />
                    <FieldContent>
                      <FieldLabel
                        htmlFor={`datenschutz-${child.positionId}`}
                        required
                        className="gap-1"
                      >
                        <span>
                          <span>Ich habe die</span>
                          <Link
                            href="/datenschutz/sommerfreizeit"
                            target="_blank"
                            rel="noopener"
                            className="mx-1 underline"
                          >
                            Datenschutzerklärung
                          </Link>{' '}
                          <span>gelesen und akzeptiere sie.</span>
                        </span>
                      </FieldLabel>
                    </FieldContent>
                  </Field>
                </FieldGroup>
              </FieldSet>
            </FieldGroup>
          </CardContent>
        </Card>
      ))}

      <Card>
        <CardHeader>
          <CardTitle>Anmeldung abschliessen</CardTitle>
          <CardDescription>
            Prüfe die Angaben noch einmal und sende die Anmeldung dann ab.
          </CardDescription>
        </CardHeader>
        <CardFooter className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <Button type="submit" disabled={isPending || !isFormValid} className="w-full sm:w-auto">
            {isPending ? 'Wird gespeichert...' : 'Anmeldung abschliessen'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleExport}
            disabled={isPending || !isFormValid}
            className="w-full sm:w-auto"
          >
            <Download className="mr-2 size-4" />
            Exportieren
          </Button>
        </CardFooter>
      </Card>
    </form>
  )
}
