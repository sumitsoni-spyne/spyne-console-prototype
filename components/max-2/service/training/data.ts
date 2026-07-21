/**
 * Service · Training Mode — the pre-console onboarding ramp for a new Vini
 * Service deployment. Mirrors Saackshi's Vini Sales onboarding artifact
 * (Home/Journey/Dashboard/Live calls/Settings, a 4-week autonomy ladder
 * crossed with a data-depth gate) — adapted to Service, and made modular:
 * a dealer can take Inbound only, Outbound only, or both, and each track
 * runs its OWN independent week ladder and graduates independently.
 *
 * Data-provenance rule (fixed 2026-07-21 after a real catch: Day 0 was
 * showing "what last night cost you" with specific numbers before any
 * connection existed — that's not honest). Anything not yet backed by a
 * real connection is explicitly labeled BENCHMARK_LABEL and phrased as
 * "dealers like you typically…", never as this dealer's own observed
 * numbers. Only once dmsConnected is true do we show real before/after.
 */

import { ROOFTOP } from "../overview/data"
import { CAMPAIGN_TYPES_ACTIVE, CAMPAIGN_TYPES_AVAILABLE } from "../campaigns/data"

export { ROOFTOP }

export const BENCHMARK_LABEL = "Estimated · 40+ comparable service departments"

export type Track = "inbound" | "outbound"
export type TrainingWeek = 0 | 1 | 2 | 3 | 4

export interface TrackMeta {
  track: Track
  label: string
  glyph: string
  roleLine: string // the "meet your new X" role framing on Home
}

export const TRACK_META: Record<Track, TrackMeta> = {
  inbound: { track: "inbound", label: "Inbound", glyph: "call", roleLine: "service rep" },
  outbound: { track: "outbound", label: "Outbound", glyph: "campaign", roleLine: "campaign manager" },
}

export interface WeekPlan {
  week: TrainingWeek
  title: string
  dateLabel: string
  glyph: string
  summary: string
  capabilities: string[]
}

// ---------------------------------------------------------------- inbound track

export const IB_WEEK_PLAN: WeekPlan[] = [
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
    summary: "Full after-hours + overflow coverage running smoothly. Weekly summary lands in your inbox.",
    capabilities: ["Full IB coverage", "Weekly summary to you"],
  },
]

export const IB_DAY0_COST = {
  callsUnanswered: 7,
  avgWaitFirstReply: "9h 40m",
  apptsLikelyLost: 3,
  openPct: 44,
}

export const IB_OVERFLOW_COST = { callsToVoicemailPerDay: 6, apptsLostPerBusyDay: 2 }

export const IB_LIVE_KPIS = {
  pickupRate: "89%", pickupDelta: "▲ 6 pts with Vini",
  responseTime: "38 min", responseDelta: "▼ 21 min faster",
  bookingRate: "24%", bookingDelta: "▲ 3 pts with Vini",
}

export const IB_IMPACT_THIS_WEEK = {
  afterHoursLeadsRecovered: { value: 31, baseline: 3 },
  extraApptsBooked: { value: 7, baseline: 1 },
  afterHoursResponse: { value: "24s", baseline: "9h 40m" },
  missedCalls: { value: 4, baseline: 16 },
}

export const IB_BEFORE_AFTER_ROWS = [
  { label: "After-hours calls answered / week", before: "3", after: "31", lift: "+28" },
  { label: "After-hours first response", before: "9h 40m", after: "24 sec", lift: "1,450× faster" },
  { label: "After-hours booking rate", before: "2.8%", after: "19%", lift: "+16.2 pts" },
  { label: "Appointments booked after hours / week", before: "1", after: "7", lift: "+6" },
  { label: "Missed calls / day", before: "16", after: "4", lift: "-12" },
]

export const IB_OVERFLOW_WEEK3 = {
  human: { callsAnswered: 214, pickupRate: "86%", bookingRate: "27%" },
  vini: { callsCaught: 38, responseTime: "17s", bookingRate: "23%" },
}

