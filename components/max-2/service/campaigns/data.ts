/**
 * Service · Campaigns (Intelligent Campaign Audit) — Phase 1 mock.
 * Phase 2 swaps this for a real audit run against the connected DMS/CRM;
 * exported types are the contract, keep them stable.
 *
 * Numbers are kept consistent with the Overview module's Outbound agent card
 * (2/6 campaign types, $95–190K untapped) — same underlying opportunity,
 * viewed here in full instead of as a one-line teaser.
 */

import { ROOFTOP } from "../overview/data"

export { ROOFTOP }

// ---------------------------------------------------------------- value hero

export const CAMPAIGN_VALUE = {
  monthLabel: "this month",
  valueDelivered: 7020,
  roiMultiple: 4.7,
  apptsBooked: 38,
  apptsShown: 27,
  avgRoValue: 260,
  customersReached: 412,
}

// ---------------------------------------------------------------- live campaigns (with reach)

export interface LiveCampaign {
  id: string
  name: string
  cadence: string
  reached: number
  booked: number
  revenue: number
  status: "running" | "scheduled" | "locked"
  note?: string
}

export const LIVE_CAMPAIGNS: LiveCampaign[] = [
  { id: "lc_01", name: "Due & Overdue Service Reminders", cadence: "Recurring", reached: 289, booked: 26, revenue: 4830, status: "running" },
  { id: "lc_02", name: "First-Service Welcome", cadence: "Recurring", reached: 123, booked: 12, revenue: 2190, status: "running" },
]

export const CAMPAIGN_TYPES_ACTIVE = 2
export const CAMPAIGN_TYPES_AVAILABLE = 6

// ---------------------------------------------------------------- audit: connect step

export interface DataSource {
  id: string
  name: string
  sub: string
  badge?: "Integrated" | "Fastest"
  recommended?: boolean
}

export const DATA_SOURCES: DataSource[] = [
  { id: "cdk", name: "CDK Drive", sub: "DMS · service history, repair orders, declined services", badge: "Integrated" },
  { id: "tekion", name: "Tekion", sub: "DMS · full customer & vehicle lifecycle", badge: "Integrated" },
  { id: "xtime", name: "Xtime", sub: "Scheduler · live appointment book" },
  { id: "upload", name: "Upload CRM export", sub: "CSV/XLSX · kia_customers_export.xlsx (10,099 rows)", badge: "Fastest", recommended: true },
  { id: "vinsolutions", name: "VinSolutions", sub: "CRM · leads & contact history" },
  { id: "website", name: "Dealer website", sub: "Auto-detect your live service specials & offers" },
]

// ---------------------------------------------------------------- audit: connect step (no integration yet)
// When a dealer has no DMS/CRM connected and no export ready, the audit can't
// read live systems — the path becomes "request a customer list," not "pick a
// source." Mirrors the Overview module's "No DMS connection? Share your
// export" secondary CTA (data.ts, moduleNarrative) — same fallback, in full.

export interface TemplateColumn {
  field: string
  required: boolean
  note: string
}

export const MANUAL_TEMPLATE_COLUMNS: TemplateColumn[] = [
  { field: "Customer name", required: true, note: "" },
  { field: "Phone or email", required: true, note: "at least one, for outreach" },
  { field: "Vehicle (year/make/model)", required: true, note: "" },
  { field: "VIN", required: false, note: "unlocks recall + declined-service campaigns" },
  { field: "Last service date", required: false, note: "powers due/overdue reminders" },
  { field: "Purchase date", required: false, note: "powers first-service welcome" },
]

export const MANUAL_REQUEST_CHANNELS = ["Email the dealer", "Share an upload link", "Hand off to CSM"] as const

// ---------------------------------------------------------------- audit: analyze step

export const SCAN_STEPS = [
  "Reading 10,099 customer records…",
  "Checking phone & email contactability…",
  "Mapping vehicles and VINs…",
  "Finding customers due for service…",
  "Spotting buyers who never came back for service…",
  "Sizing the revenue opportunity…",
  "Building your campaign recommendations…",
]

export interface ScanFinding {
  id: string
  value: string
  label: string
}

export const SCAN_FINDINGS: ScanFinding[] = [
  { id: "f_total", value: "10,099", label: "customers analyzed" },
  { id: "f_reach", value: "100%", label: "reachable by phone" },
  { id: "f_due", value: "738", label: "due or overdue for service" },
  { id: "f_never", value: "1,195", label: "bought here, never serviced here" },
  { id: "f_competitor", value: "906", label: "drive a competitor brand" },
  { id: "f_opportunity", value: "$95K–190K", label: "revenue opportunity found" },
]

