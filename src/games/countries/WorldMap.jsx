import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import { countries, featureToCountry } from './countryData'

const WIDTH = 960
const HEIGHT = 500
const MIN_ZOOM = 1
const MAX_ZOOM = 16
// Countries whose whole projected area is below this (in px² at zoom 1) get a
// circle marker so they can be seen and clicked at all.
const MARKER_AREA = 6
// Marker positions for island nations whose geometric centre falls in open sea
// or straddles the antimeridian. [lon, lat]
const markerOverrides = {
  Kiribati: [173.0, 1.4],
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

function buildMap(topology) {
  const collection = feature(topology, topology.objects.countries)
  const shapes = collection.features.filter((f) => f.properties.name !== 'Antarctica')
  const projection = geoNaturalEarth1().fitExtent(
    [
      [4, 4],
      [WIDTH - 4, HEIGHT - 4],
    ],
    { type: 'FeatureCollection', features: shapes }
  )
  const path = geoPath(projection)

  const areaByCountry = new Map()
  const largestByCountry = new Map()
  const paths = shapes.map((shape, index) => {
    const name = shape.properties.name
    const countryId = featureToCountry.get(name) ?? null
    const area = path.area(shape)
    if (countryId) {
      areaByCountry.set(countryId, (areaByCountry.get(countryId) ?? 0) + area)
      const largest = largestByCountry.get(countryId)
      if (!largest || area > largest.area) largestByCountry.set(countryId, { area, shape })
    }
    return { key: `${name}-${index}`, name, countryId, d: path(shape) }
  })

  const markers = countries
    .filter((country) => country.point || (areaByCountry.get(country.id) ?? 0) < MARKER_AREA)
    .map((country) => {
      const lonLat = markerOverrides[country.id] ?? country.point
      const [x, y] = lonLat ? projection(lonLat) : path.centroid(largestByCountry.get(country.id).shape)
      return { countryId: country.id, x, y }
    })

  return { paths, markers }
}

function WorldMap({ topology, stateById, flashId, revealNames }) {
  const { paths, markers } = useMemo(() => buildMap(topology), [topology])
  const svgRef = useRef(null)
  const dragRef = useRef(null)
  const [view, setView] = useState({ k: 1, x: 0, y: 0 })

  const clampView = useCallback(({ k, x, y }) => {
    const kk = clamp(k, MIN_ZOOM, MAX_ZOOM)
    return {
      k: kk,
      x: clamp(x, WIDTH - WIDTH * kk, 0),
      y: clamp(y, HEIGHT - HEIGHT * kk, 0),
    }
  }, [])

  // Zoom keeping the SVG point (px, py) fixed under the cursor.
  const zoomAt = useCallback(
    (factor, px, py) => {
      setView((current) => {
        const k = clamp(current.k * factor, MIN_ZOOM, MAX_ZOOM)
        const ratio = k / current.k
        return clampView({ k, x: px - (px - current.x) * ratio, y: py - (py - current.y) * ratio })
      })
    },
    [clampView]
  )

  const toSvgPoint = (clientX, clientY) => {
    const rect = svgRef.current.getBoundingClientRect()
    return [((clientX - rect.left) / rect.width) * WIDTH, ((clientY - rect.top) / rect.height) * HEIGHT]
  }

  // Wheel needs a non-passive listener so the page doesn't scroll while zooming.
  useEffect(() => {
    const svg = svgRef.current
    const onWheel = (event) => {
      event.preventDefault()
      const [px, py] = toSvgPoint(event.clientX, event.clientY)
      zoomAt(Math.exp(-event.deltaY * 0.0025), px, py)
    }
    svg.addEventListener('wheel', onWheel, { passive: false })
    return () => svg.removeEventListener('wheel', onWheel)
  }, [zoomAt])

  const onPointerDown = (event) => {
    if (event.button !== 0) return
    svgRef.current.setPointerCapture(event.pointerId)
    dragRef.current = { start: toSvgPoint(event.clientX, event.clientY), view }
  }

  const onPointerMove = (event) => {
    const drag = dragRef.current
    if (!drag) return
    const [px, py] = toSvgPoint(event.clientX, event.clientY)
    setView(clampView({ k: drag.view.k, x: drag.view.x + px - drag.start[0], y: drag.view.y + py - drag.start[1] }))
  }

  const endDrag = () => {
    dragRef.current = null
  }

  const markerRadius = Math.max(1.2, 3.2 / Math.sqrt(view.k))

  const titleFor = (countryId) => {
    const state = countryId ? stateById.get(countryId) : null
    if (state === 'found' || (revealNames && countryId)) return countryId
    return null
  }

  return (
    <div className="world-map">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="World map"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={(event) => {
          const [px, py] = toSvgPoint(event.clientX, event.clientY)
          zoomAt(2, px, py)
        }}
      >
        <rect className="world-map-ocean" width={WIDTH} height={HEIGHT} />
        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          {paths.map(({ key, name, countryId, d }) => {
            const state = countryId ? stateById.get(countryId) ?? 'unknown' : 'territory'
            const title = titleFor(countryId)
            return (
              <path
                key={key}
                d={d}
                className={`map-shape is-${state}${flashId && flashId === countryId ? ' is-flash' : ''}`}
                data-name={name}
              >
                {title ? <title>{title}</title> : null}
              </path>
            )
          })}
          {markers.map(({ countryId, x, y }) => {
            const state = stateById.get(countryId) ?? 'unknown'
            const title = titleFor(countryId)
            return (
              <circle
                key={countryId}
                cx={x}
                cy={y}
                r={markerRadius}
                className={`map-marker is-${state}${flashId === countryId ? ' is-flash' : ''}`}
              >
                {title ? <title>{title}</title> : null}
              </circle>
            )
          })}
        </g>
      </svg>
      <div className="world-map-controls">
        <button type="button" aria-label="Zoom in" onClick={() => zoomAt(1.6, WIDTH / 2, HEIGHT / 2)}>
          +
        </button>
        <button type="button" aria-label="Zoom out" onClick={() => zoomAt(1 / 1.6, WIDTH / 2, HEIGHT / 2)}>
          −
        </button>
        <button type="button" aria-label="Reset zoom" onClick={() => setView({ k: 1, x: 0, y: 0 })}>
          ⟲
        </button>
      </div>
    </div>
  )
}

export default memo(WorldMap)
