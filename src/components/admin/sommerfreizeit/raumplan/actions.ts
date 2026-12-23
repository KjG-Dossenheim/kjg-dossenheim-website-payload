'use server'

import { getAdminContext } from '@/utilities/core/adminAuth'
import { computeChildRoomAssignments, computeTeamerRoomAssignments } from '@/utilities/domain/roomAssignment'
import type { Payload } from 'payload'
import type {
  SommerfreizeitAnmeldung,
  SommerfreizeitEvent,
  SommerfreizeitRoom,
  Team,
} from '@/payload-types'
import type {
  ChildAutoAssignPreview,
  CreateFloorResult,
  CreateRoomResult,
  CrudResult,
  FloorFormData,
  FloorInfo,
  RegistrationDetails,
  RegistrationDetailsResult,
  RoomFormData,
  RoomPlanData,
  RoomWithOccupants,
  TeamerAutoAssignPreview,
  TeamerOccupant,
  UnassignedChild,
} from './types'

type RelationId = string | { id?: string | null } | null | undefined

const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000

type ZimmerwunschEntry = NonNullable<SommerfreizeitAnmeldung['zimmerwunsch']>[number]

type RegistrationSummary = Pick<
  SommerfreizeitAnmeldung,
  'id' | 'firstName' | 'lastName' | 'dateOfBirth' | 'age' | 'gender' | 'zimmerwunsch'
>

function readGenderComposition(value: unknown): { male: number; female: number } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { male: 0, female: 0 }
  }
  const record = value as Record<string, unknown>
  return {
    male: typeof record.male === 'number' ? record.male : 0,
    female: typeof record.female === 'number' ? record.female : 0,
  }
}

async function requireAdminPayload() {
  const ctx = await getAdminContext()
  if (!ctx) throw new Error('Nicht autorisiert.')
  return ctx.payload
}

function toErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err)
}

async function runCrudAction<T extends CrudResult>(
  label: string,
  fn: (payload: Payload) => Promise<T>,
): Promise<T> {
  const payload = await requireAdminPayload()

  try {
    return await fn(payload)
  } catch (err) {
    const message = toErrorMessage(err)
    payload.logger.error({ msg: `Failed to ${label}: ${message}`, err })
    return { success: false, error: message } as T
  }
}

async function runAdminQuery<T>(
  label: string,
  fn: (payload: Payload) => Promise<T>,
  fallback: T,
): Promise<T> {
  const payload = await requireAdminPayload()

  try {
    return await fn(payload)
  } catch (err) {
    payload.logger.error({ msg: `Failed to ${label}: ${toErrorMessage(err)}`, err })
    return fallback
  }
}

function resolveId(value: RelationId): string | null {
  if (!value) return null
  if (typeof value === 'string') return value
  return value.id ?? null
}

function normalizeOptionalGender(value: unknown): 'male' | 'female' | null {
  return value === 'male' || value === 'female' ? value : null
}

function normalizeTeamerGender(value: unknown): 'male' | 'female' {
  return value === 'female' ? 'female' : 'male'
}

function normalizeChildGender(value: unknown): 'male' | 'female' | 'diverse' {
  return value === 'male' || value === 'female' ? value : 'diverse'
}

function normalizeRegistrationGender(value: unknown): 'male' | 'female' | 'diverse' | null {
  return value === 'male' || value === 'female' || value === 'diverse' ? value : null
}

/**
 * Resolve a registration's age. Prefers the auto-computed `age` field
 * (see calculateAgeBeforeChange hook); falls back to computing it from
 * `dateOfBirth` for legacy documents where `age` is not yet stored.
 */
function resolveAge(
  reg: { age?: number | null; dateOfBirth?: string | null } | null | undefined,
): number | null {
  if (typeof reg?.age === 'number') return reg.age
  if (reg?.dateOfBirth) {
    const birthDate = new Date(reg.dateOfBirth)
    if (!Number.isNaN(birthDate.getTime())) {
      return Math.floor((Date.now() - birthDate.getTime()) / MS_PER_YEAR)
    }
  }
  return null
}