// ---------------------------------------------------------------- audit: campaigns step

export interface CampaignRecommendation {
  id: string
  title: string
  pill: string
  pillTone: "success" | "warning" | "neutral"
  description: string
  roiLabel: string
  roiSub: string
  modeledLow: number
  modeledHigh: number
  defaultSelected: boolean
  locked?: boolean
  lockReason?: string
}

export const CAMPAIGN_RECOMMENDATIONS: CampaignRecommendation[] = [
  {
    id: "cr_due",
    title: "Due & Overdue Service Reminders",
    pill: "Recurring · monthly",
    pillTone: "success",
    description: "738 customers due within 30 days or already overdue. Regenerates every month from your data.",
    roiLabel: "$2.0–4.0K/mo",
    roiSub: "modeled revenue",
    modeledLow: 1976,
    modeledHigh: 3969,
    defaultSelected: true,
  },
  {
    id: "cr_welcome",
    title: "First-Service Welcome",
    pill: "Recurring · new-sales feed",
    pillTone: "success",
    description: "1,195 customers bought a vehicle here but never serviced here — 74.6% of your buyers.",
    roiLabel: "$9.5–19K",
    roiSub: "pool + monthly feed",
    modeledLow: 9500,
    modeledHigh: 19000,
    defaultSelected: false,
  },
  {
    id: "cr_winback",
    title: "Service Win-back",
    pill: "One-time pool",
    pillTone: "warning",
    description: "Customers with no service visit in 9+ months. Offer-led re-engagement.",
    roiLabel: "$18–36K",
    roiSub: "one-time pool",
    modeledLow: 18000,
    modeledHigh: 36000,
    defaultSelected: false,
  },
  {
    id: "cr_ev",
    title: "EV & Hybrid Battery Health",
    pill: "Recurring · biannual",
    pillTone: "success",
    description: "Your EV6, Niro and hybrid owners — a service conversation your competitors aren't having.",
    roiLabel: "$4–8K",
    roiSub: "modeled revenue",
    modeledLow: 4000,
    modeledHigh: 8000,
    defaultSelected: false,
  },
  {
    id: "cr_declined",
    title: "Declined Services Recovery",
    pill: "🔒 Connect DMS to unlock",
    pillTone: "neutral",
    description: "Call back customers who declined recommended work — needs repair-order lines from your DMS.",
    roiLabel: "—",
    roiSub: "unlocks with CDK/Tekion",
    modeledLow: 0,
    modeledHigh: 0,
    defaultSelected: false,
    locked: true,
  },
  {
    id: "cr_recall",
    title: "Open Recall Outreach",
    pill: "🔒 VIN recall feed",
    pillTone: "neutral",
    description: "Highest-ROI campaign type — safety recalls matched to your customers' VINs.",
    roiLabel: "—",
    roiSub: "unlocks with recall data",
    modeledLow: 0,
    modeledHigh: 0,
    defaultSelected: false,
    locked: true,
  },
]

// ---------------------------------------------------------------- audit: go-live step

export const GO_LIVE_CHECKS = [
  "Outbound basic configuration — caller ID, business hours, escalation contact",
  "Compliance — consent basis confirmed, DNC scrub, AI disclosure script approved",
  "Suppression — customers with existing appointments are never contacted",
  "Script review — you approved the agent's voice & wording on a test call",
]

// ---------------------------------------------------------------- audit: results step

export interface ResultKpi {
  value: string
  label: string
  delta: string
}

export const RESULT_KPIS: ResultKpi[] = [
  { value: "412", label: "customers reached", delta: "▲ vs 0 before" },
  { value: "38", label: "appointments booked", delta: "▲ 9.2% of reached" },
  { value: "27", label: "appointments shown", delta: "71% show rate" },
  { value: "$7,020", label: "revenue attributed", delta: "4.7× your agent fee" },
]

export const RESULT_CAMPAIGN_ROWS: LiveCampaign[] = [
  { id: "rc_01", name: "Due & Overdue Reminders", cadence: "Recurring", reached: 289, booked: 26, revenue: 4830, status: "running" },
  { id: "rc_02", name: "First-Service Welcome", cadence: "Recurring", reached: 123, booked: 12, revenue: 2190, status: "running" },
  { id: "rc_03", name: "Win-back pool", cadence: "Scheduled next", reached: 0, booked: 0, revenue: 0, status: "scheduled", note: "starts Aug 1 · 2,400 in queue" },
]

export const MONTHLY_INTELLIGENCE =
  "214 more customers became due for service · 61 new buyers haven't scheduled a first visit · 2 locked campaigns would add a modeled $12–24K."
