import { redirect } from 'next/navigation'

// Merging moved into a tab of the game editor
export default function AdminOfficials() {
  redirect('/admin/games#merge')
}
