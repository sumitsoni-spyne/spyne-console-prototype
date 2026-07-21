/**
 * CSM Cockpit — mock data for the Retention & Expansion prototype.
 * Two independent axes per rooftop: `risk` (needs-help severity) and
 * `opportunity` (upsell/cross-sell, present or not) — never blended into one
 * score. `lifecycle` is a third, separate axis (Training vs Steady-state).
 */

export type RiskLevel = "critical" | "risk" | "stable" | "green"
export type Lifecycle = "training" | "steady"

export interface Agent {
  code: "IB" | "OB"
  roi: number | null
}

export interface Signal {
  label: string
  severity: string
  detail: string
  action: string
}

export interface Opportunity {
  value: number
  label: string
  detail: string
  action: string
}

export interface LogEntry {
  t: string
  n: string
}

export interface Rooftop {
  id: string
  name: string
  meta: string
  agents: Agent[]
  lifecycle: Lifecycle
  risk: RiskLevel | null
  daysSinceContact: number
  trend: number[]
  riskSignals: Signal[]
  opportunity: Opportunity | null
  trainingNote?: string
  log: LogEntry[]
}

export const RISK_LABEL: Record<RiskLevel, string> = {
  critical: "Critical",
  risk: "At Risk",
  stable: "Stable",
  green: "Green",
}

