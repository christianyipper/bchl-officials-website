// Official → region lookup used by the Team page region filter.
//
// OFFICIAL_HOMETOWNS holds each official's hometown in "City, PROV" form, keyed by their
// name exactly as it appears in the database (matching ignores case, accents, punctuation
// and extra spaces). The region is worked out from the hometown: BC towns via BC_TOWN_REGIONS,
// Alberta by province, US states as USA. Officials with no hometown, or a hometown outside
// these regions, only appear under "All Regions".

export const REGIONS = ['Island', 'Lower Mainland', 'Interior', 'Alberta', 'USA'] as const
export type Region = (typeof REGIONS)[number]

export const OFFICIAL_HOMETOWNS: Record<string, string> = {
  // Linespersons
  'Scott Allan': 'Edmonton, AB',
  'Matthew Benn': 'Coaldale, AB',
  'Colleen Butler': 'Delta, BC',
  'Matt Caillet': 'Nanaimo, BC',
  'Marko Casavant': 'Shawnigan Lake, BC',
  'Guy Chapdelaine': 'Rossland, BC',
  'Josh Chernoff': 'Powell River, BC',
  'Michael Coleman': 'Vancouver, BC',
  'Keagan Connelly': 'Comox, BC',
  'Rob Connelly': 'Prince George, BC',
  'Andrew Cupples': 'Abbotsford, BC',
  'Jonah Duckworth': 'Calgary, AB',
  'Quinn Dunnigan': 'Prince George, BC',
  'Braeden Dyck': 'Calgary, AB',
  'Chase Eising': 'Kelowna, BC',
  'Eli Euverman': 'Langley, BC',
  'Aaron Ferreira': 'Edmonton, AB',
  'Dave Flanagan': 'Trail, BC',
  'Nolan Frans': 'Edmonton, AB',
  'Ryan Fullerton': 'Trail, BC',
  'Noah Fulmer': 'Edmonton, AB',
  'Calem Geddes': 'Cranbrook, BC',
  'Katie Glover': 'Seattle, WA',
  'Christian Hansen': 'Okotoks, AB',
  'Shayne Heinekey': 'Victoria, BC',
  'Alex Hopfner': 'Coldstream, BC',
  'Anthony Leardo': 'Summerland, BC',
  'Spencer Lockert': 'Abbotsford, BC',
  'Max Lohmeier': 'Kelowna, BC',
  'Anthony Maletta': 'Prince George, BC',
  'Mike Matthies': 'Prince George, BC',
  'Isaac McDonald': 'Nanaimo, BC',
  'Brandon Montgomery': 'Prince George, BC',
  'Fisher Nelson': 'Cranbrook, BC',
  'Jack Oakley': 'Vancouver, BC',
  'Logan Parsons': 'Calgary, AB',
  'Lynden Patterson': 'Maple Ridge, BC',
  'Sasha Perron': 'Vancouver, BC',
  'Spencer Phillips': 'Taber, AB',
  'Robert Preville': 'Yellowhead County, AB',
  'Liam Reid': 'Victoria, BC',
  'Hudson Ring': 'Calgary, AB',
  'Elliot Seifried': 'Trail, BC',
  'Aiden Small': 'Langford, BC',
  'Nathan Sutter': 'Calgary, AB',
  'Jarrod Teindl': 'Cranbrook, BC',
  'Ben Thast': 'Nelson, BC',
  'Thomas Way': 'Kelowna, BC',
  'Matt Williams': 'Courtenay, BC',
  'Christian Yip': 'Richmond, BC',

  // Referees (officials already listed above as linespersons are not repeated)
  'Keagen Abbott': 'Courtenay, BC',
  'Owen Alfred': 'Chilliwack, BC',
  'Adam Andersen': 'Cranbrook, BC',
  'Isac Arthursson': 'Campbell River, BC',
  'Adam Barish': 'Victoria, BC',
  'John Bennett': 'Victoria, BC',
  'Ryan Blake': 'Nelson, BC',
  'Jarrod Boman': 'Wenatchee, WA',
  'Steve Brown': 'Comox, BC',
  'Braxton Calkins': 'West Vancouver, BC',
  'Brady Casparie': 'West Kelowna, BC',
  'Kevin Connauton': 'Dallas, TX',
  'Evan Dahl': 'Abbotsford, BC',
  'Chris Devlin': 'Beaumont, AB',
  'Ryan Devries': 'Port Alberni, BC',
  'Braeden Dyke': 'Calgary, AB', // same official as 'Braeden Dyck'; both spellings exist in the database
  'Braiden Epp': 'Prince George, BC',
  'Brad Ewing': 'Langley, BC',
  'Wyman Flynn': 'Seattle, WA',
  'Dylan Freed': 'Simi Valley, CA',
  'Andre Gagnon': 'Salmo, BC',
  'Klye Goplin': 'Edmonton, AB',
  'Eliot Grauer': 'Mukilteo, WA',
  'Danick Guerette': 'Calgary, AB',
  'Cody Hall': 'Red Deer, AB',
  'Mateen Hessami': 'Kelowna, BC',
  'Gerald Hofferd': 'East Kootenay, BC',
  'Greg Irish': 'Edmonton, AB',
  'Ashley Johnston': 'Baltimore, MD',
  'Jessica Jones': 'El Cajon, CA',
  'Owen Lohmeier': 'Kelowna, BC',
  'Luke Matwichuk': 'Devon, AB',
  'Chase McKay': 'Calgary, AB',
  'Evan McKinnon': 'Victoria, BC',
  'Justin Miura': 'Richmond, BC',
  'Kirin Moorman': 'Kelowna, BC',
  'Donnen Nault': 'St. Albert, AB',
  'Richard Nault': 'St. Albert, AB',
  'Daniel Olfert': 'Langley, BC',
  'Tyler Pang': 'Saanich, BC',
  'Jamie Pavia': 'West Kelowna, BC',
  'Tyson Phillips': 'Cochrane, AB',
  'Carson Prescesky': 'Nanaimo, BC',
  'Dylan Rodgers': 'Clarington, ON',
  'Mack Sanderson': 'Qualicum Beach, BC',
  'Eric Scherger': 'Devon, AB',
  'Thomas Spencer': 'Cranbrook, BC',
  'Bronson Tazelaar': 'Prince George, BC',
  'Trevor Thurston': 'Delta, BC',
  'Riley Turre': 'Red Deer, AB',
  'Grant Tyson': 'Trail, BC',
  'Nolan Varley': 'Kimberley, BC',
  'Tyler Watson': 'West Kelowna, BC',
  'Bobby Williamson': 'Summerland, BC',
  'Koletrane Wilson': 'Sherwood Park, AB',
  'Montana Wright': 'North Vancouver, BC',

  // Other officials
  'Reid Ellingson': 'North Cowichan, BC',
  'Scott Fulmer': 'Edmonton, AB',
  'Jim Maniago': 'Trail, BC',
  'Josh Taylor': 'Campbell River, BC',
}

