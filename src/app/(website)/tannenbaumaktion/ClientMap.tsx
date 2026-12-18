'use client'

import { useEffect } from 'react'
import {
  Map,
  MapMarker,
  MarkerContent,
  MapControls,
  MarkerTooltip,
  useMap,
} from '@/components/ui/map'
import { cn } from '@/lib/utils'

export type Verkauf = {
  id?: string | null
  name: string
  adresse?: string | null
  /** Stored as `[latitude, longitude]`. */
  location: number[]
}

interface ClientMapProps {
  vekaufsort: Verkauf[]
  /** Id of the Verkaufsstelle the map should fly to, e.g. from the accordion. */
  selectedId?: string | null
  className?: string
}

export default function ClientMap({ vekaufsort, selectedId = null, className }: ClientMapProps) {
  // `flex` + the map's `h-full` make the map adopt the wrapper's height. From
  // `md` up the wrapper is a stretched flex item inside the Card, so its height
  // is dictated by the accordion column beside it. Below `md` the Card stacks,
  // so the map falls back to a fixed height.
  return (
    <div className={cn('relative flex w-full max-md:h-100', className)}>
      <Map
        className="h-full min-h-100"
        center={[8.6732428, 49.449242]}
        zoom={13}
        scrollZoom={false}
        minZoom={13}
        maxZoom={18}
      >
        <FlyToSelected vekaufsort={vekaufsort} selectedId={selectedId} />
        <MapMarkers vekaufsort={vekaufsort} />
        <MapControls showZoom />
      </Map>
    </div>
  )
}

function flyToVerkaufsstelle(
  map: NonNullable<ReturnType<typeof useMap>['map']>,
  location: Verkauf,
) {
  // `location` is stored as `[latitude, longitude]`, MapLibre expects `[lng, lat]`.
  map.flyTo({ center: [location.location[1], location.location[0]], zoom: 15 })
}

/**
 * Internal component — must be a child of {@link Map} to access map context.
 *
 * Renders the map markers and flies to the clicked Verkaufsstelle.
 */
function MapMarkers({ vekaufsort }: { vekaufsort: Verkauf[] }) {
  const { map, isLoaded } = useMap()

  return (
    <>
      {vekaufsort.map((location) => (
        <MapMarker
          key={location.id ?? `${location.location[0]}-${location.location[1]}`}
          longitude={location.location[1]}
          latitude={location.location[0]}
          onClick={(e) => {
            e.stopPropagation()
            if (!isLoaded || !map) return
            flyToVerkaufsstelle(map, location)
          }}
        >
          <MarkerContent>
            <div className="bg-primary h-4 w-4 rounded-full border-2 border-white shadow-lg" />
          </MarkerContent>
          <MarkerTooltip>{location.name}</MarkerTooltip>
        </MapMarker>
      ))}
    </>
  )
}

/**
 * Internal component — must be a child of {@link Map} to access map context.
 *
 * Flies the map to the Verkaufsstelle selected in the accordion.
 */
function FlyToSelected({
  vekaufsort,
  selectedId,
}: {
  vekaufsort: Verkauf[]
  selectedId: string | null
}) {
  const { map, isLoaded } = useMap()

  useEffect(() => {
    if (!isLoaded || !map || !selectedId) return
    const selected = vekaufsort.find((location) => location.id === selectedId)
    if (!selected) return
    flyToVerkaufsstelle(map, selected)
  }, [isLoaded, map, selectedId, vekaufsort])

  return null
}
