import type { CollectionBeforeChangeHook } from 'payload'
import type { SommerfreizeitAnmeldung, SommerfreizeitRoom } from '@/payload-types'

type GenderComposition = {
  male: number
  female: number
  diverse: number
}

function readComposition(value: unknown): GenderComposition | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const record = value as Record<string, unknown>
  return {
    male: typeof record.male === 'number' ? record.male : 0,
    female: typeof record.female === 'number' ? record.female : 0,
    diverse: typeof record.diverse === 'number' ? record.diverse : 0,
  }
}

/**
 * Compute and store gender composition on the room.
 * Also validates that male+female aren't mixed (unless pre-existing).
 *
 * Uses a single registration query and denormalizes the result into
 * the `genderComposition` JSON field on the room for O(1) reads elsewhere.
 *
 * Skip by setting `context.skipGenderValidation = true` (used when the
 * caller has already validated, e.g. saveRoomAssignments action).
 */
export const validateGenderHomogeneity: CollectionBeforeChangeHook<SommerfreizeitRoom> = async ({
  data,
  originalDoc,
  req,
  context,
}) => {
  // Skip if caller already validated
  if (context?.skipGenderValidation) return data

  if (!data || data.occupants === undefined) return data

  const newOccupantIds: string[] = (data.occupants ?? [])
    .map((o) => (typeof o === 'string' ? o : o?.id))
    .filter((id): id is string => Boolean(id))

  // No occupants → clear composition
  if (newOccupantIds.length === 0) {
    data.genderComposition = { male: 0, female: 0, diverse: 0 }
    return data
  }

  // Skip the lookup when the occupant list (and stored composition) is unchanged.
  const previousComposition = readComposition(originalDoc?.genderComposition)
  if (originalDoc && previousComposition) {
    const originalIds = (originalDoc.occupants ?? [])
      .map((o) => (typeof o === 'string' ? o : o?.id))
      .filter((id): id is string => Boolean(id))

    if (
      originalIds.length === newOccupantIds.length &&
      originalIds.every((id, index) => id === newOccupantIds[index])
    ) {
      return data
    }
  }

  // Fetch genders in a single query
  const registrations = await req.payload.find({
    collection: 'sommerfreizeitAnmeldung',
    where: { id: { in: newOccupantIds } },
    limit: 0,
    overrideAccess: true,
    select: { gender: true },
  })

  const composition: GenderComposition = { male: 0, female: 0, diverse: 0 }
  for (const r of registrations.docs) {
    const g: SommerfreizeitAnmeldung['gender'] = r.gender ?? 'diverse'
    composition[g]++
  }

  // Always store the computed composition
  data.genderComposition = composition

  // Validate: no new cross-gender mixing
  if (composition.male > 0 && composition.female > 0) {
    // Check if this was pre-existing via the stored composition on the original doc
    const prevComp = previousComposition
    if (prevComp && prevComp.male > 0 && prevComp.female > 0) {
      // Already mixed before — warn but allow
      req.payload.logger.warn(
        `Room ${originalDoc?.id ?? 'unknown'} already has mixed-gender occupants — update allowed but should be fixed manually.`,
      )
      return data
    }
    // New cross-gender mixing — block
    throw new Error(
      'Gemischte Belegung nicht erlaubt: Dieses Zimmer würde sowohl Jungen als auch Mädchen enthalten. Bitte weisen Sie Kinder nur geschlechtergetrennt zu.',
    )
  }

  return data
}
