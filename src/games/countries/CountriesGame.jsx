import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import WorldMap from './WorldMap'
import { CONTINENTS, answerIndex, countries, normalizeAnswer } from './countryData'

const DURATION_OPTIONS = [
  { label: '10 min', seconds: 10 * 60 },
  { label: '15 min', seconds: 15 * 60 },
  { label: '20 min', seconds: 20 * 60 },
  { label: 'No limit', seconds: null },
]
const BEST_KEY = 'games.countries.best'
const TOTAL = countries.length
const HOLD_MS = 700

const formatTime = (seconds) => {
  const s = Math.max(0, Math.round(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const readBest = () => {
  try {
    return JSON.parse(window.localStorage.getItem(BEST_KEY)) ?? {}
  } catch {
    return {}
  }
}

function CountriesGame({ onNavigate }) {
  const [topology, setTopology] = useState(null)
  const [loadError, setLoadError] = useState(false)
  const [status, setStatus] = useState('idle') // idle | playing | finished
  const [durationIndex, setDurationIndex] = useState(1)
  const [found, setFound] = useState(() => [])
  const [input, setInput] = useState('')
  const [flashId, setFlashId] = useState(null)
  const [notice, setNotice] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const [best, setBest] = useState(readBest)
  const startRef = useRef(0)
  const inputRef = useRef(null)
  const foundRef = useRef(found)
  foundRef.current = found
  // A match held back because it is also the start of a longer answer
  // (Niger -> Nigeria, Dominica -> Dominican Republic): { value, id, timer }.
  const pendingRef = useRef(null)

  const limit = DURATION_OPTIONS[durationIndex].seconds
  const foundSet = useMemo(() => new Set(found), [found])

  // The map data is large, so it is loaded only when this page opens.
  useEffect(() => {
    let cancelled = false
    import('world-atlas/countries-50m.json')
      .then((module) => !cancelled && setTopology(module.default))
      .catch(() => !cancelled && setLoadError(true))
    return () => {
      cancelled = true
    }
  }, [])

  const finish = useCallback(
    (finalFound, finalElapsed) => {
      setStatus('finished')
      setInput('')
      const score = finalFound.length
      setBest((current) => {
        const key = limit ? `limit-${limit}` : 'unlimited'
        const previous = current[key]
        const better =
          !previous || score > previous.score || (score === previous.score && finalElapsed < previous.seconds)
        if (!better) return current
        const next = { ...current, [key]: { score, seconds: Math.round(finalElapsed) } }
        try {
          window.localStorage.setItem(BEST_KEY, JSON.stringify(next))
        } catch {
          // Storage can be unavailable (private mode); the best score just isn't kept.
        }
        return next
      })
    },
    [limit]
  )

  // Timer. Uses wall-clock time so a throttled background tab stays accurate.
  useEffect(() => {
    if (status !== 'playing') return undefined
    const tick = () => {
      const seconds = (Date.now() - startRef.current) / 1000
      setElapsed(seconds)
      if (limit && seconds >= limit) finish(foundRef.current, limit)
    }
    const id = window.setInterval(tick, 250)
    return () => window.clearInterval(id)
  }, [status, limit, finish])

  useEffect(() => {
    if (status === 'playing' && found.length === TOTAL) {
      finish(found, (Date.now() - startRef.current) / 1000)
    }
  }, [status, found, finish])

  // Drop any held match when the game ends or the page closes.
  useEffect(() => {
    if (status === 'finished') clearPending()
    return () => window.clearTimeout(pendingRef.current?.timer)
  }, [status])

  useEffect(() => {
    if (!flashId) return undefined
    const id = window.setTimeout(() => setFlashId(null), 900)
    return () => window.clearTimeout(id)
  }, [flashId])

  const clearPending = () => {
    window.clearTimeout(pendingRef.current?.timer)
    pendingRef.current = null
  }

  const credit = (id) => {
    setFound((current) => (current.includes(id) ? current : [...current, id]))
    setFlashId(id)
  }

  const start = () => {
    clearPending()
    setFound([])
    setInput('')
    setNotice('')
    setElapsed(0)
    startRef.current = Date.now()
    setStatus('playing')
    window.requestAnimationFrame(() => inputRef.current?.focus())
  }

  // True if `normalized` is the start of a longer answer for some other country
  // (only countries not yet named, unless includeFound).
  const leadsToOther = (normalized, exceptId, includeFound = false) => {
    for (const [answer, id] of answerIndex) {
      if (
        id !== exceptId &&
        answer.length > normalized.length &&
        answer.startsWith(normalized) &&
        (includeFound || !foundSet.has(id))
      ) {
        return true
      }
    }
    return false
  }

  // Settle a held match: credit it (if it was a new country) and empty the box.
  const settlePending = () => {
    const pending = pendingRef.current
    if (!pending) return
    clearPending()
    if (pending.id) credit(pending.id)
    setInput('')
  }

  const handleInput = (event) => {
    let value = event.target.value
    if (status === 'idle') {
      startRef.current = Date.now()
      setElapsed(0)
      setStatus('playing')
    }

    // A held match is credited once the typing stops heading toward a longer name.
    const pending = pendingRef.current
    if (pending) {
      const norm = normalizeAnswer(value)
      const continuing = value.startsWith(pending.value) && (answerIndex.has(norm) || leadsToOther(norm, null, true))
      clearPending()
      if (!continuing) {
        if (pending.id) credit(pending.id)
        if (value.startsWith(pending.value)) value = value.slice(pending.value.length).trimStart()
      }
    }

    const normalized = normalizeAnswer(value)
    const id = answerIndex.get(normalized)
    if (!id) {
      setInput(value)
      if (notice) setNotice('')
      return
    }

    const alreadyFound = foundSet.has(id)
    setNotice(alreadyFound ? `Already named ${id}` : '')

    // "Niger" might be the start of "Nigeria": hold it instead of crediting, and
    // settle it on a pause, on Enter, or when the next keystroke goes elsewhere.
    if (leadsToOther(normalized, id, alreadyFound)) {
      const timer = window.setTimeout(settlePending, HOLD_MS)
      pendingRef.current = { value, id: alreadyFound ? null : id, timer }
      setInput(value)
      return
    }

    setInput('')
    if (!alreadyFound) credit(id)
  }


  const stateById = useMemo(() => {
    const map = new Map()
    countries.forEach((country) => {
      if (foundSet.has(country.id)) map.set(country.id, 'found')
      else map.set(country.id, status === 'finished' ? 'missed' : 'unknown')
    })
    return map
  }, [foundSet, status])

  const byContinent = useMemo(
    () =>
      CONTINENTS.map((continent) => {
        const members = countries.filter((country) => country.continent === continent)
        return {
          continent,
          members,
          foundCount: members.filter((country) => foundSet.has(country.id)).length,
        }
      }),
    [foundSet]
  )

  const bestKey = limit ? `limit-${limit}` : 'unlimited'
  const bestForMode = best[bestKey]
  const timeLabel = limit ? formatTime(limit - elapsed) : formatTime(elapsed)
  const lowTime = limit && status === 'playing' && limit - elapsed <= 60

  return (
    <section className="game-page">
      <div className="container game-container">
        <a href="/games" className="game-back" onClick={(event) => onNavigate(event, '/games')}>
          ← All games
        </a>
        <header className="game-header">
          <div>
            <h1 className="game-title">Name Every Country</h1>
            <p className="game-subtitle">
              Type countries in any order. Each one fills in on the map as soon as it matches, with no need to press Enter.
            </p>
          </div>
          <div className="game-stats">
            <div className="game-stat">
              <span className="game-stat-value">
                {found.length}
                <span className="game-stat-total">/{TOTAL}</span>
              </span>
              <span className="game-stat-label">Named</span>
            </div>
            <div className={`game-stat${lowTime ? ' is-warning' : ''}`}>
              <span className="game-stat-value">{timeLabel}</span>
              <span className="game-stat-label">{limit ? 'Left' : 'Elapsed'}</span>
            </div>
          </div>
        </header>

        <div className="game-controls">
          <input
            ref={inputRef}
            className="game-input"
            type="text"
            value={input}
            onChange={handleInput}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                settlePending()
                setInput('')
              } else if (event.key === 'Escape') {
                clearPending()
                setInput('')
                setNotice('')
              }
            }}
            placeholder={status === 'finished' ? 'Game over' : 'Type a country…'}
            disabled={status === 'finished' || !topology}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Country name"
          />
          {status === 'playing' ? (
            <button type="button" className="game-btn game-btn-secondary" onClick={() => finish(found, elapsed)}>
              Give up
            </button>
          ) : (
            <button type="button" className="game-btn" onClick={start} disabled={!topology}>
              {status === 'finished' ? 'Play again' : 'Start'}
            </button>
          )}
          <label className="game-select-label">
            <span>Time</span>
            <select
              className="game-select"
              value={durationIndex}
              onChange={(event) => setDurationIndex(Number(event.target.value))}
              disabled={status === 'playing'}
            >
              {DURATION_OPTIONS.map((option, index) => (
                <option key={option.label} value={index}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="game-notice" aria-live="polite">
          {notice ||
            (bestForMode
              ? `Best (${DURATION_OPTIONS[durationIndex].label}): ${bestForMode.score}/${TOTAL} in ${formatTime(bestForMode.seconds)}`
              : ' ')}
        </p>

        {status === 'finished' ? (
          <div className="game-result">
            <strong>
              {found.length === TOTAL ? 'Perfect run!' : `You named ${found.length} of ${TOTAL}`}
            </strong>{' '}
            ({Math.round((found.length / TOTAL) * 100)}%) in {formatTime(Math.min(elapsed, limit ?? Infinity))}.
            {found.length < TOTAL ? ' Missed countries are shown in red. Hover over the map to see names.' : null}
          </div>
        ) : null}

        <div className="game-map-wrap">
          {topology ? (
            <WorldMap
              topology={topology}
              stateById={stateById}
              flashId={flashId}
              revealNames={status === 'finished'}
            />
          ) : (
            <div className="world-map world-map-loading">{loadError ? 'Could not load the map.' : 'Loading map…'}</div>
          )}
          <p className="game-map-hint">Scroll or double-click to zoom in, drag to pan. Small countries appear as dots.</p>
        </div>

        <div className="continent-grid">
          {byContinent.map(({ continent, members, foundCount }) => (
            <div key={continent} className="continent-card">
              <div className="continent-head">
                <span>{continent}</span>
                <span className="continent-count">
                  {foundCount}/{members.length}
                </span>
              </div>
              <div className="continent-bar">
                <div style={{ width: `${(foundCount / members.length) * 100}%` }} />
              </div>
              <ul className="continent-list">
                {members.map((country) => {
                  const isFound = foundSet.has(country.id)
                  if (!isFound && status !== 'finished') {
                    return <li key={country.id} className="is-hidden" aria-hidden="true" />
                  }
                  return (
                    <li key={country.id} className={isFound ? 'is-found' : 'is-missed'}>
                      {country.name}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CountriesGame
