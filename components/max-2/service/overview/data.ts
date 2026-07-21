/**
 * Service Overview (status board) — Phase 1 mock.
 * Phase 2 swaps this module for a GET /api/service/overview endpoint;
 * the exported types are the contract, keep them stable.
 *
 * All timestamps are ISO strings; format ONLY via fmtRooftopTime/fmtRooftopDay
 * so everything renders in the rooftop's timezone, never the server's.
 */

export interface RooftopConfig {
  rooftopId: string
  name: string
  timezone: string
}

export const ROOFTOP: RooftopConfig = {
  rooftopId: "rt_apex_main",
  name: "Apex Auto Group — Main",
  timezone: "America/Chicago",
}

export function fmtRooftopTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: ROOFTOP.timezone,
  }).format(new Date(iso))
}

export function fmtRooftopDay(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: ROOFTOP.timezone,
  }).format(new Date(iso))
}

/** Today's date parts in the ROOFTOP timezone (not the machine's). */
function rooftopDateParts(): { y: string; m: string; d: string } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: ROOFTOP.timezone,
  }).formatToParts(new Date())
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ""
  return { y: get("year"), m: get("month"), d: get("day") }
}

/**
 * ISO for "today at H:MM" IN THE ROOFTOP TIMEZONE, so the board reads naturally
 * regardless of where the dev machine runs. Mock-only: uses CDT (-05:00);
 * real data arrives as true ISO timestamps and doesn't need this.
 */
function todayAt(hour: number, minute = 0): string {
  const { y, m, d } = rooftopDateParts()
  const hh = String(hour).padStart(2, "0")
  const mm = String(minute).padStart(2, "0")
  return new Date(`${y}-${m}-${d}T${hh}:${mm}:00-05:00`).toISOString()
}

// ---------------------------------------------------------------- agent health

export interface AgentHealth {
  agentId: "service_ib" | "service_ob"
  direction: "Inbound" | "Outbound"
  status: "up" | "degraded" | "down"
  callsToday: number
  lastCallAt: string
  degradedReason?: string
}

export const AGENT_HEALTH: AgentHealth[] = [
  {
    agentId: "service_ib",
    direction: "Inbound",
    status: "up",
    callsToday: 47,
    lastCallAt: new Date(Date.now() - 4 * 60_000).toISOString(),
  },
  {
    agentId: "service_ob",
    direction: "Outbound",
    status: "degraded",
    callsToday: 12,
    lastCallAt: new Date(Date.now() - 68 * 60_000).toISOString(),
    degradedReason: "Scheduler API slow (xTime) — bookings retried, 3 pending confirmation",
  },
]

// ---------------------------------------------------------------- agent modules (foundation)
// Each agent is a pluggable MODULE that renders by its own lifecycle STATE and
// ENTITLEMENT. Inbound leads with COVERAGE + TRUST (the activation problem);
// Outbound leads with OPPORTUNITY + ROI (the capability problem). Adding a
// future agent (e.g. Recall) is one more entry — no re-architecture.

export type ModuleDirection = "Inbound" | "Outbound" | "Recall"
export type AgentState = "not_live" | "early" | "performing" | "green"

export interface AgentModuleData {
  agentId: string
  direction: ModuleDirection
  entitled: boolean
  health: "up" | "degraded" | "down"
  callsToday: number
  lastCallAt: string
  degradedReason?: string
  /** Inbound coverage/trust metrics */
  ib?: { afterHoursCaptured: number; resolvedPct: number; callsHandled: number }
  /** Outbound opportunity/ROI metrics */
  ob?: { typesActive: number; typesAvailable: number; untappedLow: number; untappedHigh: number; apptsPerRooftop: number }
  /** upsell copy shown when a module is not entitled (a future agent) */
  teaser?: { headline: string; sub: string }
}

