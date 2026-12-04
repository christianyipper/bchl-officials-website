'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'

interface DateRangeFilterProps {
  dateFrom?: string
  dateTo?: string
}

function formatLabel(d: string) {
  const [y, m, day] = d.split('-').map(Number)
  return new Date(y, m - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function DateRangeFilter({ dateFrom, dateTo }: DateRangeFilterProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [from, setFrom] = useState(dateFrom || '')
  const [to, setTo] = useState(dateTo || '')
  const containerRef = useRef<HTMLDivElement>(null)

  const isActive = !!(dateFrom || dateTo)
  const isInvalid = !!(from && to && from > to)

  const toggle = () => {
    // Reset inputs to the applied range each time the popover opens
    if (!open) {
      setFrom(dateFrom || '')
      setTo(dateTo || '')
    }
    setOpen(!open)
  }

  // Close popover on outside click / Escape
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const apply = () => {
    if (isInvalid || (!from && !to)) return
    // A date range spans seasons, so filter across all games
    const params = new URLSearchParams({ season: 'all' })
    if (from) params.set('from', from)
    if (to) params.set('to', to)
    router.push(`${pathname}?${params.toString()}`)
    setOpen(false)
  }

  const clear = () => {
    setFrom('')
    setTo('')
    setOpen(false)
    if (isActive) router.push(pathname)
  }

  const label = isActive
    ? `${dateFrom ? formatLabel(dateFrom) : 'Start'} – ${dateTo ? formatLabel(dateTo) : 'Today'}`
    : null

  const inputClass =
    'w-full px-3 py-2 bg-black border-2 border-gray-500 text-white focus:outline-none hover:border-orange-600 focus:border-orange-600 transition-colors duration-300 text-sm [color-scheme:dark]'

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label="Filter by date range"
        aria-expanded={open}
        title="Filter by date range"
        className={`flex items-center gap-2 px-3 py-2 border-2 font-medium text-sm transition-colors duration-300 h-full ${
          isActive
            ? 'bg-orange-600 border-orange-600 text-white'
            : 'bg-bchl-navy border-gray-500 text-white hover:border-orange-600'
        }`}
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <rect x="3" y="5" width="18" height="16" rx="1" />
          <path strokeLinecap="round" d="M3 10h18M8 3v4M16 3v4" />
        </svg>
        {label && <span className="hidden lg:inline whitespace-nowrap">{label}</span>}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 z-50 w-72 bg-bchl-navy border-2 border-gray-500 p-4 shadow-xl">
          <p className="text-white font-black uppercase text-sm mb-3">Filter games by date</p>

          <label className="block text-gray-400 text-xs font-bold uppercase mb-1" htmlFor="date-from">
            From
          </label>
          <input
            id="date-from"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => setFrom(e.target.value)}
            className={`${inputClass} mb-3`}
          />

          <label className="block text-gray-400 text-xs font-bold uppercase mb-1" htmlFor="date-to">
            To
          </label>
          <input
            id="date-to"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => setTo(e.target.value)}
            className={inputClass}
          />

          {isInvalid && (
            <p className="text-red-400 text-xs mt-2">&ldquo;From&rdquo; date must be before &ldquo;To&rdquo; date.</p>
          )}

          <div className="flex gap-2 mt-4">
            <button
              type="button"
              onClick={apply}
              disabled={isInvalid || (!from && !to)}
              className="flex-1 px-4 py-2 bg-orange-600 text-white font-black uppercase text-sm transition-colors duration-300 hover:bg-orange-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={clear}
              className="flex-1 px-4 py-2 bg-white text-black font-black uppercase text-sm transition-colors duration-300 hover:bg-orange-600 hover:text-white"
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