function resolveWishNames(
  zimmerwunsch: ZimmerwunschEntry[] | null | undefined,
  allRegistrations: Map<string, string>,
): string[] {
  return (zimmerwunsch ?? []).map((w) => {
    const targetId = resolveId(w.childRelation)
    const fallbackName = `${w.firstName ?? ''} ${w.lastName ?? ''}`.trim()
    return (targetId && allRegistrations.get(targetId)) || fallbackName
  })
}

function resolveWishTargets(zimmerwunsch: ZimmerwunschEntry[] | null | undefined): string[] {
  return (zimmerwunsch ?? [])
    .map((w) => resolveId(w.childRelation))
    .filter((id): id is string => Boolean(id))
}

function getOccupantIds(
  room: { occupants?: (string | SommerfreizeitAnmeldung)[] | null } | null | undefined,
): string[] {
  return (room?.occupants ?? [])
    .map((o) => resolveId(o))
    .filter((id): id is string => Boolean(id))
}

function getTeamerOccupantIds(
  room: { teamerOccupants?: (string | Team)[] | null } | null | undefined,
): string[] {
  return (room?.teamerOccupants ?? [])
    .map((o) => resolveId(o))
    .filter((id): id is string => Boolean(id))
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index])
}

function updateRoomOccupants(payload: Payload, roomId: string, occupantIds: string[]) {
  return payload.update({
    collection: 'sommerfreizeitRooms',
    id: roomId,
    data: { occupants: occupantIds, _status: 'published' },
    overrideAccess: true,
    overrideLock: true,
  })
}

async function loadEventTeamers(
  payload: Payload,
  rawTeam: SommerfreizeitEvent['team'] | null | undefined,
) {
  const teamIds = (rawTeam ?? [])
    .map((t) => resolveId(t))
    .filter((id): id is string => Boolean(id))

  const allTeamers = new Map<string, TeamerOccupant>()

  if (teamIds.length > 0) {
    const teamResult = await payload.find({
      collection: 'team',
      where: { id: { in: teamIds } },
      limit: 0,
      overrideAccess: true,
      select: { firstName: true, lastName: true, gender: true },
    })

    for (const t of teamResult.docs) {
      allTeamers.set(t.id, {
        id: t.id,
        firstName: t.firstName ?? '',
        lastName: t.lastName ?? '',
        gender: normalizeTeamerGender(t.gender),
      })
    }
  }

  return { teamIds, allTeamers }
}

function mapRoom(room: SommerfreizeitRoom, allRegistrations: Map<string, string>): RoomWithOccupants {
  const floor = room.floor && typeof room.floor === 'object' ? room.floor : null
  const genderComposition = readGenderComposition(room.genderComposition)

  const occupants = (room.occupants ?? []).map((o) => {
    const reg = typeof o === 'object' ? o : null
    return {
      id: resolveId(o) ?? '',
      firstName: reg?.firstName ?? '',
      lastName: reg?.lastName ?? '',
      age: resolveAge(reg),
      childGender: normalizeChildGender(reg?.gender),
      wishNames: resolveWishNames(reg?.zimmerwunsch, allRegistrations),
      wishTargets: resolveWishTargets(reg?.zimmerwunsch),
    }
  })

  const teamerOccupants: TeamerOccupant[] = (room.teamerOccupants ?? []).map((o) => {
    const t = typeof o === 'object' ? o : null
    return {
      id: resolveId(o) ?? '',
      firstName: t?.firstName ?? '',
      lastName: t?.lastName ?? '',
      gender: normalizeTeamerGender(t?.gender),
    }
  })

  return {
    id: room.id,
    name: room.name,
    beschreibung: room.beschreibung,
    gender: normalizeOptionalGender(room.gender),
    capacity: room.capacity,
    teamerRoom: !!room.teamerRoom,
    floorId: resolveId(room.floor),
    floorName: floor?.name ?? null,
    floorGender: normalizeOptionalGender(floor?.gender),
    occupants,
    teamerOccupants,
    genderConflict: genderComposition.male > 0 && genderComposition.female > 0,
  }
}

