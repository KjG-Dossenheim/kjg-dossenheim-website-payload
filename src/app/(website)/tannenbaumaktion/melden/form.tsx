'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Toaster } from '@/components/ui/sonner'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { CapWidget } from '@/components/common/cap-widget'
import LocationPicker from './LocationPicker'
import { submitTannenbaumMeldung } from './actions'
import { formSchema, type FormValues } from './schema'

export default function MeldenForm() {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      standort: null,
      message: '',
      captchaToken: '',
    },
  })

  async function onSubmit(values: FormValues) {
    try {
      const result = await submitTannenbaumMeldung(values)

      if (result.success) {
        form.reset()
        toast.success('Vielen Dank! Deine Meldung wurde übermittelt.', {
          toasterId: 'tannenbaum-melden-form',
        })
      } else if (result.error === 'invalid-captcha') {
        toast.error('Bitte bestätige die Captcha-Prüfung erneut.', {
          toasterId: 'tannenbaum-melden-form',
        })
        form.setValue('captchaToken', '', { shouldValidate: true })
      } else {
        toast.error(result.message || 'Fehler beim Übermitteln der Meldung.', {
          toasterId: 'tannenbaum-melden-form',
        })
      }
    } catch {
      toast.error('Netzwerkfehler.', { toasterId: 'tannenbaum-melden-form' })
    }
  }

  return (
    <section className="mx-auto max-w-2xl">
      <Toaster richColors id="tannenbaum-melden-form" />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <Card>
            <CardHeader>
              <CardTitle>Baum nicht abgeholt melden</CardTitle>
              <CardDescription>
                Teile uns mit, wo dein Baum steht, damit wir ihn abholen können.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-Mail</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} placeholder="deine.email@beispiel.de" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="standort"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Standort des Baums</FormLabel>
                    <FormControl>
                      <LocationPicker value={field.value} onChange={field.onChange} />
                    </FormControl>
                    <FormDescription>
                      Klicke auf die Karte oder ziehe den Marker, um den Standort des Baums zu
                      markieren.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nachricht (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Weitere Informationen zum Baum oder zum Standort..."
                        rows={4}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-3">
              <FormItem>
                {/* register a hidden field to ensure the captcha token is included in the submitted values */}
                <Input type="hidden" {...form.register('captchaToken')} />

                <CapWidget
                  endpoint={
                    process.env.NEXT_PUBLIC_CAPTCHA_URL || 'https://captcha.gurl.eu.org/api/'
                  }
                  onSolve={(token) => {
                    form.setValue('captchaToken', token, {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                    console.log(`Challenge succeeded, token : ${token}`)
                  }}
                  onError={() => {
                    form.setValue('captchaToken', '', { shouldValidate: true })
                    console.log(`Challenge failed`)
                  }}
                  locale={{
                    initial: 'Ich bin (k)ein Tannenbaum',
                    verifying: 'Überprüfung...',
                    solved: 'Verifiziert',
                    error: 'Überprüfung fehlgeschlagen',
                    wasmDisabled: 'WebAssembly ist deaktiviert',
                    verifyingAria: 'Überprüfung, ob Sie ein Tannenbaum sind',
                    solvedAria: 'Überprüfung erfolgreich',
                    errorAria: 'Überprüfung fehlgeschlagen, bitte versuchen Sie es erneut',
                  }}
                />
              </FormItem>
              <Button
                type="submit"
                disabled={form.formState.isSubmitting || !form.watch('captchaToken')}
              >
                Meldung absenden
              </Button>
            </CardFooter>
          </Card>
        </form>
      </Form>
    </section>
  )
}