export const IB_PARITY_WEEK4 = [
  { label: "Pickup rate", human: "86%", vini: "94%" },
  { label: "Response time", human: "1 min 05 sec", vini: "14 sec" },
  { label: "Booking rate", human: "27%", vini: "25%" },
  { label: "Appointment show rate", human: "71%", vini: "69%" },
]

export interface TrainingActivityRow {
  id: string
  customer: string
  initials: string
  context: string
  detail: string
  intent: string
  intentGlyph: string
  handledBy: string
  isVini: boolean
  outcome: string
  outcomeSeverity: "success" | "brand" | "neutral"
  time: string
  weekGate: TrainingWeek
}

export const IB_LIVE_FEED: TrainingActivityRow[] = [
  { id: "c1", customer: "Grace Whitfield", initials: "GW", context: "After hours", detail: "2022 F-150", intent: "Appointment", intentGlyph: "event", handledBy: "Vini", isVini: true, outcome: "Appointment booked", outcomeSeverity: "success", time: "9:52 PM", weekGate: 1 },
  { id: "c2", customer: "Dana Liu", initials: "DL", context: "After hours", detail: "2023 Explorer", intent: "Pricing", intentGlyph: "payments", handledBy: "Vini", isVini: true, outcome: "Info given", outcomeSeverity: "brand", time: "8:15 PM", weekGate: 1 },
  { id: "c3", customer: "Marcus Reed", initials: "MR", context: "Daytime", detail: "2024 F-150 Lariat", intent: "Recall", intentGlyph: "gpp_maybe", handledBy: "Priya Nair", isVini: false, outcome: "Appointment booked", outcomeSeverity: "success", time: "2:41 PM", weekGate: 0 },
  { id: "c4", customer: "Sam Ortiz", initials: "SO", context: "Daytime overflow", detail: "2023 F-150 XLT", intent: "Availability", intentGlyph: "build", handledBy: "Vini", isVini: true, outcome: "Qualified lead", outcomeSeverity: "success", time: "11:32 AM", weekGate: 3 },
  { id: "c5", customer: "Alicia Chen", initials: "AC", context: "Daytime overflow", detail: "2023 Bronco Sport", intent: "Appointment", intentGlyph: "event", handledBy: "Vini", isVini: true, outcome: "Appointment booked", outcomeSeverity: "success", time: "4:05 PM", weekGate: 3 },
]

export const IB_SETTINGS = [
  { glyph: "tune", label: "Tone", helper: "How Vini sounds on a call", value: "Warm, concise" },
  { glyph: "mic", label: "Voice", helper: "Spoken voice for phone calls", value: "US English, female" },
  { glyph: "language", label: "Languages", helper: "Auto-detects on the call", value: "English, Spanish" },
  { glyph: "chat_bubble", label: "Greeting script", helper: "First line customers hear", value: `"Thanks for calling ${ROOFTOP.name.split(" — ")[0]} Service…"` },
  { glyph: "shield", label: "Escalation", helper: "When Vini hands off to a human", value: "Recalls, complaints" },
]

// ---------------------------------------------------------------- outbound track

export const OB_WEEK_PLAN: WeekPlan[] = [
  {
    week: 1,
    title: "First campaign, supervised",
    dateLabel: "Live now",
    glyph: "fact_check",
    summary: "Runs the single safest, most templated campaign — Due & Overdue Service Reminders — in a small daily batch. Every message queues for your review before it sends.",
    capabilities: ["1 campaign type", "Manual review", "Small daily batch"],
  },
  {
    week: 2,
    title: "Sending with confidence",
    dateLabel: "Jul 21",
    glyph: "trending_up",
    summary: "Same campaign, sending autonomously within your guardrails. Response handling and booking follow-through are added.",
    capabilities: ["Autonomous send", "Response handling", "Booking follow-through"],
  },
  {
    week: 3,
    title: "Expanding reach",
    dateLabel: "Jul 28",
    glyph: "groups",
    summary: "Unlocks a second campaign type — First-Service Welcome — and grows the audience batch size.",
    capabilities: ["2 campaign types", "Larger audience", "Segment targeting"],
  },
  {
    week: 4,
    title: "Full campaign portfolio",
    dateLabel: "Aug 4",
    glyph: "verified",
    summary: `Every campaign type your data supports is live (currently ${CAMPAIGN_TYPES_ACTIVE} of ${CAMPAIGN_TYPES_AVAILABLE}). Weekly summary lands in your inbox.`,
    capabilities: ["Full portfolio", "Weekly summary to you"],
  },
]

