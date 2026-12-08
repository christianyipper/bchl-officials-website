'use client'

import { useEffect, useState } from 'react'
import GamesTab from '../_components/GamesTab'
import AddOfficialTab from '../_components/AddOfficialTab'
import EditOfficialsTab from '../_components/EditOfficialsTab'
import MergeOfficialsTab from '../_components/MergeOfficialsTab'

const TABS = [
  { id: 'games', label: 'Games' },
  { id: 'add', label: 'Add Official' },
  { id: 'edit', label: 'Edit Officials' },
  { id: 'merge', label: 'Merge Officials' },
] as const

type TabId = (typeof TABS)[number]['id']

const tabFromHash = (): TabId => {
  const hash = window.location.hash.slice(1)
  return TABS.some(t => t.id === hash) ? (hash as TabId) : 'games'
}

export default function AdminGames() {
  const [tab, setTab] = useState<TabId>('games')
  // Bumped when officials are added, edited or merged, so the Games tab reloads its list
  const [officialsVersion, setOfficialsVersion] = useState(0)
  const officialsChanged = () => setOfficialsVersion(v => v + 1)

  // The tab lives in the URL hash so a reload or the browser's back button keeps it
  useEffect(() => {
    const sync = () => setTab(tabFromHash())
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  return (
    <main className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-5xl mx-auto mt-16">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">Game Editor</h1>
          <a href="/admin/logout" className="text-gray-400 hover:text-white text-sm">Logout</a>
        </div>

        <nav className="flex gap-1 mb-6 border-b border-gray-800 overflow-x-auto">
          {TABS.map(t => (
            <a
              key={t.id}
              href={`#${t.id}`}
              className={`px-4 py-2 text-sm font-bold whitespace-nowrap border-b-2 -mb-px transition-colors ${
                tab === t.id
                  ? 'border-orange-500 text-orange-400'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              {t.label}
            </a>
          ))}
        </nav>

        {/* Kept mounted so the game search survives switching tabs */}
        <div hidden={tab !== 'games'}>
          <GamesTab officialsVersion={officialsVersion} />
        </div>
        {tab === 'add' && <AddOfficialTab onChanged={officialsChanged} />}
        {tab === 'edit' && <EditOfficialsTab onChanged={officialsChanged} />}
        {tab === 'merge' && <MergeOfficialsTab onChanged={officialsChanged} />}
      </div>
    </main>
  )
}