export const SERVICE_AGENTS: AgentModuleData[] = [
  {
    agentId: "service_ib",
    direction: "Inbound",
    entitled: true,
    health: "up",
    callsToday: 47,
    lastCallAt: new Date(Date.now() - 4 * 60_000).toISOString(),
    ib: { afterHoursCaptured: 214, resolvedPct: 83, callsHandled: 1130 },
  },
  {
    agentId: "service_ob",
    direction: "Outbound",
    entitled: true,
    health: "degraded",
    callsToday: 12,
    lastCallAt: new Date(Date.now() - 68 * 60_000).toISOString(),
    degradedReason: "Scheduler slow (xTime) — we're on it, bookings auto-retrying. Nothing for you to do.",
    ob: { typesActive: 2, typesAvailable: 6, untappedLow: 95000, untappedHigh: 190000, apptsPerRooftop: 1.2 },
  },
  {
    agentId: "service_recall",
    direction: "Recall",
    entitled: false,
    health: "down",
    callsToday: 0,
    lastCallAt: new Date().toISOString(),
    teaser: {
      headline: "Add a Recall agent",
      sub: "VIN-matched safety recalls — the highest-ROI outreach. Same console, one more module.",
    },
  },
]

/**
 * The state-ladder, in code: lead + primary CTA + an optional secondary path
 * per (direction, state). The secondary carries the low-commitment on-ramp:
 * IB overflow-before-24×7; OB manual-data path when no DMS is connected.
 */
export interface ModuleNarrative {
  lead: string
  cta: string | null
  ctaTarget: string
  secondary?: { label: string; target: string }
}
export function moduleNarrative(
  direction: ModuleDirection,
  state: AgentState,
  ob?: AgentModuleData["ob"],
): ModuleNarrative {
  if (direction === "Inbound") {
    if (state === "not_live") return { lead: "Ready to turn on — start answering every call, even after hours.", cta: "Activate inbound", ctaTarget: "Conversations" }
    if (state === "early") return { lead: "Answering calls now — here's the proof it's handling them well.", cta: "Review call quality", ctaTarget: "Conversations" }
    if (state === "performing") return { lead: "Live during office hours. The biggest win left is going 24×7.", cta: "Go 24×7", ctaTarget: "Conversations", secondary: { label: "Not ready? Turn on overflow first", target: "Conversations" } }
    return { lead: "Full coverage, trusted — handling calls around the clock.", cta: null, ctaTarget: "Conversations" }
  }
  // Outbound (and any future dialer-style agent)
  if (state === "not_live") return { lead: "Run a data audit to see the campaigns your customer data supports.", cta: "Run Campaign Audit", ctaTarget: "Campaigns", secondary: { label: "No DMS connection? Share your export", target: "Campaigns" } }
  if (state === "early") return { lead: "First campaign running. Your data supports more.", cta: "Activate more campaigns", ctaTarget: "Campaigns", secondary: { label: "No DMS connection? Share your export", target: "Campaigns" } }
  if (state === "performing") return { lead: `Running ${ob?.typesActive ?? 0} of ${ob?.typesAvailable ?? 0} campaign types — more opportunity is sitting in your data.`, cta: "Activate more campaigns", ctaTarget: "Campaigns", secondary: { label: "No DMS connection? Share your export", target: "Campaigns" } }
  return { lead: "Green at 3×+ ROI. Unlock additional campaign types to grow further.", cta: "Unlock more campaigns", ctaTarget: "Campaigns" }
}

// ---------------------------------------------------------------- today board

export type AppointmentStatus = "confirmed" | "at_risk" | "no_show" | "completed"

export interface AppointmentToday {
  id: string
  customerName: string
  time: string // ISO
  advisor: string
  status: AppointmentStatus
  vehicle: string
}

