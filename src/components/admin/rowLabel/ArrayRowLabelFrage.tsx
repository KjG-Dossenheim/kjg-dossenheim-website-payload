'use client'

import { useRowLabel } from '@payloadcms/ui'

const ArrayRowLabelFrage = () => {
  const { data } = useRowLabel<{ frage?: string }>()

  return <div>{data.frage || 'Keine Frage'}</div>
}

export default ArrayRowLabelFrage
