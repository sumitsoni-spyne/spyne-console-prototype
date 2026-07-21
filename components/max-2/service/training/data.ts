/**
 * Service · Training Mode — the pre-console onboarding ramp for a new Vini
 * Service Inbound deployment. Mirrors Saackshi's Vini Sales onboarding
 * artifact (Home/Journey/Dashboard/Live calls/Settings, 4-week autonomy
 * ladder crossed with a data-depth gate) — adapted to Service concepts and
 * to this app's existing design tokens/agent vocabulary.
 *
 * Two independent axes drive every screen, same as the Sales artifact:
 *  - `week` (0-4): scope of autonomy Vini has earned so far.
 *  - `dmsConnected`: whether the dealer has connected their DMS/CRM — the
 *    exact same event as the Campaign Audit's "Connect a data source" step
 *    (components/max-2/service/campaigns/data.ts). Not connected = peer
 *    benchmark view; connected = the dealer's own before/after numbers.
 * Week progression maps onto the existing AgentState ladder used on
 * Overview (not_live -> early -> performing -> green): weeks 1-3 = early,
 * week 4 ("trained") = performing. "Green" is a later, post-training
 * achievement — reached during the CS shadow month, not at graduation.
 */

import { ROOFTOP } from "../overview/data"

export { ROOFTOP }

export type TrainingWeek = 0 | 1 | 2 | 3 | 4

export interface WeekPlan {
  week: TrainingWeek
  title: string
  dateLabel: string
  glyph: string
  summary: string
  capabilities: string[]
  unlockedSoon?: string[]
}

export const WEEK_PLAN: WeekPlan[] = [
  {
    week: 1,
    title: "After-hours safety net",
    dateLabel: "Live now",
    glyph: "bedtime",
    summary: "Answers every service call your advisors miss after closing — zero overlap with your daytime team.",
    capabilities: ["After-hours calls", "Straightforward bookings", "Web & call-in leads"],
  },
  {
    week: 2,
    title: "Building confidence",
    dateLabel: "Jul 21",
    glyph: "trending_up",
    summary: "Same after-hours channel, sharper triage — intent classification and a morning flag digest for advisors.",
    capabilities: ["Intent triage", "Morning digest", "Confirmation follow-through"],
  },
  {
    week: 3,
    title: "Daytime overflow",
    dateLabel: "Jul 28",
    glyph: "groups",
    summary: "Picks up service calls only when every advisor is busy. Hands back the instant one is free.",
    capabilities: ["Overflow calls", "4-ring threshold", "Instant hand-back"],
  },
  {
    week: 4,
    title: "Trusted professional",
    dateLabel: "Aug 4",
    glyph: "verified",
    summary: "Full after-hours + overflow coverage, plus your first outbound campaign — the safest, most templated one.",
    capabilities: ["Full IB coverage", "First OB campaign", "Weekly summary to you"],
  },
]

export const WEEK4_UNLOCK_CAMPAIGN = "Due & Overdue Service Reminders"

// ---------------------------------------------------------------- home: gates

export const AFTER_HOURS_COST = {
  callsUnanswered: 7,
  avgWaitFirstReply: "9h 40m",
  apptsLikelyLost: 3,
  openPct: 44, // share of the 24h day the dept is actually open, for the daybar
}

export const OVERFLOW_COST = {
  callsToVoicemailPerDay: 6,
  apptsLostPerBusyDay: 2,
}

export interface KpiTrio {
  pickupRate: string
  pickupDelta: string
  responseTime: string
  responseDelta: string
  bookingRate: string
  bookingDelta: string
}

export const LIVE_KPIS: KpiTrio = {
  pickupRate: "89%",
  pickupDelta: "▲ 6 pts with Vini",
  responseTime: "38 min",
  responseDelta: "▼ 21 min faster",
  bookingRate: "24%",
  bookingDelta: "▲ 3 pts with Vini",
}

// peer benchmark (not connected) — mirrors the Sales artifact's "40+ comparable Ford dealerships"
export const PEER_BENCHMARK = {
  cohortLabel: "40+ comparable service departments",
  connectRate: [
    { label: "During hours", phone: 91.4, web: 97.2 },
    { label: "After hours", phone: 71.8, web: 95 },
  ],
  speedToLead: [
    { label: "During hours", phone: 6.5, web: 4.1 },
    { label: "After hours", phone: 812, web: 604 },
  ],
  callsToAppt: [
    { label: "During hours", phone: 22.4, web: 19.8 },
    { label: "After hours", phone: 3.2, web: 4.6 },
  ],
}