export const APPOINTMENTS_TODAY: AppointmentToday[] = [
  { id: "apt_01", customerName: "Marcus Webb", time: todayAt(8, 30), advisor: "K. Shah", status: "completed", vehicle: "2021 F-150" },
  { id: "apt_02", customerName: "Dana Ellison", time: todayAt(9, 15), advisor: "L. Diaz", status: "completed", vehicle: "2019 CR-V" },
  { id: "apt_03", customerName: "Priya Nair", time: todayAt(11, 0), advisor: "K. Shah", status: "no_show", vehicle: "2022 Civic" },
  { id: "apt_04", customerName: "Tom Herrera", time: todayAt(13, 30), advisor: "L. Diaz", status: "confirmed", vehicle: "2020 Silverado" },
  { id: "apt_05", customerName: "Alicia Fontaine", time: todayAt(14, 0), advisor: "M. Okafor", status: "at_risk", vehicle: "2023 Tucson" },
  { id: "apt_06", customerName: "Gerald Boyd", time: todayAt(15, 15), advisor: "K. Shah", status: "confirmed", vehicle: "2018 RAV4" },
  { id: "apt_07", customerName: "Sophie Tran", time: todayAt(16, 0), advisor: "M. Okafor", status: "at_risk", vehicle: "2021 Elantra" },
  { id: "apt_08", customerName: "Ray Delgado", time: todayAt(17, 30), advisor: "L. Diaz", status: "confirmed", vehicle: "2022 Tacoma" },
]

// ---------------------------------------------------------------- SLA callbacks

export interface CallbackDue {
  id: string
  customerName: string
  intent: string
  dueAt: string // ISO
  slaMinutes: number
  ageMinutes: number
  overdue: boolean
  sourceConversationId: string
}

export const CALLBACKS_DUE: CallbackDue[] = [
  { id: "cb_01", customerName: "Priya Nair", intent: "Reschedule missed appointment", dueAt: todayAt(11, 30), slaMinutes: 30, ageMinutes: 95, overdue: true, sourceConversationId: "conv_priya_1" },
  { id: "cb_02", customerName: "Hank Sorensen", intent: "Warranty coverage question", dueAt: todayAt(12, 0), slaMinutes: 60, ageMinutes: 70, overdue: true, sourceConversationId: "conv_hank_1" },
  { id: "cb_03", customerName: "Alicia Fontaine", intent: "Confirm 2:00 PM appointment", dueAt: todayAt(13, 0), slaMinutes: 30, ageMinutes: 40, overdue: true, sourceConversationId: "conv_alicia_1" },
  { id: "cb_04", customerName: "Wanda Liu", intent: "Recall parts availability", dueAt: todayAt(16, 30), slaMinutes: 120, ageMinutes: 15, overdue: false, sourceConversationId: "conv_wanda_1" },
  { id: "cb_05", customerName: "Omar Reyes", intent: "Quote follow-up — brake pads", dueAt: todayAt(17, 0), slaMinutes: 120, ageMinutes: 5, overdue: false, sourceConversationId: "conv_omar_1" },
]

// ---------------------------------------------------------------- deltas

export interface DeltaMetric {
  key: string
  label: string
  glyph: string
  today: number
  yesterday: number
  last7Avg: number
}

export const DELTAS: DeltaMetric[] = [
  { key: "calls", label: "Calls handled", glyph: "call", today: 59, yesterday: 54, last7Avg: 51 },
  { key: "appts", label: "Appointments booked", glyph: "event_available", today: 9, yesterday: 7, last7Avg: 8 },
  { key: "resolved", label: "Resolved without human", glyph: "task_alt", today: 44, yesterday: 42, last7Avg: 39 },
  { key: "callbacks", label: "Callbacks created", glyph: "phone_callback", today: 5, yesterday: 8, last7Avg: 6 },
]

// ---------------------------------------------------------------- campaigns

export interface ActiveCampaign {
  id: string
  name: string
  type: "Recall" | "Due maintenance" | "Service specials" | "Lost service" | "CSI"
  sentToday: number
  responses: number
  status: "running" | "paused"
}

