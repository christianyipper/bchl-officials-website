'use client'

import { useEffect, useState } from 'react'

interface Official {
  id: string
  name: string
  firstName: string
  lastName: string
  r_num: number | null
  l_num: number | null
  hometown: string | null
  defaultHometown: string | null
  debut: string | null
  firstGame: string | null
  gameCount: number
  aliases: string[]
}

interface PageData {
  page: number
  pageCount: number
  total: number
  officials: Official[]
}

type Form = { firstName: string; lastName: string; r_num: string; l_num: string; hometown: string; debut: string }

function toForm(o: Official): Form {
  return {
    firstName: o.firstName,
    lastName: o.lastName,
    r_num: o.r_num?.toString() ?? '',
    l_num: o.l_num?.toString() ?? '',
    hometown: o.hometown ?? o.defaultHometown ?? '',
    debut: o.debut ?? ''
  }
}

const sameForm = (a: Form, b: Form) => (Object.keys(a) as (keyof Form)[]).every(k => a[k] === b[k])

const inputClass =
  'w-full bg-gray-800 text-white text-sm px-2 py-1 rounded border border-gray-700 focus:outline-none focus:border-orange-500 [color-scheme:dark]'

export default function EditOfficialsTab({ onChanged }: { onChanged: () => void }) {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [data, setData] = useState<PageData | null>(null)
  // Which request the shown data/error answer; loading until it matches the current one
  const [loadedKey, setLoadedKey] = useState('')
  const [error, setError] = useState('')
  const requestKey = `${page}|${query}`
  const loading = loadedKey !== requestKey

  // Wait for typing to pause before searching
  useEffect(() => {
    const t = setTimeout(() => { setQuery(search.trim()); setPage(1) }, 300)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams({ page: String(page) })
    if (query) params.set('q', query)
    fetch(`/api/admin/officials?${params}`)
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(`${r.status}`))))
      .then((d: PageData) => { if (!cancelled) { setData(d); setError('') } })
      .catch(e => { if (!cancelled) setError('Failed to load officials: ' + e.message) })
      .finally(() => { if (!cancelled) setLoadedKey(`${page}|${query}`) })
    return () => { cancelled = true }
  }, [page, query])

  function replaceOfficial(updated: Official) {
    setData(d => d && { ...d, officials: d.officials.map(o => (o.id === updated.id ? updated : o)) })
  }

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-800 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-sm font-bold uppercase tracking-wide text-gray-400">
          Edit Officials {data && `(${data.total})`}
        </h2>
        <input
          type="text"
          placeholder="Search name or hometown..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="bg-gray-800 text-white text-sm px-3 py-2 rounded border border-gray-700 w-full sm:w-64"
        />
      </div>

      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

      <div className={`overflow-x-auto ${loading ? 'opacity-50' : ''}`}>
        <table className="w-full text-sm min-w-[860px]">
          <thead>
            <tr className="text-left text-xs text-gray-400 border-b border-gray-800">
              <th className="py-2 pr-2 font-normal">First name</th>
              <th className="py-2 pr-2 font-normal">Last name</th>
              <th className="py-2 pr-2 font-normal w-20">Ref #</th>
              <th className="py-2 pr-2 font-normal w-20">Lines #</th>
              <th className="py-2 pr-2 font-normal">Hometown</th>
              <th className="py-2 pr-2 font-normal w-40">Debut</th>
              <th className="py-2 pr-2 font-normal w-14 text-right">Games</th>
              <th className="py-2 w-16" />
            </tr>
          </thead>
          <tbody>
            {data?.officials.map(o => (
              <OfficialRow key={o.id} official={o} onSaved={u => { replaceOfficial(u); onChanged() }} />
            ))}
          </tbody>
        </table>
        {data && data.officials.length === 0 && !loading && (
          <p className="text-gray-500 text-center py-8">No officials found</p>
        )}
      </div>

      {data && data.pageCount > 1 && (
        <Pagination page={data.page} pageCount={data.pageCount} onPage={setPage} />
      )}
    </div>
  )
}