function mapUnassignedChild(
  reg: RegistrationSummary,
  allRegistrations: Map<string, string>,
): UnassignedChild {
  return {
    id: reg.id,
    firstName: reg.firstName,
    lastName: reg.lastName,
    age: resolveAge(reg),
    childGender: normalizeChildGender(reg.gender),
    wishNames: resolveWishNames(reg.zimmerwunsch, allRegistrations),
  }
}

function validateRoomTypes(
  assignments: Record<string, string[]>,
  teamerAssignments: Record<string, string[]> | undefined,
  roomMap: Map<string, SommerfreizeitRoom>,
): string | null {
  for (const [roomId, regIds] of Object.entries(assignments)) {
    const room = roomMap.get(roomId)
    if (room?.teamerRoom && regIds.length > 0) {
      return `Zimmer "${room?.name ?? roomId}" ist ein Teamer-Zimmer. Kinder können hier nicht untergebracht werden.`
    }
  }

  for (const [roomId, teamerIds] of Object.entries(teamerAssignments ?? {})) {
    if (teamerIds.length === 0) continue
    const room = roomMap.get(roomId)
    if (room && !room.teamerRoom) {
      return `Zimmer "${room?.name ?? roomId}" ist kein Teamer-Zimmer. Teamer können hier nicht untergebracht werden.`
    }
  }

  return null
}

function validateGenderMixing(
  payload: Payload,
  assignments: Record<string, string[]>,
  regMap: Map<string, 'male' | 'female' | 'diverse'>,
  roomMap: Map<string, SommerfreizeitRoom>,
): string | null {
  for (const [roomId, regIds] of Object.entries(assignments)) {
    const occupantGenders = regIds
      .map((rid) => regMap.get(rid))
      .filter((g): g is 'male' | 'female' | 'diverse' => g !== undefined)

    const binaryGenders = occupantGenders.filter((g) => g !== 'diverse')
    const hasMale = binaryGenders.includes('male')
    const hasFemale = binaryGenders.includes('female')

    if (!hasMale || !hasFemale) continue

    const existingRoom = roomMap.get(roomId)
    const comp = readGenderComposition(existingRoom?.genderComposition)
    const wasMixed = comp.male > 0 && comp.female > 0

    if (!wasMixed) {
      const roomName = existingRoom?.name ?? roomId
      return `Zimmer "${roomName}" enthält sowohl Jungen als auch Mädchen. Gemischte Belegung ist nicht erlaubt.`
    }

    payload.logger.warn(
      `Room ${roomId} already has mixed-gender occupants — save allowed but should be fixed manually.`,
    )
  }

  return null
}

function resolveRoomWishNames(zimmerwunsch: ZimmerwunschEntry[] | null | undefined): string[] {
  return (zimmerwunsch ?? [])
    .map((w) => {
      if (w.childRelation && typeof w.childRelation === 'object' && w.childRelation.firstName) {
        return `${w.childRelation.firstName} ${w.childRelation.lastName ?? ''}`.trim()
      }
      return `${w.firstName ?? ''} ${w.lastName ?? ''}`.trim()
    })
    .filter(Boolean)
}

