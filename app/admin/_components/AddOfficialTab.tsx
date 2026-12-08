'use client'

import { useState } from 'react'

const EMPTY = { firstName: '', lastName: '', r_num: '', l_num: '', hometown: '', debut: '' }

const inputClass =
  'w-full bg-gray-800 text-white text-sm px-3 py-2 rounded border border-gray-700 focus:outline-none focus:border-orange-500 [color-scheme:dark]'

export default function AddOfficialTab({ onChanged }: { onChanged: () => void }) {
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const set = (field: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')
    const res = await fetch('/api/admin/officials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    const data = await res.json()
    if (res.ok) {
      setMessage(`Added "${data.name}"`)
      setForm(EMPTY)
      onChanged()
    } else {
      setError(data.error ?? 'Failed to add official')
    }
    setSaving(false)
  }

  return (
    <form onSubmit={submit} className="bg-gray-900 rounded-lg border border-gray-800 p-4 space-y-4">
      <h2 className="text-sm font-bold uppercase tracking-wide text-gray-400">Add Official</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="First name *">
          <input value={form.firstName} onChange={set('firstName')} required autoFocus className={inputClass} />
        </Field>
        <Field label="Last name *">
          <input value={form.lastName} onChange={set('lastName')} required className={inputClass} />
        </Field>
        <Field label="Referee number">
          <input type="number" min={0} max={999} value={form.r_num} onChange={set('r_num')} className={inputClass} />
        </Field>
        <Field label="Linesperson number">
          <input type="number" min={0} max={999} value={form.l_num} onChange={set('l_num')} className={inputClass} />
        </Field>
        <Field label="Hometown">
          <input value={form.hometown} onChange={set('hometown')} placeholder="City, PROV" className={inputClass} />
        </Field>
        <Field label="Debut">
          <input type="date" value={form.debut} onChange={set('debut')} className={inputClass} />
        </Field>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white text-sm px-5 py-2 rounded font-bold transition-colors"
        >
          {saving ? 'Adding...' : 'Add Official'}
        </button>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        {message && <p className="text-green-400 text-sm">{message}</p>}
      </div>
    </form>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="text-xs text-gray-400 block mb-1">{label}</span>
      {children}
    </label>
  )
}