export const OB_DAY0_COST = {
  customersUncontacted: 214,
  avgDaysOverdue: "46 days",
  revenueLikelyLost: "$4.2K",
}

export const OB_LIVE_KPIS = {
  sendRate: "96%", sendDelta: "▲ vs manual outreach",
  responseRate: "18%", responseDelta: "▲ 5 pts with Vini",
  bookingRate: "14%", bookingDelta: "▲ 2 pts with Vini",
}

export const OB_IMPACT_THIS_WEEK = {
  customersReached: { value: 289, baseline: 40 },
  extraApptsBooked: { value: 26, baseline: 4 },
  avgResponseTime: { value: "12 min", baseline: "3+ days" },
  revenueAttributed: { value: "$4,830", baseline: "$680" },
}

export const OB_BEFORE_AFTER_ROWS = [
  { label: "Due customers reached / week", before: "40", after: "289", lift: "+249" },
  { label: "Response rate", before: "3.1%", after: "18%", lift: "+14.9 pts" },
  { label: "Appointments booked / week", before: "4", after: "26", lift: "+22" },
  { label: "Revenue attributed / week", before: "$680", after: "$4,830", lift: "+$4,150" },
]

export const OB_EXPANSION_WEEK3 = {
  before: { campaignTypes: 1, apptsPerWeek: 26, revenuePerWeek: "$4,830" },
  after: { campaignTypes: 2, apptsPerWeek: 38, revenuePerWeek: "$7,020" },
}

export const OB_PARITY_WEEK4 = [
  { label: "Campaign types running", human: "Manual, ad hoc", vini: `${CAMPAIGN_TYPES_ACTIVE} of ${CAMPAIGN_TYPES_AVAILABLE}, systematic` },
  { label: "Avg response time", human: "2-3 days", vini: "Under 15 min" },
  { label: "Appointments / week", human: "~4", vini: "38" },
]

export const OB_LIVE_FEED: TrainingActivityRow[] = [
  { id: "o1", customer: "Marcus Reed", initials: "MR", context: "Due & overdue", detail: "62 days overdue", intent: "Reminder sent", intentGlyph: "campaign", handledBy: "Vini", isVini: true, outcome: "Appointment booked", outcomeSeverity: "success", time: "10:02 AM", weekGate: 1 },
  { id: "o2", customer: "Elena Ruiz", initials: "ER", context: "Due & overdue", detail: "31 days overdue", intent: "Reminder sent", intentGlyph: "campaign", handledBy: "Vini", isVini: true, outcome: "Replied, thinking", outcomeSeverity: "brand", time: "10:04 AM", weekGate: 1 },
  { id: "o3", customer: "Tom Baxter", initials: "TB", context: "Due & overdue", detail: "78 days overdue", intent: "Follow-up", intentGlyph: "campaign", handledBy: "Vini", isVini: true, outcome: "No response yet", outcomeSeverity: "neutral", time: "10:11 AM", weekGate: 2 },
  { id: "o4", customer: "Priya Shah", initials: "PS", context: "First-service welcome", detail: "Never serviced here", intent: "Welcome offer", intentGlyph: "handshake", handledBy: "Vini", isVini: true, outcome: "Appointment booked", outcomeSeverity: "success", time: "1:20 PM", weekGate: 3 },
]