// BC hometown → region. Add new BC towns here as officials are added.
const BC_TOWN_REGIONS: Record<string, Region> = {
  // Vancouver Island (plus Powell River, which plays in the Island zone)
  'Campbell River': 'Island',
  'Comox': 'Island',
  'Courtenay': 'Island',
  'Langford': 'Island',
  'Nanaimo': 'Island',
  'North Cowichan': 'Island',
  'Port Alberni': 'Island',
  'Powell River': 'Island',
  'Qualicum Beach': 'Island',
  'Saanich': 'Island',
  'Shawnigan Lake': 'Island',
  'Victoria': 'Island',
  // Lower Mainland / Fraser Valley
  'Abbotsford': 'Lower Mainland',
  'Chilliwack': 'Lower Mainland',
  'Delta': 'Lower Mainland',
  'Langley': 'Lower Mainland',
  'Maple Ridge': 'Lower Mainland',
  'North Vancouver': 'Lower Mainland',
  'Richmond': 'Lower Mainland',
  'Vancouver': 'Lower Mainland',
  'West Vancouver': 'Lower Mainland',
  // Interior, Kootenays and North
  'Coldstream': 'Interior',
  'Cranbrook': 'Interior',
  'East Kootenay': 'Interior',
  'Kelowna': 'Interior',
  'Kimberley': 'Interior',
  'Nelson': 'Interior',
  'Prince George': 'Interior',
  'Rossland': 'Interior',
  'Salmo': 'Interior',
  'Summerland': 'Interior',
  'Trail': 'Interior',
  'West Kelowna': 'Interior',
}

const US_STATES = new Set([
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY',
  'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND',
  'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'DC',
])

// "Kelowna, BC" -> "Interior", "Calgary, AB" -> "Alberta", "Seattle, WA" -> "USA"
export function getRegionForHometown(hometown: string): Region | null {
  const [town, prov] = hometown.split(',').map(p => p.trim())
  if (prov === 'AB') return 'Alberta'
  if (prov === 'BC') return BC_TOWN_REGIONS[town] ?? null
  if (US_STATES.has(prov)) return 'USA'
  return null
}

// Case-, accent-, punctuation- and spacing-insensitive: "Guy Chapdelaine" == "guy  chapdelaine"
export const normalizeOfficialName = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

// Officials placed in a region their hometown wouldn't give them (e.g. hometowns outside BC/AB/USA)
const OFFICIAL_REGION_OVERRIDES: Record<string, Region> = {
  'Dylan Rodgers': 'Alberta', // Clarington, ON — placed in Alberta for now
}

const regionOverrideByName = new Map(
  Object.entries(OFFICIAL_REGION_OVERRIDES).map(([name, region]) => [normalizeOfficialName(name), region])
)

const hometownByName = new Map(
  Object.entries(OFFICIAL_HOMETOWNS).map(([name, hometown]) => [normalizeOfficialName(name), hometown])
)

export function getOfficialHometown(name: string): string | null {
  return hometownByName.get(normalizeOfficialName(name)) ?? null
}

// dbHometown: the hometown saved in the admin editor, which wins over OFFICIAL_HOMETOWNS
export function getOfficialRegion(name: string, dbHometown?: string | null): Region | null {
  const override = regionOverrideByName.get(normalizeOfficialName(name))
  if (override) return override
  const hometown = dbHometown || getOfficialHometown(name)
  return hometown ? getRegionForHometown(hometown) : null
}