export async function fetchRoomPlanData(eventId: string): Promise<RoomPlanData> {
  const payload = await requireAdminPayload()

  const [roomsResult, registrationsResult, eventResult] = await Promise.all([
    payload.find({
      collection: 'sommerfreizeitRooms',
      where: { freizeit: { equals: eventId } },
      depth: 2, // populate occupants, teamerOccupants and floor
      limit: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'sommerfreizeitAnmeldung',
      where: {
        and: [
          { event: { equals: eventId } },
          { _status: { equals: 'published' } },
        ],
      },
      depth: 1,
      limit: 0,
      overrideAccess: true,
      select: {
        firstName: true,
        lastName: true,
        age: true,
        dateOfBirth: true,
        gender: true,
        zimmerwunsch: true,
      },
    }),
    payload.findByID({
      collection: 'sommerfreizeitEvents',
      id: eventId,
      overrideAccess: true,
      select: { name: true, team: true },
    }),
  ])

  const allRegistrations = new Map<string, string>()
  for (const r of registrationsResult.docs) {
    allRegistrations.set(r.id, `${r.firstName} ${r.lastName}`)
  }

  const { teamIds, allTeamers } = await loadEventTeamers(payload, eventResult.team)

  const assignedIds = new Set<string>()
  const assignedTeamerIds = new Set<string>()
  for (const room of roomsResult.docs) {
    for (const occupant of room.occupants ?? []) {
      const id = resolveId(occupant)
      if (id) assignedIds.add(id)
    }
    for (const occupant of room.teamerOccupants ?? []) {
      const id = resolveId(occupant)
      if (id) assignedTeamerIds.add(id)
    }
  }

  const rooms = roomsResult.docs.map((room) => mapRoom(room, allRegistrations))

  const unassigned = registrationsResult.docs
    .filter((r) => !assignedIds.has(r.id))
    .map((r) => mapUnassignedChild(r, allRegistrations))

  const unassignedTeamers = teamIds
    .filter((id) => !assignedTeamerIds.has(id))
    .map((id) => allTeamers.get(id))
    .filter((t): t is TeamerOccupant => Boolean(t))

  return {
    eventId,
    eventName: eventResult.name ?? eventId,
    rooms,
    unassigned,
    unassignedTeamers,
    allRegistrations,
    allTeamers,
  }
}

export async function fetchRegistrationDetails(
  registrationId: string,
): Promise<RegistrationDetailsResult> {
  return runCrudAction('fetch registration details', async (payload) => {
    const reg = await payload.findByID({
      collection: 'sommerfreizeitAnmeldung',
      id: registrationId,
      depth: 1, // populate account, child, room and zimmerwunsch.childRelation
      overrideAccess: true,
    })

    if (!reg) {
      return { success: false, error: 'Anmeldung nicht gefunden.' }
    }

    const account = reg.account && typeof reg.account === 'object' ? reg.account : null
    const child = reg.child && typeof reg.child === 'object' ? reg.child : null
    const room = reg.room && typeof reg.room === 'object' ? reg.room : null

    const details: RegistrationDetails = {
      id: reg.id,
      firstName: reg.firstName ?? '',
      lastName: reg.lastName ?? '',
      dateOfBirth: reg.dateOfBirth ?? null,
      age: resolveAge({ age: child?.age, dateOfBirth: reg.dateOfBirth }),
      gender: normalizeRegistrationGender(reg.gender),
      bemerkungen: reg.bemerkungen ?? null,
      otherAllergies: reg.otherAllergies ?? null,
      medicalConditions: reg.medicalConditions ?? null,
      medikamente: reg.medikamente ?? null,
      medikamenteList: (reg.medikamenteArray ?? []).map((m) => ({
        name: m.name ?? '',
        dosierung: m.dosierung ?? '',
      })),
      arzt: reg.arzt ?? null,
      arztTelefon: reg.arztTelefon ?? null,
      foodAllergies: reg.foodAllergies ?? null,
      foodPreferences: reg.foodPreferences ?? null,
      roomName: room?.name ?? null,
      roomWishes: resolveRoomWishNames(reg.zimmerwunsch),
      contact: account
        ? {
          firstName: account.firstName ?? '',
          lastName: account.lastName ?? '',
          email: account.email ?? '',
          phone: account.phone ?? '',
        }
        : null,
    }

    return { success: true, details }
  })
}

export async function runChildAutoAssign(eventId: string): Promise<ChildAutoAssignPreview> {
  const payload = await requireAdminPayload()
  const result = await computeChildRoomAssignments(eventId, payload)
  return {
    assignments: result.assignments,
    mutualWishScore: result.mutualWishScore,
    totalWishScore: result.totalWishScore,
    unassigned: result.unassigned,
    conflictedRoomIds: result.conflictedRoomIds,
  }
}

export async function runTeamerAutoAssign(eventId: string): Promise<TeamerAutoAssignPreview> {
  const payload = await requireAdminPayload()
  const result = await computeTeamerRoomAssignments(eventId, payload)
  return {
    teamerAssignments: result.teamerAssignments,
    unassignedTeamers: result.unassignedTeamers,
  }
}

