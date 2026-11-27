export type ContractorStatus = 'active' | 'pending' | 'suspended' | 'inactive'
export type Tone = 'green' | 'amber' | 'rose' | 'violet' | 'gold' | 'neutral'

export type Contractor = {
  id: number
  code: string
  name: string
  phone: string
  city: string
  status: ContractorStatus
  verified: boolean
  points: number
  earned: number
  sales30: number
  awaiting: number
  joined: string
  lastLogin: string
  username: string
  address: string
  resetRequested?: boolean
  photo?: string
}

export const contractors: Contractor[] = [
  { id: 1, code: 'RTS-C-00001', name: 'Sandeep Kumar', phone: '98290 12345', city: 'Sikar', status: 'active', verified: true, points: 18450, earned: 42300, sales30: 386000, awaiting: 2, joined: '12 Jan 2026', lastLogin: 'Today, 9:42 AM', username: 'sandeep.k', address: 'Piprali Road, Sikar, Rajasthan 332001', resetRequested: true, photo: '/preview/contractor-1.png' },
  { id: 2, code: 'RTS-C-00002', name: 'Rakesh Sharma', phone: '94140 55621', city: 'Jaipur', status: 'active', verified: true, points: 15210, earned: 36800, sales30: 312500, awaiting: 0, joined: '03 Feb 2026', lastLogin: 'Yesterday', username: 'rakesh.s', address: 'Malviya Nagar, Jaipur', photo: '/preview/contractor-2.png' },
  { id: 3, code: 'RTS-C-00003', name: 'Mahesh Saini', phone: '99280 77410', city: 'Fatehpur', status: 'active', verified: true, points: 11980, earned: 29400, sales30: 245000, awaiting: 1, joined: '19 Feb 2026', lastLogin: '2 days ago', username: 'mahesh.s', address: 'Station Road, Fatehpur', photo: '/preview/contractor-3.png' },
  { id: 4, code: 'RTS-C-00004', name: 'Imran Khan', phone: '97830 11209', city: 'Sikar', status: 'pending', verified: false, points: 0, earned: 0, sales30: 0, awaiting: 0, joined: 'Today', lastLogin: 'Never', username: 'imran.k', address: 'Nawalgarh Road, Sikar' },
  { id: 5, code: 'RTS-C-00005', name: 'Vikram Jangid', phone: '96360 44817', city: 'Laxmangarh', status: 'active', verified: true, points: 8640, earned: 19750, sales30: 168000, awaiting: 0, joined: '04 Mar 2026', lastLogin: 'Today, 7:10 AM', username: 'vikram.j', address: 'Main Bazaar, Laxmangarh' },
  { id: 6, code: 'RTS-C-00006', name: 'Suresh Meena', phone: '94610 30982', city: 'Reengus', status: 'suspended', verified: true, points: 2310, earned: 9800, sales30: 0, awaiting: 0, joined: '22 Mar 2026', lastLogin: '3 weeks ago', username: 'suresh.m', address: 'Reengus, Sikar' },
  { id: 7, code: 'RTS-C-00007', name: 'Ajay Choudhary', phone: '98870 66123', city: 'Khandela', status: 'pending', verified: false, points: 0, earned: 0, sales30: 0, awaiting: 0, joined: 'Yesterday', lastLogin: 'Never', username: 'ajay.c', address: 'Khandela, Sikar' },
  { id: 8, code: 'RTS-C-00008', name: 'Ramesh Prajapat', phone: '95710 28844', city: 'Sikar', status: 'inactive', verified: true, points: 540, earned: 4200, sales30: 0, awaiting: 0, joined: '08 Apr 2026', lastLogin: '2 months ago', username: 'ramesh.p', address: 'Fatehpur Road, Sikar' },
  { id: 9, code: 'RTS-C-00009', name: 'Deepak Verma', phone: '99500 13377', city: 'Neem Ka Thana', status: 'active', verified: true, points: 6420, earned: 14900, sales30: 121000, awaiting: 1, joined: '15 Apr 2026', lastLogin: 'Today, 11:05 AM', username: 'deepak.v', address: 'Neem Ka Thana' },
]

export const contractorById = (id: number) => contractors.find((c) => c.id === id)

export const statusMeta: Record<ContractorStatus, { label: string; tone: Tone }> = {
  active: { label: 'Active', tone: 'green' },
  pending: { label: 'Pending approval', tone: 'amber' },
  suspended: { label: 'Suspended', tone: 'rose' },
  inactive: { label: 'Inactive', tone: 'neutral' },
}