export const INITIAL_ROOFTOPS: Rooftop[] = [
  {
    id: "dtla",
    name: "Honda DTLA",
    meta: "Enterprise · single rooftop · IB only",
    agents: [{ code: "IB", roi: 4.7 }],
    lifecycle: "steady",
    risk: "green",
    daysSinceContact: 4,
    trend: [3.1, 3.6, 3.9, 4.1, 4.3, 4.5, 4.6, 4.7],
    riskSignals: [
      {
        label: "Voicemail/AMD detection gap on carrier lines",
        severity: "Watch",
        detail:
          "June incident: agent missed the voicemail beep on DTLA's real carrier lines, though it worked fine on Spyne test numbers. No voice-regression harness exists yet, so this can recur silently on any prompt change.",
        action: "Confirm with Eng that the carrier-line fix has been validated on DTLA's actual lines, not just test numbers.",
      },
    ],
    opportunity: {
      value: 18000,
      label: "Outbound is completely unsold on a 520-appt/mo account",
      detail:
        "520 Spyne-created appts, 264 shown, $260 revenue per showed appt in the last 30–60 days — all Inbound. Due-service, lost-customer and recall campaigns have never been pitched here.",
      action: "Pitch OB using DTLA's own Inbound numbers as the reference case — same dealer, already-proven agent.",
    },
    log: [{ t: "Jul 18", n: "Monthly check-in — no issues raised, sent June performance summary." }],
  },
  {
    id: "curry",
    name: "Curry Automotive (Brian & Matt)",
    meta: "Enterprise · 2 rooftops · CDK + eLeads · $74.4K ARR",
    agents: [
      { code: "IB", roi: 2.8 },
      { code: "OB", roi: 1.4 },
    ],
    lifecycle: "steady",
    risk: "risk",
    daysSinceContact: 1,
    trend: [1.6, 1.9, 2.0, 2.2, 2.3, 2.5, 2.7, 2.8],
    riskSignals: [
      {
        label: "Committed RO-$ report can't be built yet",
        severity: "At risk",
        detail:
          "OpenTrack's AppointmentAdd API has no creator/employee field, so AI-booked appointments can't be attributed. We committed this report to Brian in writing — the gap is now a trust exposure, not just a backlog item.",
        action: "Get ahead of it with Brian before he asks again: explain the OpenTrack limitation and the Motive-partnership path being worked.",
      },
    ],
    opportunity: {
      value: 300000,
      label: "~$300K MRR expansion opportunity, currently gated by the same blocker",
      detail:
        "Brian's bot-as-employee ask and Matt's per-appointment ROI-parity ask both trace back to the identical OpenTrack gap as the risk above. Fixing the integration doesn't just derisk this account — it unlocks the expansion.",
      action: "Loop this into the XTime/Motive escalation Sanu already owns — one fix serves both the risk and the opportunity.",
    },
    log: [
      { t: "Jul 20", n: "Archit proposed moving today's actionables call to 8:30pm — unconfirmed." },
      { t: "Jul 14", n: "Shared updated console report scope with Subhav." },
    ],
  },
  {
    id: "stillwell",
    name: "Stillwell Ford",
    meta: "Service Inbound · recovering",
    agents: [{ code: "IB", roi: 2.1 }],
    lifecycle: "steady",
    risk: "risk",
    daysSinceContact: 9,
    trend: [2.6, 2.4, 1.8, 1.5, 1.7, 1.9, 2.0, 2.1],
    riskSignals: [
      {
        label: "Recent voice-quality escalation, now resolved",
        severity: "Recovering",
        detail:
          "Agent switched Riley → Emily Carter on 13–14 Jul, latency improved, ticket closed. ROI is climbing back but hasn't recovered to its pre-incident level yet.",
        action: "One more check-in before closing the loop — confirm the dealer has actually noticed the improvement, not just that the metric moved.",
      },
    ],
    opportunity: null,
    log: [
      { t: "Jul 14", n: "Agent swap deployed, latency confirmed improved by Piyush." },
      { t: "Jul 13", n: "Escalation opened by Avinash Jha." },
    ],
  },
  {
    id: "durst",
    name: "Sport Durst VW of Goldsboro",
    meta: "Service Inbound",
    agents: [{ code: "IB", roi: 1.1 }],
    lifecycle: "steady",
    risk: "critical",
    daysSinceContact: 16,
    trend: [1.8, 1.7, 1.5, 1.4, 1.3, 1.2, 1.2, 1.1],
    riskSignals: [
      {
        label: "Low ROI and appointment performance, cause unconfirmed",
        severity: "Critical",
        detail:
          "Flagged in the rooftop-level Green tracker. ROI has been declining for 8 straight weeks with no single obvious cause yet.",
        action: "Ask Lakshya to listen to a sample of calls directly — call-level root-causing isn't automatable yet, so this needs a human pass.",
      },
    ],
    opportunity: null,
    log: [],
  },
  {
    id: "kia",
    name: "World Car Kia South",
    meta: "Service Outbound · non-integrated (manual data)",
    agents: [{ code: "OB", roi: 2.4 }],
    lifecycle: "steady",
    risk: "stable",
    daysSinceContact: 6,
    trend: [1.9, 2.0, 2.1, 2.2, 2.3, 2.3, 2.4, 2.4],
    riskSignals: [],
    opportunity: {
      value: 95000,
      label: "$95K–190K de-duplicated opportunity identified, mostly one-time",
      detail:
        "10,099-record CRM export: 738 due/overdue, 1,195 bought-never-serviced. But only $2–4K/mo is naturally recurring — the rest is a burst from a 77-day-stale snapshot, not a repeat motion yet.",
      action: "Sell the burst now (real, provable $), and separately pitch a recurring data feed so this doesn't need a fresh CRM export every time.",
    },
    log: [{ t: "Jul 17", n: "Kia data audit validated — see de-duplication guardrail before quoting any $ figure." }],
  },
  {
    id: "fidelity",
    name: "Fidelity",
    meta: "Service Inbound · Training, Week 2 of 4",
    agents: [{ code: "IB", roi: null }],
    lifecycle: "training",
    risk: null,
    daysSinceContact: 2,
    trend: [0, 0, 0, 0.4, 0.6, 0.8, 0.9, 1.0],
    riskSignals: [],
    opportunity: null,
    trainingNote:
      "On track for Week 2 — after-hours safety net live, confidence/triage stage next. Testing must happen during Fidelity's working hours (~8pm IST).",
    log: [{ t: "Jul 19", n: "Week 1 review — after-hours coverage confirmed live." }],
  },
  {
    id: "heiser",
    name: "Heiser Chevrolet (PBS)",
    meta: "Service Inbound · PBS scheduler integration",
    agents: [{ code: "IB", roi: 1.9 }],
    lifecycle: "steady",
    risk: "critical",
    daysSinceContact: 2,
    trend: [1.4, 1.5, 1.6, 1.7, 1.8, 1.8, 1.9, 1.9],
    riskSignals: [
      {
        label: "Can't book appointments on days the dealership is open",
        severity: "Critical",
        detail:
          "Saturday-booking bug in UAT — unclear whether skillCode is even the right shop key. This is the exact expansion opportunity Amit escalated; a live bug on the deal we're trying to win.",
        action: "Push Ankit Singh for a fix ETA today, not just \"pushed to UAT\" — Ritika is relaying status straight to the client.",
      },
    ],
    opportunity: {
      value: 40000,
      label: "Heiser Group expansion, blocked on the same booking bug",
      detail: "The Saturday-booking failure isn't just a defect — it's the one thing standing between \"pending\" and \"expand.\"",
      action: "Don't pitch expansion until the booking bug is confirmed fixed — leading with it now would burn trust.",
    },
    log: [
      { t: "Jul 15", n: "8 finalized opcodes pushed to UAT." },
      { t: "Jul 14", n: "Kickoff: Sumit, Ashutosh, Ankit Singh, Ritika." },
    ],
  },
  {
    id: "toronto",
    name: "Toronto Honda",
    meta: "Service · Canadian rooftop",
    agents: [
      { code: "IB", roi: 3.4 },
      { code: "OB", roi: 2.6 },
    ],
    lifecycle: "steady",
    risk: "stable",
    daysSinceContact: 11,
    trend: [3.0, 3.1, 3.2, 3.3, 3.3, 3.4, 3.4, 3.4],
    riskSignals: [],
    opportunity: {
      value: 60000,
      label: "Expansion blocked by a market gap, not a product gap",
      detail: "No Canadian equivalent of branded caller-ID/CNAM exists yet. Sanu is already sourcing Canadian partners — this one isn't ours to fix alone.",
      action: "No action needed from you yet — track Sanu's partner search, don't duplicate outreach.",
    },
    log: [{ t: "Jul 21", n: "Sanu identified candidate Canadian CNAM partners." }],
  },
]

export function priorityScore(r: Rooftop): number {
  const riskWeight: Record<string, number> = { critical: 100, risk: 55, stable: 15, green: 5 }
  const w = r.risk ? riskWeight[r.risk] ?? 20 : 20
  const staleness = Math.min(r.daysSinceContact, 20) * 2
  const oppWeight = r.opportunity ? Math.min(r.opportunity.value, 300000) / 6000 : 0
  return w + staleness + oppWeight
}

export function fmtMoney(v: number): string {
  if (v >= 1000) return `$${Math.round(v / 1000)}K`
  return `$${v}`
}