export async function saveRoomAssignments(
  eventId: string,
  assignments: Record<string, string[]>,
  teamerAssignments?: Record<string, string[]>,
): Promise<{ success: boolean; error?: string }> {
  return runCrudAction('save room assignments', async (payload) => {
    const allRegIds = new Set<string>()
    for (const regIds of Object.values(assignments)) {
      for (const rid of regIds) allRegIds.add(rid)
    }

    const roomIds = new Set<string>([
      ...Object.keys(assignments),
      ...Object.keys(teamerAssignments ?? {}),
    ])

    const [regsResult, roomsResult] = await Promise.all([
      allRegIds.size > 0
        ? payload.find({
          collection: 'sommerfreizeitAnmeldung',
          where: { id: { in: Array.from(allRegIds) } },
          limit: 0,
          overrideAccess: true,
        })
        : Promise.resolve({ docs: [] as SommerfreizeitAnmeldung[] }),
      payload.find({
        collection: 'sommerfreizeitRooms',
        where: { id: { in: Array.from(roomIds) } },
        limit: roomIds.size,
        depth: 0,
        overrideAccess: true,
      }),
    ])

    const regMap = new Map<string, 'male' | 'female' | 'diverse'>(
      regsResult.docs.map((reg): [string, 'male' | 'female' | 'diverse'] => [
        reg.id,
        normalizeChildGender(reg.gender),
      ]),
    )
    const roomMap = new Map<string, SommerfreizeitRoom>(
      roomsResult.docs.map((room): [string, SommerfreizeitRoom] => [room.id, room]),
    )

    const roomTypeError = validateRoomTypes(assignments, teamerAssignments, roomMap)
    if (roomTypeError) {
      return { success: false, error: roomTypeError }
    }

    const genderError = validateGenderMixing(payload, assignments, regMap, roomMap)
    if (genderError) {
      return { success: false, error: genderError }
    }

    const updates: Promise<unknown>[] = []

    for (const roomId of roomIds) {
      const room = roomMap.get(roomId)
      const occupants = assignments[roomId] ?? []
      const teamerOccupants = teamerAssignments?.[roomId] ?? []

      if (
        room &&
        arraysEqual(getOccupantIds(room), occupants) &&
        arraysEqual(getTeamerOccupantIds(room), teamerOccupants)
      ) {
        continue
      }

      updates.push(
        payload.update({
          collection: 'sommerfreizeitRooms',
          id: roomId,
          data: {
            occupants,
            teamerOccupants,
            _status: 'published',
          },
          overrideAccess: true,
          overrideLock: true,
          context: { skipGenderValidation: true },
        }),
      )
    }

    await Promise.all(updates)

    return { success: true }
  })
}

export async function moveRegistration(
  registrationId: string,
  fromRoomId: string | null,
  toRoomId: string,
): Promise<{ success: boolean; error?: string }> {
  return runCrudAction('move registration', async (payload) => {
    if (fromRoomId) {
      const fromRoom = await payload.findByID({
        collection: 'sommerfreizeitRooms',
        id: fromRoomId,
        overrideAccess: true,
      })
      const updatedOccupants = getOccupantIds(fromRoom).filter((id) => id !== registrationId)
      await updateRoomOccupants(payload, fromRoomId, updatedOccupants)
    }

    const toRoom = await payload.findByID({
      collection: 'sommerfreizeitRooms',
      id: toRoomId,
      overrideAccess: true,
    })
    const currentOccupants = getOccupantIds(toRoom)
    if (!currentOccupants.includes(registrationId)) {
      currentOccupants.push(registrationId)
    }
    await updateRoomOccupants(payload, toRoomId, currentOccupants)

    return { success: true }
  })
}

// ─── Room CRUD ───────────────────────────────────────────────