export const OB_SETTINGS = [
  { glyph: "tune", label: "Tone", helper: "How Vini writes & sounds in outreach", value: "Warm, concise" },
  { glyph: "language", label: "Languages", helper: "Auto-detects from customer replies", value: "English, Spanish" },
  { glyph: "chat_bubble", label: "Message opener", helper: "First line customers see", value: `"Hi from ${ROOFTOP.name.split(" — ")[0]} Service…"` },
  { glyph: "schedule_send", label: "Send window", helper: "When campaigns are allowed to send", value: "9 AM – 7 PM local" },
  { glyph: "shield", label: "Escalation", helper: "When Vini hands off to a human", value: "Complaints, opt-outs" },
]

// ---------------------------------------------------------------- peer benchmark (redesigned)
// Card-based, not a table: one metric = one card = one headline number = one
// plain-English consequence. Percent metrics get a proportion bar (the scale
// is honest, 0-100). The speed-to-lead metric is a stat-pair instead — its
// during/after gap is a 100x+ multiplier, and a bar at that ratio would just
// be unreadable, not "data-dense." Always shown with BENCHMARK_LABEL so a
// dealer never mistakes peer data for their own.

export interface BenchmarkMetric {
  id: string
  label: string
  glyph: string
  form: "bar" | "stat"
  unit: string
  /** left = today's real situation for a peer dealer; right = what's achievable with Vini. Whichever is the problem gets flagged via `badSide`, since which side is "bad" flips between tracks (after-hours is the gap for Inbound; today's manual state is the gap for Outbound). */
  leftLabel: string
  leftValue: number
  rightLabel: string
  rightValue: number
  badSide: "left" | "right"
  insight: string
}

export const IB_BENCHMARK: BenchmarkMetric[] = [
  {
    id: "connect",
    label: "Calls that connect",
    glyph: "phone_in_talk",
    form: "bar",
    unit: "%",
    leftLabel: "During hours",
    leftValue: 91.4,
    rightLabel: "After hours",
    rightValue: 71.8,
    badSide: "right",
    insight: "Roughly 1 in 5 after-hours phone calls never connect to anyone at all.",
  },
  {
    id: "speed",
    label: "Speed to first reply",
    glyph: "hourglass_bottom",
    form: "stat",
    unit: "min",
    leftLabel: "During hours",
    leftValue: 6.5,
    rightLabel: "After hours",
    rightValue: 812,
    badSide: "right",
    insight: "An after-hours phone lead waits over 13 hours for a reply — most go cold long before then.",
  },
  {
    id: "toappt",
    label: "Calls that become appointments",
    glyph: "event_available",
    form: "bar",
    unit: "%",
    leftLabel: "During hours",
    leftValue: 22.4,
    rightLabel: "After hours",
    rightValue: 3.2,
    badSide: "right",
    insight: "Fewer than 1 in 20 after-hours phone contacts becomes a booked appointment today.",
  },
]

export const OB_BENCHMARK: BenchmarkMetric[] = [
  {
    id: "response",
    label: "Reply rate on outreach",
    glyph: "reply",
    form: "bar",
    unit: "%",
    leftLabel: "Manual, one-off",
    leftValue: 3.1,
    rightLabel: "Systematic (peer benchmark)",
    rightValue: 18,
    badSide: "left",
    insight: "One-off, manual outreach gets a reply about 1 time in 32 — a structured campaign typically does 6× better.",
  },
  {
    id: "coverage",
    label: "Due customers actually reached",
    glyph: "groups",
    form: "bar",
    unit: "%",
    leftLabel: "Manual, today",
    leftValue: 14,
    rightLabel: "With systematic outreach",
    rightValue: 96,
    badSide: "left",
    insight: "Without systematic outreach, roughly 6 in 7 customers who are due for service never get contacted at all.",
  },
  {
    id: "speed2",
    label: "Time to first outreach",
    glyph: "hourglass_bottom",
    form: "stat",
    unit: "days",
    leftLabel: "Manual, today",
    leftValue: 3.5,
    rightLabel: "With Vini",
    rightValue: 0.01,
    badSide: "left",
    insight: "A due-service customer typically waits 3+ days for any outreach at all — if it happens.",
  },
]

export const OPERATING_PRINCIPLES = [
  "Vini complements your team, it does not replace it.",
  "Human advisors always get priority.",
  "Nothing changes for calls or customers your team already has covered.",
]
