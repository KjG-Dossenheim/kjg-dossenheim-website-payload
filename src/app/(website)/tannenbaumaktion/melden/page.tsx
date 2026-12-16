import type { Metadata } from 'next'
import MeldenForm from './form'

export function generateMetadata(): Metadata {
  return {
    title: `Baum nicht abgeholt melden | ${process.env.NEXT_PUBLIC_SITE_NAME}`,
    description: `Melde der ${process.env.NEXT_PUBLIC_SITE_NAME}, dass ein Baum bei der Tannenbaumaktion nicht abgeholt wurde.`,
  }
}

export default function MeldenPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="mb-4 text-4xl font-bold">Baum nicht abgeholt?</h1>
        <p className="text-muted-foreground mx-auto max-w-2xl text-lg">
          Falls dein Baum bei der Tannenbaumaktion nicht abgeholt wurde, markiere seinen Standort
          auf der Karte und melde uns das. Wir kümmern uns schnellstmöglich darum.
        </p>
      </div>
      <MeldenForm />
    </div>
  )
}