export const ACTIVE_CAMPAIGNS: ActiveCampaign[] = [
  { id: "cmp_01", name: "Airbag recall — Q3 wave", type: "Recall", sentToday: 86, responses: 14, status: "running" },
  { id: "cmp_02", name: "5k-mile service due", type: "Due maintenance", sentToday: 120, responses: 22, status: "running" },
  { id: "cmp_03", name: "Winter tire special", type: "Service specials", sentToday: 0, responses: 0, status: "paused" },
]

// ---------------------------------------------------------------- needs attention

import type { Severity } from "@/components/max-2/sales/console-v2/shared"

export interface AttentionItem {
  id: string
  severity: Severity
  glyph: string
  title: string
  detail: string
  ctaLabel: string
  linkTarget: "Action Items" | "Conversations"
  refId: string
}

// Needs You Today = only items a human must act on today. Agent self-healing
// (already reassured on its own agent card) and positive/FYI metrics (already
// surfaced in "Today vs. usual") do NOT belong here — mixing them in trains
// dealers to ignore the badge count.
export const ATTENTION_ITEMS: AttentionItem[] = [
  {
    id: "att_01",
    severity: "danger",
    glyph: "phone_callback",
    title: "Priya Nair — 95 min overdue",
    detail: "Oldest of 3 callbacks past SLA",
    ctaLabel: "Call Priya Nair",
    linkTarget: "Action Items",
    refId: "cb_01",
  },
  {
    id: "att_03",
    severity: "warning",
    glyph: "event_busy",
    title: "2 appointments unconfirmed for today",
    detail: "No reply yet — risk of no-show",
    ctaLabel: "Send reminder",
    linkTarget: "Conversations",
    refId: "cust_alicia",
  },
]

// ---------------------------------------------------------------- value / ROI module
// Tiered value communication (retention lever): never show a weak multiple.
// Tier rules: proving = roiMultiple >= 3 · building = revenue exists but < 3x
// · early = little/no attributed revenue yet. Phase 2: computed from ClickHouse
// (meetings rows x show rate x avg RO value vs MRR).

export type ValueTier = "proving" | "building" | "early"

export interface ValueSnapshot {
  monthLabel: string
  mrr: number
  apptsBooked: number
  apptsShown: number
  avgRoValue: number
  revenueAttributed: number
  roiMultiple: number
  deltaVsLastMonthPct: number
  afterHoursCalls: number
  callsHandled: number
  minutesSaved: number
}

export function valueTier(v: ValueSnapshot): ValueTier {
  if (v.roiMultiple >= 3) return "proving"
  // Revenue framing only once clearly past break-even — a dealer hovering at
  // 1x reads "you barely cover your cost", which argues for churn, not against.
  if (v.roiMultiple >= 1.5) return "building"
  return "early"
}

/** Mock snapshots — one per tier so the modular behavior can be demoed. */
export const VALUE_SNAPSHOTS: Record<ValueTier, ValueSnapshot> = {
  proving: {
    monthLabel: "this month",
    mrr: 800,
    apptsBooked: 142,
    apptsShown: 98,
    avgRoValue: 260,
    revenueAttributed: 25480,
    roiMultiple: 4.6,
    deltaVsLastMonthPct: 12,
    afterHoursCalls: 214,
    callsHandled: 1130,
    minutesSaved: 3240,
  },
  building: {
    monthLabel: "this month",
    mrr: 800,
    apptsBooked: 41,
    apptsShown: 26,
    avgRoValue: 240,
    revenueAttributed: 6240,
    roiMultiple: 1.8,
    deltaVsLastMonthPct: 23,
    afterHoursCalls: 88,
    callsHandled: 412,
    minutesSaved: 1150,
  },
  early: {
    monthLabel: "so far",
    mrr: 800,
    apptsBooked: 9,
    apptsShown: 4,
    avgRoValue: 230,
    revenueAttributed: 920,
    roiMultiple: 0.6,
    deltaVsLastMonthPct: 0,
    afterHoursCalls: 19,
    callsHandled: 47,
    minutesSaved: 160,
  },
}