// own-data executive comparison (connected) — mirrors "Vini's impact this week"
export const IMPACT_THIS_WEEK = {
  afterHoursLeadsRecovered: { value: 31, baseline: 3 },
  extraApptsBooked: { value: 7, baseline: 1 },
  afterHoursResponse: { value: "24s", baseline: "9h 40m" },
  missedCalls: { value: 4, baseline: 16 },
}

export const BEFORE_AFTER_ROWS = [
  { label: "After-hours calls answered / week", before: "3", after: "31", lift: "+28" },
  { label: "After-hours first response", before: "9h 40m", after: "24 sec", lift: "1,450× faster" },
  { label: "After-hours booking rate", before: "2.8%", after: "19%", lift: "+16.2 pts" },
  { label: "Appointments booked after hours / week", before: "1", after: "7", lift: "+6" },
  { label: "Missed calls / day", before: "16", after: "4", lift: "-12" },
]

export const OVERFLOW_WEEK3 = {
  human: { callsAnswered: 214, pickupRate: "86%", bookingRate: "27%" },
  vini: { callsCaught: 38, responseTime: "17s", bookingRate: "23%" },
}

export const PARITY_WEEK4 = [
  { label: "Pickup rate", human: "86%", vini: "94%" },
  { label: "Response time", human: "1 min 05 sec", vini: "14 sec" },
  { label: "Booking rate", human: "27%", vini: "25%" },
  { label: "Appointment show rate", human: "71%", vini: "69%" },
]

// ---------------------------------------------------------------- live calls

export interface TrainingCallRow {
  id: string
  customer: string
  initials: string
  context: string
  vehicle: string
  intent: string
  intentGlyph: string
  handledBy: string
  isVini: boolean
  outcome: string
  outcomeSeverity: "success" | "brand" | "neutral"
  time: string
  weekGate: TrainingWeek // row appears once training has reached this week
}

export const LIVE_CALL_FEED: TrainingCallRow[] = [
  { id: "c1", customer: "Grace Whitfield", initials: "GW", context: "After hours", vehicle: "2022 F-150", intent: "Appointment", intentGlyph: "event", handledBy: "Vini", isVini: true, outcome: "Appointment booked", outcomeSeverity: "success", time: "9:52 PM", weekGate: 1 },
  { id: "c2", customer: "Dana Liu", initials: "DL", context: "After hours", vehicle: "2023 Explorer", intent: "Pricing", intentGlyph: "payments", handledBy: "Vini", isVini: true, outcome: "Info given", outcomeSeverity: "brand", time: "8:15 PM", weekGate: 1 },
  { id: "c3", customer: "Marcus Reed", initials: "MR", context: "Daytime", vehicle: "2024 F-150 Lariat", intent: "Recall", intentGlyph: "gpp_maybe", handledBy: "Priya Nair", isVini: false, outcome: "Appointment booked", outcomeSeverity: "success", time: "2:41 PM", weekGate: 0 },
  { id: "c4", customer: "Sam Ortiz", initials: "SO", context: "Daytime overflow", vehicle: "2023 F-150 XLT", intent: "Availability", intentGlyph: "build", handledBy: "Vini", isVini: true, outcome: "Qualified lead", outcomeSeverity: "success", time: "11:32 AM", weekGate: 3 },
  { id: "c5", customer: "Alicia Chen", initials: "AC", context: "Daytime overflow", vehicle: "2023 Bronco Sport", intent: "Appointment", intentGlyph: "event", handledBy: "Vini", isVini: true, outcome: "Appointment booked", outcomeSeverity: "success", time: "4:05 PM", weekGate: 3 },
]

// ---------------------------------------------------------------- settings

export const PERSONA_SETTINGS = [
  { glyph: "tune", label: "Tone", helper: "How Vini sounds on a call", value: "Warm, concise" },
  { glyph: "mic", label: "Voice", helper: "Spoken voice for phone calls", value: "US English, female" },
  { glyph: "language", label: "Languages", helper: "Auto-detects on the call", value: "English, Spanish" },
  { glyph: "chat_bubble", label: "Greeting script", helper: "First line customers hear", value: `"Thanks for calling ${ROOFTOP.name.split(" — ")[0]} Service…"` },
  { glyph: "shield", label: "Escalation", helper: "When Vini hands off to a human", value: "Recalls, complaints" },
]

export const OPERATING_PRINCIPLES = [
  "Vini complements your advisors, it does not replace them.",
  "Human advisors always get priority.",
  "Nothing changes for calls your team can answer.",
]