export async function createRoom(
  eventId: string,
  data: RoomFormData,
): Promise<CreateRoomResult> {
  return runCrudAction('create room', async (payload) => {
    await payload.create({
      collection: 'sommerfreizeitRooms',
      data: {
        name: data.name,
        beschreibung: data.beschreibung ?? '',
        capacity: data.capacity,
        gender: data.gender ?? undefined,
        freizeit: eventId,
        teamerRoom: data.teamerRoom,
        floor: data.floorId ?? undefined,
        occupants: [],
        // Mit aktivierten Drafts muss explizit publiziert werden, sonst
        // erhalten neue Zimmer den Default `_status: 'draft'`.
        _status: 'published',
      },
      draft: false,
      overrideAccess: true,
    })

    return { success: true }
  })
}

export async function updateRoom(
  roomId: string,
  data: Partial<RoomFormData>,
): Promise<CrudResult> {
  return runCrudAction('update room', async (payload) => {
    const updateData: Record<string, unknown> = { _status: 'published' }

    if (data.name !== undefined) updateData.name = data.name
    if (data.beschreibung !== undefined) updateData.beschreibung = data.beschreibung
    if (data.capacity !== undefined) updateData.capacity = data.capacity ?? undefined
    if (data.gender !== undefined) updateData.gender = data.gender ?? undefined
    if (data.floorId !== undefined) updateData.floor = data.floorId ?? undefined
    if (data.teamerRoom !== undefined) updateData.teamerRoom = data.teamerRoom

    await payload.update({
      collection: 'sommerfreizeitRooms',
      id: roomId,
      data: updateData,
      overrideAccess: true,
      overrideLock: true,
    })

    return { success: true }
  })
}

export async function deleteRoom(roomId: string): Promise<CrudResult> {
  return runCrudAction('delete room', async (payload) => {
    await payload.delete({
      collection: 'sommerfreizeitRooms',
      id: roomId,
      overrideAccess: true,
      overrideLock: true,
    })

    return { success: true }
  })
}

// ─── Floor CRUD ──────────────────────────────────────────────

export async function fetchFloors(eventId: string): Promise<FloorInfo[]> {
  return runAdminQuery(
    'fetch floors',
    async (payload) => {
      const result = await payload.find({
        collection: 'sommerfreizeitFloors',
        where: { freizeit: { equals: eventId } },
        limit: 0,
        overrideAccess: true,
      })

      return result.docs
        .map((f) => ({
          id: f.id,
          name: f.name,
          gender: normalizeOptionalGender(f.gender),
        }))
        .sort((a, b) => a.name.localeCompare(b.name, 'de'))
    },
    [],
  )
}

export async function createFloor(
  eventId: string,
  data: FloorFormData,
): Promise<CreateFloorResult> {
  return runCrudAction('create floor', async (payload) => {
    const floor = await payload.create({
      collection: 'sommerfreizeitFloors',
      data: {
        name: data.name,
        gender: data.gender ?? undefined,
        freizeit: eventId,
      },
      overrideAccess: true,
    })

    return {
      success: true,
      floor: {
        id: floor.id,
        name: floor.name,
        gender: normalizeOptionalGender(floor.gender),
      },
    }
  })
}

export async function updateFloor(
  floorId: string,
  data: Partial<FloorFormData>,
): Promise<CrudResult> {
  return runCrudAction('update floor', async (payload) => {
    const updateData: Record<string, unknown> = {}
    if (data.name !== undefined) updateData.name = data.name
    if (data.gender !== undefined) updateData.gender = data.gender ?? undefined

    await payload.update({
      collection: 'sommerfreizeitFloors',
      id: floorId,
      data: updateData,
      overrideAccess: true,
    })

    return { success: true }
  })
}

export async function deleteFloor(floorId: string): Promise<CrudResult> {
  return runCrudAction('delete floor', async (payload) => {
    const roomsWithFloor = await payload.find({
      collection: 'sommerfreizeitRooms',
      where: { floor: { equals: floorId } },
      limit: 0,
      overrideAccess: true,
    })

    for (const room of roomsWithFloor.docs) {
      await payload.update({
        collection: 'sommerfreizeitRooms',
        id: room.id,
        data: { floor: undefined, _status: 'published' },
        overrideAccess: true,
        overrideLock: true,
      })
    }

    await payload.delete({
      collection: 'sommerfreizeitFloors',
      id: floorId,
      overrideAccess: true,
    })

    return { success: true }
  })
}