export const monthlyPoints = [
  { month: 'Jun', issued: 18200, redeemed: 6400 },
  { month: 'Jul', issued: 22400, redeemed: 9100 },
  { month: 'Aug', issued: 19800, redeemed: 11200 },
  { month: 'Sep', issued: 27600, redeemed: 10400 },
  { month: 'Oct', issued: 31200, redeemed: 14800 },
  { month: 'Nov', issued: 35900, redeemed: 16300 },
]

export type Transaction = { id: string; contractorId: number; kind: 'added' | 'redeemed' | 'deducted' | 'token'; label: string; amount: number; when: string }

export const transactions: Transaction[] = [
  { id: 't1', contractorId: 1, kind: 'added', label: 'Sale approved · Tiles', amount: 1250, when: '10 min ago' },
  { id: 't2', contractorId: 2, kind: 'redeemed', label: 'Gift claimed · Mobile Phone', amount: 12000, when: '1 hr ago' },
  { id: 't3', contractorId: 3, kind: 'added', label: 'Bonus · Diwali Scheme', amount: 500, when: '3 hr ago' },
  { id: 't4', contractorId: 5, kind: 'token', label: 'Tokens assigned', amount: 20, when: 'Yesterday' },
  { id: 't5', contractorId: 6, kind: 'deducted', label: 'Correction · Return', amount: 300, when: 'Yesterday' },
  { id: 't6', contractorId: 9, kind: 'added', label: 'Sale approved · Sanitary', amount: 860, when: '2 days ago' },
]

export type Claim = { id: string; gift: string; image: string; contractorId: number; points: number; status: 'requested' | 'approved' | 'delivered'; date: string }

export const claims: Claim[] = [
  { id: 'CLM-00003', gift: 'Mobile Phone', image: '/preview/gift-phone.png', contractorId: 2, points: 12000, status: 'requested', date: '26 Nov 2026' },
  { id: 'CLM-00002', gift: 'Glue Mixer', image: '/preview/gift-mixer.png', contractorId: 1, points: 3500, status: 'requested', date: '24 Nov 2026' },
  { id: 'CLM-00001', gift: 'Tool Kit', image: '/preview/gift-toolkit.png', contractorId: 1, points: 2500, status: 'delivered', date: '02 Nov 2026' },
]

export const gifts = [
  { id: 'g1', name: 'Glue Mixer', points: 3500 },
  { id: 'g2', name: 'Tool Kit', points: 2500 },
  { id: 'g3', name: 'Mobile Phone', points: 12000 },
  { id: 'g4', name: 'Silver Coin', points: 6000 },
]

export const activity = [
  { id: 'a1', text: 'Sale RTS-S-0451 approved for Sandeep Kumar', when: '10 min ago', status: 'Completed' as const },
  { id: 'a2', text: 'Rakesh Sharma requested Mobile Phone', when: '1 hr ago', status: 'Requested' as const },
  { id: 'a3', text: 'Imran Khan registered as new contractor', when: '2 hr ago', status: 'Requested' as const },
  { id: 'a4', text: 'Diwali Scheme bonus posted to 42 contractors', when: '3 hr ago', status: 'Approved' as const },
  { id: 'a5', text: 'Tool Kit delivered to Sandeep Kumar', when: '2 days ago', status: 'Completed' as const },
]

export const ledger = [
  { id: 'l1', date: '25 Nov 2026', text: 'Sale approved · Vitrified tiles 600x600', points: 1250 },
  { id: 'l2', date: '24 Nov 2026', text: 'Gift claim · Glue Mixer (held)', points: -3500 },
  { id: 'l3', date: '18 Nov 2026', text: 'Diwali Scheme bonus', points: 500 },
  { id: 'l4', date: '10 Nov 2026', text: 'Sale approved · Wall tiles', points: 940 },
  { id: 'l5', date: '02 Nov 2026', text: 'Gift claim · Tool Kit', points: -2500 },
]

export const overviewStats = {
  rules: 8, pointsIssued: 155100, tokensIssued: 940, available: 63240, pendingEntries: 5,
  redeemed: 68200, pendingClaims: 2, activeGifts: 14, activeOffers: 3, expiring: 1,
}

export const dashboardStats = { available: 63240, issued: 155100, redeemed: 68200, sales: 1232500, pendingClaims: 2 }

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
export const num = (n: number) => n.toLocaleString('en-IN')
export const initials = (name: string) => name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
