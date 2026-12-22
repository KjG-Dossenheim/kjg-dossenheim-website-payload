import type { FieldHook, Where } from 'payload'
import type { SommerfreizeitAnmeldung } from '@/payload-types'

type ZimmerwunschEntry = NonNullable<SommerfreizeitAnmeldung['zimmerwunsch']>[number]

export const populateZimmerwunschChildRelation: FieldHook<
  SommerfreizeitAnmeldung,
  ZimmerwunschEntry[] | null | undefined
> = async ({
  value,
  req,
  context,
  data,
}) => {
    // Skip if no zimmerwunsch array or if context flag is set
    if (!value || context?.skipZimmerwunschSync) {
      return value
    }

    // Process each room preference item to populate childRelation
    const updatedZimmerwunsch = await Promise.all(
      value.map(async (item): Promise<ZimmerwunschEntry> => {
        if (!item.firstName) {
          return item
        }
        try {
          // Build query where clause based on available name parts
          let where: Where
          if (item.lastName) {
            where = {
              AND: [{ firstName: { equals: item.firstName } }, { lastName: { equals: item.lastName } }],
            }
          } else {
            where = {
              firstName: { equals: item.firstName },
            }
          }

          // Only match registrations belonging to the same account to avoid cross-account leaks.
          const rawAccount = data?.account
          const accountId =
            typeof rawAccount === 'string'
              ? rawAccount
              : rawAccount && typeof rawAccount === 'object'
                ? rawAccount.id
                : undefined
          const account = accountId || req.user?.id
          const scopedWhere: Where = account
            ? { and: [where, { account: { equals: account } }] }
            : where

          const { docs: children } = await req.payload.find({
            collection: 'sommerfreizeitAnmeldung',
            where: scopedWhere,
            limit: 1,
            depth: 0,
            overrideAccess: false,
            user: req.user,
          })
          // Set childRelation to matched child ID, or null if not found
          const childId = children && children.length > 0 ? children[0].id : null
          if (childId) {
            req.payload.logger.info({
              msg: `Zimmerwunsch childRelation populated for name "${item?.firstName} ${item?.lastName ?? ''}" -> ${childId}.`,
            })
          }
          return {
            ...item,
            childRelation: childId,
          }
        } catch (err) {
          // Log warning but don't fail the entire operation
          req.payload.logger.warn({
            msg: `Failed to populate childRelation for room preference name "${item?.firstName} ${item?.lastName ?? ''}". Error: ${err instanceof Error ? err.message : String(err)}`,
            err,
          })
          // Return item unchanged if error occurs
          return item
        }
      }),
    )

    return updatedZimmerwunsch
  }
