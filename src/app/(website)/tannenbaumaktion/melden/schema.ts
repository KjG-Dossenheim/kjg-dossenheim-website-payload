import { z } from 'zod'

export const standortSchema = z.object({
  lat: z.number(),
  lng: z.number(),
})

export type Standort = z.infer<typeof standortSchema>

export const formSchema = z
  .object({
    email: z.email('Bitte gib eine gültige E-Mail-Adresse ein.'),
    standort: standortSchema.nullable(),
    message: z.string().optional(),
    captchaToken: z.string().min(1, 'Bitte bestätige, dass du kein Roboter bist.'),
  })
  .superRefine((data, ctx) => {
    if (!data.standort) {
      ctx.addIssue({
        code: 'custom',
        message: 'Bitte markiere den Standort des Baums auf der Karte.',
        path: ['standort'],
      })
    }
  })

export type FormValues = z.infer<typeof formSchema>

/** Form values after validation, as stored/emailed. */
export type TannenbaumMeldungData = {
  email: string
  standort: Standort
  message?: string
}