function OfficialRow({ official, onSaved }: { official: Official; onSaved: (o: Official) => void }) {
  const initial = toForm(official)
  const [form, setForm] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const dirty = !sameForm(form, initial)

  const set = (field: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(f => ({ ...f, [field]: e.target.value }))
    setSaved(false)
  }

  async function save() {
    setSaving(true)
    setError('')
    const res = await fetch(`/api/admin/officials/${official.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    const data = await res.json()
    setSaving(false)
    if (!res.ok) {
      setError(data.error ?? 'Save failed')
      return
    }
    const updated: Official = {
      ...official,
      name: data.name,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      r_num: form.r_num === '' ? null : Number(form.r_num),
      l_num: form.l_num === '' ? null : Number(form.l_num),
      hometown: form.hometown.trim() || null,
      debut: form.debut || null,
      aliases: data.aliases
    }
    setSaved(true)
    setForm(toForm(updated))
    onSaved(updated)
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && dirty && !saving) save()
    if (e.key === 'Escape') { setForm(initial); setError('') }
  }

  return (
    <>
      <tr className={`border-b border-gray-800/60 ${dirty ? 'bg-orange-500/5' : ''}`} onKeyDown={onKeyDown}>
        <td className="py-1.5 pr-2"><input value={form.firstName} onChange={set('firstName')} className={inputClass} /></td>
        <td className="py-1.5 pr-2"><input value={form.lastName} onChange={set('lastName')} className={inputClass} /></td>
        <td className="py-1.5 pr-2"><input type="number" min={0} max={999} value={form.r_num} onChange={set('r_num')} className={inputClass} /></td>
        <td className="py-1.5 pr-2"><input type="number" min={0} max={999} value={form.l_num} onChange={set('l_num')} className={inputClass} /></td>
        <td className="py-1.5 pr-2"><input value={form.hometown} onChange={set('hometown')} placeholder="City, PROV" className={inputClass} /></td>
        <td className="py-1.5 pr-2">
          <input type="date" value={form.debut} onChange={set('debut')} className={inputClass} />
          {!form.debut && official.firstGame && (
            <button
              type="button"
              onClick={() => { setForm(f => ({ ...f, debut: official.firstGame! })); setSaved(false) }}
              className="text-[11px] text-gray-500 hover:text-orange-400"
              title="Earliest game on record for this official"
            >
              Use first game: {official.firstGame}
            </button>
          )}
        </td>
        <td className="py-1.5 pr-2 text-right text-gray-400">{official.gameCount}</td>
        <td className="py-1.5 text-right">
          {dirty ? (
            <button
              onClick={save}
              disabled={saving}
              className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white text-xs px-3 py-1 rounded font-bold"
            >
              {saving ? '...' : 'Save'}
            </button>
          ) : saved ? (
            <span className="text-green-400 text-xs">Saved</span>
          ) : null}
        </td>
      </tr>
      {(error || official.aliases.length > 0) && (
        <tr>
          <td colSpan={8} className="pb-2 text-xs">
            {error && <span className="text-red-400 mr-4">{error}</span>}
            {official.aliases.length > 0 && (
              <span className="text-gray-500">Also known as: {official.aliases.join(', ')}</span>
            )}
          </td>
        </tr>
      )}
    </>
  )
}

function Pagination({ page, pageCount, onPage }: { page: number; pageCount: number; onPage: (p: number) => void }) {
  // First, last, and two either side of the current page
  const pages = [...new Set([1, page - 2, page - 1, page, page + 1, page + 2, pageCount])]
    .filter(p => p >= 1 && p <= pageCount)
    .sort((a, b) => a - b)

  const btn = 'px-3 py-1 rounded text-sm disabled:opacity-40'
  return (
    <div className="flex flex-wrap items-center justify-center gap-1 mt-4">
      <button onClick={() => onPage(page - 1)} disabled={page === 1} className={`${btn} text-gray-300 hover:bg-gray-800`}>
        ← Prev
      </button>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-1">
          {i > 0 && p - pages[i - 1] > 1 && <span className="text-gray-600 px-1">…</span>}
          <button
            onClick={() => onPage(p)}
            className={`${btn} ${p === page ? 'bg-orange-500 text-white font-bold' : 'text-gray-300 hover:bg-gray-800'}`}
          >
            {p}
          </button>
        </span>
      ))}
      <button onClick={() => onPage(page + 1)} disabled={page === pageCount} className={`${btn} text-gray-300 hover:bg-gray-800`}>
        Next →
      </button>
    </div>
  )
}
