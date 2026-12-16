'use client'

import { useEffect, useRef } from 'react'
import type { MapMouseEvent } from 'maplibre-gl'
import { TreePine } from 'lucide-react'
import { Map, MapMarker, MarkerContent, MapControls, useMap } from '@/components/ui/map'
import type { Standort } from './schema'

interface LocationPickerProps {
  value: Standort | null
  onChange: (value: Standort) => void
}

export default function LocationPicker({ value, onChange }: LocationPickerProps) {
  return (
    <div className="relative h-100 w-full overflow-hidden rounded-md">
      <Map className="h-full" center={[8.6732428, 49.449242]} zoom={14} minZoom={12} maxZoom={18}>
        <ClickToPlace onChange={onChange} />
        {value && (
          <MapMarker
            longitude={value.lng}
            latitude={value.lat}
            draggable
            onDragEnd={({ lat, lng }) => onChange({ lat, lng })}
          >
            <MarkerContent>
              <TreePine className="text-primary size-8 cursor-grab drop-shadow-md" />
            </MarkerContent>
          </MapMarker>
        )}
        <MapControls
          showZoom
          showLocate
          onLocate={({ latitude, longitude }) => onChange({ lat: latitude, lng: longitude })}
        />
      </Map>
    </div>
  )
}

/**
 * Internal component — must be a child of {@link Map} to access map context.
 *
 * Places / moves the marker to wherever the user clicks on the map.
 */
function ClickToPlace({ onChange }: { onChange: (value: Standort) => void }) {
  const { map, isLoaded } = useMap()

  useEffect(() => {
    if (!isLoaded || !map) return

    const handleClick = (e: MapMouseEvent) => {
      onChange({ lat: e.lngLat.lat, lng: e.lngLat.lng })
    }

    map.on('click', handleClick)

    return () => {
      map.off('click', handleClick)
    }
  }, [isLoaded, map, onChange])

  return null
}
