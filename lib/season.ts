// Season helpers shared by the scraper, API routes and pages.
// Safe to import from client components (no server-only dependencies).

// Hockey season runs from September to April, so:
// - Games from Sept-Dec use current year as start year (e.g., Sept 2026 = "2026-27")
// - Games from Jan-Aug use previous year as start year (e.g., Jan 2027 = "2026-27")
export function getSeasonFromDate(date: Date): string {
  const year = date.getFullYear()
  const month = date.getMonth() + 1 // getMonth() is 0-indexed

  if (month >= 9) {
    return `${year}-${String(year + 1).slice(-2)}`
  }
  return `${year - 1}-${String(year).slice(-2)}`
}

// The season in progress today. Officials with a game in this season are "active".
export function getCurrentSeason(): string {
  return getSeasonFromDate(new Date())
}
