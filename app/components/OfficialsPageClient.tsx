'use client'

import { useMemo, useState } from 'react'
import OfficialsTable from './OfficialsTable'
import SeasonTabs from './SeasonTabs'
import DateRangeFilter from './DateRangeFilter'
import { REGIONS } from '@/lib/officialRegions'

interface OfficialSummary {
  id: string
  name: string
  totalGames: number
  refereeGames: number
  linespersonGames: number
  isActive: boolean
  isOriginal57: boolean
  isAhl: boolean
  isEchl: boolean
  isPwhl: boolean
  region: string | null
}

interface OfficialsPageClientProps {
  officials: OfficialSummary[]
  seasons: string[]
  currentSeason?: string
  dateFrom?: string
  dateTo?: string
}

export default function OfficialsPageClient({ officials, seasons, currentSeason, dateFrom, dateTo }: OfficialsPageClientProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [region, setRegion] = useState('all')
  const [activeOnly, setActiveOnly] = useState(false)

  const filteredOfficials = useMemo(
    () =>
      officials.filter(o =>
        (region === 'all' || o.region === region) &&
        (!activeOnly || o.isActive)
      ),
    [officials, region, activeOnly]
  )

  return (
    <>
      {/* Season Tabs and Search Bar */}
      <div className="flex justify-between items-center mb-4">
        <SeasonTabs seasons={seasons} currentSeason={currentSeason} dropdownOnly />

        <div className="flex items-stretch gap-2">
          <div className="relative">
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              aria-label="Filter by region"
              className={`h-full pl-3 pr-9 py-2 border-2 font-medium text-sm appearance-none cursor-pointer focus:outline-none transition-colors duration-300 ${
                region !== 'all'
                  ? 'bg-orange-600 border-orange-600 text-white'
                  : 'bg-bchl-navy border-gray-500 text-white hover:border-orange-600'
              }`}
            >
              <option value="all">All Regions</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
              <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveOnly(!activeOnly)}
            aria-pressed={activeOnly}
            title="Show only officials with a game this season"
            className={`flex items-center gap-2 px-3 py-2 border-2 font-medium text-sm whitespace-nowrap transition-colors duration-300 ${
              activeOnly
                ? 'bg-orange-600 border-orange-600 text-white'
                : 'bg-bchl-navy border-gray-500 text-white hover:border-orange-600'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${activeOnly ? 'bg-white' : 'bg-orange-600'}`}></span>
            Active Only
          </button>
          <DateRangeFilter dateFrom={dateFrom} dateTo={dateTo} />
          <input
            type="text"
            placeholder="Search by name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="cursor-pointer px-4 py-2 bg-bchl-navy border-2 border-gray-500 text-white placeholder-gray-500 focus:outline-none hover:border-orange-600 focus:border-orange-600 transition-colors duration-300 font-medium text-sm w-64"
          />
        </div>
      </div>

      <OfficialsTable officials={filteredOfficials} searchQuery={searchQuery} />
    </>
  )
}
