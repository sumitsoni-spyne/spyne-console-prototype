"use client"

/**
 * Service · Training Mode — the pre-console onboarding ramp. Owns its own
 * mini shell (sidebar nav + progress tracker) inside the Service tab's main
 * content slot. Modular: a dealer's `dealerPackage` determines whether
 * Inbound, Outbound, or both tracks are active — each runs its own
 * independent week ladder. At full graduation (every active track at Week
 * 4) it hands off through an overlay into the real Service console — see
 * Console.tsx's `serviceMode` state for the seam.
 */

import { useState } from "react"
import { MaterialSymbol } from "@/components/max-2/material-symbol"
import { SectionLabel, EmptyState, SEVERITY, type Severity } from "@/components/max-2/sales/console-v2/shared"
import {
  ROOFTOP,
  TRACK_META,
  BENCHMARK_LABEL,
  IB_WEEK_PLAN,
  OB_WEEK_PLAN,
  IB_DAY0_COST,
  OB_DAY0_COST,
  IB_OVERFLOW_COST,
  IB_LIVE_KPIS,
  OB_LIVE_KPIS,
  IB_IMPACT_THIS_WEEK,
  OB_IMPACT_THIS_WEEK,
  IB_BEFORE_AFTER_ROWS,
  OB_BEFORE_AFTER_ROWS,
  IB_OVERFLOW_WEEK3,
  OB_EXPANSION_WEEK3,
  IB_PARITY_WEEK4,
  OB_PARITY_WEEK4,
  IB_LIVE_FEED,
  OB_LIVE_FEED,
  IB_SETTINGS,
  OB_SETTINGS,
  IB_BENCHMARK,
  OB_BENCHMARK,
  OPERATING_PRINCIPLES,
  type Track,
  type TrainingWeek,
  type WeekPlan,
  type BenchmarkMetric,
} from "./data"

function Card({ children, className = "", style = {} }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`rounded-xl p-4 ${className}`} style={{ background: "var(--spyne-surface)", border: "1px solid var(--spyne-border)", ...style }}>
      {children}
    </div>
  )
}

function Pill({ severity, children }: { severity: Severity; children: React.ReactNode }) {
  const t = SEVERITY[severity]
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: t.fill, color: t.ink, border: `1px solid ${t.border}` }}>
      {children}
    </span>
  )
}

const TRAINING_TABS = [
  { id: "home", label: "Home", glyph: "home" },
  { id: "journey", label: "Journey", glyph: "steps" },
  { id: "dashboard", label: "Dashboard", glyph: "grid_view" },
  { id: "calls", label: "Live activity", glyph: "monitoring" },
  { id: "settings", label: "Settings", glyph: "settings" },
] as const
type TrainingTab = (typeof TRAINING_TABS)[number]["id"]

// ---------------------------------------------------------------- shared bits

function ProgressFooter({ track, week }: { track: Track; week: TrainingWeek }) {
  const plan = track === "inbound" ? IB_WEEK_PLAN : OB_WEEK_PLAN
  return (
    <div className="flex flex-col gap-2.5 rounded-xl p-3" style={{ background: "var(--spyne-page-bg)", border: "1px solid var(--spyne-border)" }}>
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
          {TRACK_META[track].label} onboarding
        </span>
        {week > 0 ? <Pill severity="brand">Week {week} of 4</Pill> : <Pill severity="warning">Not started</Pill>}
      </div>
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((seg) => (
          <span key={seg} className="h-[5px] flex-1 rounded-full" style={{ background: seg <= week ? "var(--spyne-primary)" : "var(--spyne-border)" }} />
        ))}
      </div>
      <div className="text-[11.5px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
        {week === 0 ? `Turn on ${track === "inbound" ? "after-hours" : "first campaign"}` : plan[Math.min(week, 4) - 1].title}
      </div>
    </div>
  )
}

/** Redesigned peer-benchmark card — one metric, one headline, one plain-English consequence. Never a raw table. Whichever side is the problem (`badSide`) always renders in danger color, regardless of whether that's the left or right value — this flips between tracks (after-hours is the gap for Inbound; today's manual state is the gap for Outbound). */
function BenchmarkCard({ m }: { m: BenchmarkMetric }) {
  const badValue = m.badSide === "left" ? m.leftValue : m.rightValue
  const goodValue = m.badSide === "left" ? m.rightValue : m.leftValue
  const badLabel = m.badSide === "left" ? m.leftLabel : m.rightLabel
  const goodLabel = m.badSide === "left" ? m.rightLabel : m.leftLabel
  const multiplier = m.form === "stat" ? Math.round(Math.max(badValue, goodValue) / Math.max(Math.min(badValue, goodValue), 0.01)) : null

  return (
    <Card>
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: "var(--spyne-page-bg)", color: "var(--spyne-text-secondary)" }}>
          <MaterialSymbol name={m.glyph} size={16} />
        </span>
        <span className="text-[12.5px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>{m.label}</span>
      </div>

      {m.form === "bar" ? (
        <div className="mt-3 flex flex-col gap-2">
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px]"><span style={{ color: "var(--spyne-text-muted)" }}>{goodLabel}</span><span className="font-bold tabular-nums" style={{ color: "var(--spyne-text-primary)" }}>{goodValue}{m.unit}</span></div>
            <div className="h-2 overflow-hidden rounded-full" style={{ background: "var(--spyne-page-bg)" }}><div className="h-full rounded-full" style={{ width: `${Math.min(100, goodValue)}%`, background: "var(--spyne-text-muted)" }} /></div>
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px]"><span style={{ color: "var(--spyne-danger-text)", fontWeight: 600 }}>{badLabel}</span><span className="font-bold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>{badValue}{m.unit}</span></div>
            <div className="h-2 overflow-hidden rounded-full" style={{ background: "var(--spyne-danger-subtle)" }}><div className="h-full rounded-full" style={{ width: `${Math.min(100, badValue)}%`, background: "var(--spyne-danger-text)" }} /></div>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex items-end gap-3">
          <div>
            <div className="text-[20px] font-extrabold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>{badValue}{m.unit}</div>
            <div className="text-[10.5px]" style={{ color: "var(--spyne-text-muted)" }}>{badLabel.toLowerCase()}</div>
          </div>
          <div className="pb-1 text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>vs</div>
          <div className="pb-0.5">
            <div className="text-[14px] font-bold tabular-nums" style={{ color: "var(--spyne-text-secondary)" }}>{goodValue}{m.unit}</div>
            <div className="text-[10.5px]" style={{ color: "var(--spyne-text-muted)" }}>{goodLabel.toLowerCase()}</div>
          </div>
          {multiplier && multiplier > 1 && <Pill severity="danger">{multiplier}× {m.id === "speed" || m.id === "speed2" ? "slower" : "gap"}</Pill>}
        </div>
      )}

      <p className="mt-3 text-[12px]" style={{ color: "var(--spyne-text-secondary)" }}>{m.insight}</p>
    </Card>
  )
}

function BenchmarkSection({ metrics }: { metrics: BenchmarkMetric[] }) {
  return (
    <div>
      <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: "var(--spyne-warning-subtle)", color: "var(--spyne-warning-ink)" }}>
        <MaterialSymbol name="query_stats" size={13} />
        {BENCHMARK_LABEL}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {metrics.map((m) => (
          <BenchmarkCard key={m.id} m={m} />
        ))}
      </div>
    </div>
  )
}

/** Track switcher — only rendered when the dealer takes both tracks; a single-track dealer never sees a toggle for a track they don't have. */
function TrackSwitcher({ active, onChange }: { active: Track; onChange: (t: Track) => void }) {
  return (
    <div className="mb-4 inline-flex rounded-lg p-1" style={{ background: "var(--spyne-page-bg)", border: "1px solid var(--spyne-border)" }}>
      {(["inbound", "outbound"] as Track[]).map((t) => (
        <button
          key={t}
          className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-semibold"
          style={{ background: active === t ? "var(--spyne-surface)" : "transparent", color: active === t ? "var(--spyne-primary)" : "var(--spyne-text-muted)", border: "none", cursor: "pointer", boxShadow: active === t ? "0 1px 2px rgba(0,0,0,.08)" : "none" }}
          onClick={() => onChange(t)}
        >
          <MaterialSymbol name={TRACK_META[t].glyph} size={15} />
          {TRACK_META[t].label}
        </button>
      ))}
    </div>
  )
}

function DayBar({ openPct }: { openPct: number }) {
  return (
    <div>
      <div className="flex h-3.5 overflow-hidden rounded-full border" style={{ borderColor: "var(--spyne-border)" }}>
        <span style={{ flex: `0 0 ${openPct}%`, background: "var(--spyne-primary-soft)" }} />
        <span className="flex-1" style={{ background: "repeating-linear-gradient(45deg, var(--spyne-danger-subtle), var(--spyne-danger-subtle) 5px, transparent 5px, transparent 10px)" }} />
      </div>
      <div className="mt-1 flex justify-between text-[10px]" style={{ color: "var(--spyne-text-muted)" }}>
        <span>Open</span>
        <span style={{ color: "var(--spyne-danger-text)", fontWeight: 600 }}>Closed — uncovered</span>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- screens (track-aware)

function HomeScreen({ track, week, dmsConnected, onGoAhead, onGoto }: { track: Track; week: TrainingWeek; dmsConnected: boolean; onGoAhead: () => void; onGoto: (t: TrainingTab) => void }) {
  const live = week > 0
  const dealerName = ROOFTOP.name.split(" — ")[0]
  const plan = track === "inbound" ? IB_WEEK_PLAN : OB_WEEK_PLAN
  const kpis = track === "inbound" ? IB_LIVE_KPIS : OB_LIVE_KPIS
  const benchmark = track === "inbound" ? IB_BENCHMARK : OB_BENCHMARK
  const impact = track === "inbound" ? IB_IMPACT_THIS_WEEK : OB_IMPACT_THIS_WEEK
  const readyForNext = week === 2

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 rounded-2xl p-5 sm:grid-cols-[1.3fr_1fr]" style={{ background: "var(--spyne-surface)", border: "1px solid var(--spyne-border)" }}>
        <div className="flex items-center gap-5">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full" style={{ background: "radial-gradient(120% 120% at 30% 25%, var(--spyne-primary-soft), var(--spyne-surface))" }}>
            <MaterialSymbol name={track === "inbound" ? "support_agent" : "campaign"} size={40} />
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-bold tracking-wide text-white" style={{ background: "var(--spyne-primary)" }}>NEW HIRE</span>
          </div>
          <div>
            {live ? <Pill severity="brand">Week {week} of 4 · Live</Pill> : <Pill severity="warning">Ready to start</Pill>}
            <h1 className="mt-3 text-[20px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>
              Meet your new {TRACK_META[track].roleLine}: Vini
            </h1>
            <p className="mt-1 text-[13px]" style={{ color: "var(--spyne-text-muted)" }}>Learning {dealerName} Service</p>
            <button className="mt-3 rounded-lg px-3 py-1.5 text-[12.5px] font-semibold" style={{ background: "var(--spyne-surface)", color: "var(--spyne-text-secondary)", border: "1px solid var(--spyne-border)", cursor: "pointer" }} onClick={() => onGoto("settings")}>
              Configure agent
            </button>
          </div>
        </div>

        <div className="rounded-xl p-3.5" style={{ background: "var(--spyne-page-bg)", border: "1px solid var(--spyne-border)" }}>
          <div className="mb-2 text-[10px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>The 4-week journey</div>
          <div className="flex flex-col gap-2">
            {plan.map((w) => {
              const state = w.week < week ? "done" : w.week === week ? "cur" : "up"
              return (
                <div key={w.week} className="flex cursor-pointer items-center gap-2.5" onClick={() => onGoto("journey")}>
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9.5px] font-bold" style={{ background: state === "done" ? "var(--spyne-text-primary)" : state === "cur" ? "var(--spyne-primary)" : "var(--spyne-surface)", color: state === "up" ? "var(--spyne-text-muted)" : "#fff", border: state === "up" ? "1px solid var(--spyne-border)" : "none" }}>{w.week}</span>
                  <span className="flex-1 text-[12px] font-semibold" style={{ color: state === "cur" ? "var(--spyne-primary)" : state === "up" ? "var(--spyne-text-muted)" : "var(--spyne-text-primary)" }}>Wk {w.week} · {w.title.split(" ")[0]}</span>
                  <span className="text-[10.5px]" style={{ color: state === "cur" ? "var(--spyne-primary)" : "var(--spyne-text-muted)" }}>{state === "cur" ? "NOW" : w.dateLabel}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {readyForNext && (
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl sm:grid-cols-2" style={{ border: "1px solid var(--spyne-primary)" }}>
          <div className="p-5">
            <div className="text-[10.5px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-primary)" }}>Ready for the next step</div>
            <h3 className="mt-2 text-[17px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>{plan[2].title}</h3>
            <p className="mt-1.5 text-[13px]" style={{ color: "var(--spyne-text-secondary)" }}>{plan[2].summary}</p>
            <button className="mt-4 rounded-lg px-4 py-2.5 text-[14px] font-semibold text-white" style={{ background: "var(--spyne-primary)", cursor: "pointer", border: "none" }} onClick={onGoAhead}>
              {track === "inbound" ? "Turn on daytime overflow" : "Expand campaign reach"}
            </button>
          </div>
          <div className="p-5" style={{ background: "var(--spyne-page-bg)" }}>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: "var(--spyne-warning-subtle)", color: "var(--spyne-warning-ink)" }}>
              <MaterialSymbol name="query_stats" size={12} />Estimated
            </div>
            {track === "inbound" ? (
              <>
                <div className="flex items-center gap-2.5 border-b py-2" style={{ borderColor: "var(--spyne-border)" }}><span className="text-[16px] font-extrabold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>{IB_OVERFLOW_COST.callsToVoicemailPerDay} calls/day</span><span className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>to voicemail during the rush</span></div>
                <div className="flex items-center gap-2.5 py-2"><span className="text-[16px] font-extrabold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>~{IB_OVERFLOW_COST.apptsLostPerBusyDay}</span><span className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>appointments lost per busy day</span></div>
              </>
            ) : (
              <div className="flex items-center gap-2.5 py-2"><span className="text-[16px] font-extrabold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>{OB_EXPANSION_WEEK3.before.apptsPerWeek} vs {OB_EXPANSION_WEEK3.after.apptsPerWeek}</span><span className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>appts/week, 1 vs 2 campaign types</span></div>
            )}
          </div>
        </div>
      )}

      {live ? (
        <div>
          <div className="mb-2.5 text-[15px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Your service performance <span className="text-[12px] font-medium" style={{ color: "var(--spyne-text-muted)" }}>· Last 30 days</span></div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {Object.entries(kpis).filter(([k]) => !k.endsWith("Delta")).map(([k, v]) => {
              const deltaKey = `${k}Delta` as keyof typeof kpis
              const label = k === "pickupRate" ? "Pickup rate" : k === "sendRate" ? "Send rate" : k === "responseTime" ? "Response time" : k === "responseRate" ? "Response rate" : "Booking rate"
              return (
                <Card key={k} className="flex items-center justify-between">
                  <div className="text-[11px] font-medium uppercase" style={{ color: "var(--spyne-text-muted)" }}>{label}</div>
                  <div className="text-right">
                    <div className="text-[22px] font-bold tabular-nums">{v as string}</div>
                    <div className="text-[11px] font-semibold" style={{ color: "var(--spyne-success-text)" }}>{kpis[deltaKey] as string}</div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl sm:grid-cols-2" style={{ border: "1px solid var(--spyne-border)" }}>
          <div className="p-5">
            <div className="text-[10.5px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-danger-text)" }}>Action needed</div>
            <h3 className="mt-2 text-[16px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>
              {track === "inbound" ? "Turn on after-hours to start Week 1" : "Activate your first campaign to start Week 1"}
            </h3>
            <p className="mt-1.5 text-[13px]" style={{ color: "var(--spyne-text-secondary)" }}>
              {track === "inbound"
                ? "You close in the evening, but service leads keep arriving after that. Right now they wait hours for a reply, and most go cold by morning."
                : "Customers become due for service every day, but without systematic outreach most never hear from you until they're long overdue."}
            </p>
            <button className="mt-4 rounded-lg px-4 py-2.5 text-[14px] font-semibold text-white" style={{ background: "var(--spyne-primary)", cursor: "pointer", border: "none" }} onClick={onGoAhead}>
              {track === "inbound" ? "Turn on after-hours answering" : "Activate first campaign"}
            </button>
          </div>
          <div className="p-5" style={{ background: "var(--spyne-page-bg)" }}>
            {/* FIX (2026-07-21): before any connection exists we cannot know THIS
                dealer's real last-night numbers — this is peer-benchmark data,
                labeled as such, not a claim of live telemetry. */}
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: "var(--spyne-warning-subtle)", color: "var(--spyne-warning-ink)" }}>
              <MaterialSymbol name="query_stats" size={12} />Estimated
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>What dealers like you lose overnight</div>
            {track === "inbound" ? (
              <div className="mt-2">
                <div className="flex items-center gap-2.5 border-b py-2" style={{ borderColor: "var(--spyne-border)" }}><span className="text-[16px] font-extrabold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>~{IB_DAY0_COST.callsUnanswered} calls</span><span className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>a night, after close, unanswered</span></div>
                <div className="flex items-center gap-2.5 border-b py-2" style={{ borderColor: "var(--spyne-border)" }}><span className="text-[16px] font-extrabold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>~{IB_DAY0_COST.avgWaitFirstReply}</span><span className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>typical wait for a first reply</span></div>
                <div className="mt-2"><DayBar openPct={IB_DAY0_COST.openPct} /></div>
              </div>
            ) : (
              <div className="mt-2">
                <div className="flex items-center gap-2.5 border-b py-2" style={{ borderColor: "var(--spyne-border)" }}><span className="text-[16px] font-extrabold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>~{OB_DAY0_COST.customersUncontacted}</span><span className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>due-service customers uncontacted / month</span></div>
                <div className="flex items-center gap-2.5 border-b py-2" style={{ borderColor: "var(--spyne-border)" }}><span className="text-[16px] font-extrabold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>~{OB_DAY0_COST.avgDaysOverdue}</span><span className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>average days overdue before any outreach</span></div>
                <div className="flex items-center gap-2.5 py-2"><span className="text-[16px] font-extrabold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>~{OB_DAY0_COST.revenueLikelyLost}</span><span className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>likely lost service revenue / month</span></div>
              </div>
            )}
          </div>
        </div>
      )}

      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <div className="text-[17px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>{dealerName} Service Dashboard</div>
          {dmsConnected ? <Pill severity="success">Your data</Pill> : <Pill severity="warning">Estimated · dealers like you</Pill>}
        </div>
        {!dmsConnected ? (
          <BenchmarkSection metrics={benchmark} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Object.entries(impact).map(([k, v]) => (
              <Card key={k}>
                <div className="text-[10.5px] font-medium uppercase" style={{ color: "var(--spyne-text-muted)" }}>
                  {k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}
                </div>
                <div className="mt-1 text-[20px] font-bold tabular-nums" style={{ color: "var(--spyne-primary)" }}>{(v as any).value}</div>
                <div className="text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>{(v as any).baseline} before Vini</div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function JourneyScreen({ track, week }: { track: Track; week: TrainingWeek }) {
  const plan = track === "inbound" ? IB_WEEK_PLAN : OB_WEEK_PLAN
  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl p-5" style={{ background: "var(--spyne-surface)", border: "1px solid var(--spyne-border)" }}>
        <div className="text-[10.5px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-primary)" }}>4-week plan · {TRACK_META[track].label}</div>
        <h1 className="mt-1.5 text-[19px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Vini earns responsibility, one week at a time</h1>
        <div className="mt-5 flex items-center justify-between">
          {plan.map((w) => {
            const state = w.week < week ? "done" : w.week === week ? "cur" : "up"
            return (
              <div key={w.week} className="flex flex-1 flex-col items-center gap-2 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full" style={{ background: state === "cur" ? "var(--spyne-primary)" : "var(--spyne-surface)", border: `2px solid ${state === "cur" ? "var(--spyne-primary)" : "var(--spyne-border)"}`, color: state === "cur" ? "#fff" : state === "done" ? "var(--spyne-text-primary)" : "var(--spyne-text-muted)" }}>
                  <MaterialSymbol name={w.glyph} size={20} />
                </span>
                <div className="text-[12px] font-bold" style={{ color: state === "cur" ? "var(--spyne-primary)" : "var(--spyne-text-primary)" }}>Week {w.week}</div>
                <div className="text-[10.5px]" style={{ color: "var(--spyne-text-muted)" }}>{w.title.split(" ")[0]}</div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {plan.map((w) => {
          const state = w.week < week ? "done" : w.week === week ? "cur" : "up"
          return (
            <Card key={w.week} style={state === "cur" ? { borderColor: "var(--spyne-primary)", boxShadow: "0 0 0 3px var(--spyne-primary-soft)" } : {}}>
              <div className="flex items-start justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ background: state === "up" ? "var(--spyne-page-bg)" : "var(--spyne-primary-soft)", color: state === "up" ? "var(--spyne-text-muted)" : "var(--spyne-primary)" }}>
                  <MaterialSymbol name={w.glyph} size={20} />
                </span>
                {state === "cur" ? <Pill severity="brand">Now</Pill> : <Pill severity="neutral">{w.dateLabel}</Pill>}
              </div>
              <div className="mt-3 text-[10.5px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>Week {w.week}</div>
              <div className="text-[14.5px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>{w.title}</div>
              <p className="mt-1 text-[12.5px]" style={{ color: "var(--spyne-text-secondary)" }}>{w.summary}</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {w.capabilities.map((c) => (
                  <span key={c} className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ border: "1px solid var(--spyne-border)", color: "var(--spyne-text-secondary)" }}>{c}</span>
                ))}
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function DashboardScreen({ track, week }: { track: Track; week: TrainingWeek }) {
  if (week === 0) {
    return (
      <Card>
        <EmptyState glyph="power_settings_new" title={track === "inbound" ? "Vini is not answering yet" : "Vini has not sent anything yet"} helper="Activate from Home to start Week 1. Results appear here as activity comes in." />
      </Card>
    )
  }
  const beforeAfter = track === "inbound" ? IB_BEFORE_AFTER_ROWS : OB_BEFORE_AFTER_ROWS
  return (
    <div className="flex flex-col gap-5">
      <div>
        <div className="mb-2 text-[13px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Before Vini vs with Vini</div>
        <table className="w-full border-collapse overflow-hidden rounded-xl" style={{ border: "1px solid var(--spyne-border)" }}>
          <thead>
            <tr style={{ background: "var(--spyne-page-bg)" }}>
              <th className="p-2.5 text-left text-[11px] font-semibold" style={{ color: "var(--spyne-text-secondary)" }}></th>
              <th className="p-2.5 text-right text-[11px] font-semibold" style={{ color: "var(--spyne-text-secondary)" }}>Without Vini</th>
              <th className="p-2.5 text-right text-[11px] font-semibold" style={{ color: "var(--spyne-text-secondary)" }}>With Vini</th>
              <th className="p-2.5 text-right text-[11px] font-semibold" style={{ color: "var(--spyne-text-secondary)" }}>Lift</th>
            </tr>
          </thead>
          <tbody>
            {beforeAfter.map((r) => (
              <tr key={r.label} style={{ borderTop: "1px solid var(--spyne-border)" }}>
                <td className="p-2.5 text-[12.5px] font-medium" style={{ color: "var(--spyne-text-secondary)" }}>{r.label}</td>
                <td className="p-2.5 text-right text-[12.5px] font-bold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>{r.before}</td>
                <td className="p-2.5 text-right text-[12.5px] font-bold tabular-nums">{r.after}</td>
                <td className="p-2.5 text-right text-[12.5px] font-bold tabular-nums" style={{ color: "var(--spyne-success-text)" }}>{r.lift}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {week >= 3 && track === "inbound" && (
        <div>
          <div className="mb-2 text-[13px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Daytime overflow this week</div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Card>
              <div className="text-[10.5px] font-bold uppercase" style={{ color: "var(--spyne-text-muted)" }}>Human team</div>
              <div className="mt-2 flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-muted)" }}>Calls answered</span><span className="font-bold tabular-nums">{IB_OVERFLOW_WEEK3.human.callsAnswered}</span></div>
              <div className="flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-muted)" }}>Pickup rate</span><span className="font-bold tabular-nums">{IB_OVERFLOW_WEEK3.human.pickupRate}</span></div>
              <div className="flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-muted)" }}>Booking rate</span><span className="font-bold tabular-nums">{IB_OVERFLOW_WEEK3.human.bookingRate}</span></div>
            </Card>
            <Card style={{ background: "var(--spyne-primary-soft)", borderColor: "var(--spyne-primary)" }}>
              <div className="text-[10.5px] font-bold uppercase" style={{ color: "var(--spyne-primary)" }}>Vini · overflow</div>
              <div className="mt-2 flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-secondary)" }}>Calls caught</span><span className="font-bold tabular-nums">{IB_OVERFLOW_WEEK3.vini.callsCaught}</span></div>
              <div className="flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-secondary)" }}>Response time</span><span className="font-bold tabular-nums">{IB_OVERFLOW_WEEK3.vini.responseTime}</span></div>
              <div className="flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-secondary)" }}>Booking rate</span><span className="font-bold tabular-nums">{IB_OVERFLOW_WEEK3.vini.bookingRate}</span></div>
            </Card>
          </div>
        </div>
      )}

      {week >= 3 && track === "outbound" && (
        <div>
          <div className="mb-2 text-[13px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Expanded reach this week</div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Card>
              <div className="text-[10.5px] font-bold uppercase" style={{ color: "var(--spyne-text-muted)" }}>1 campaign type</div>
              <div className="mt-2 flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-muted)" }}>Appointments/week</span><span className="font-bold tabular-nums">{OB_EXPANSION_WEEK3.before.apptsPerWeek}</span></div>
              <div className="flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-muted)" }}>Revenue/week</span><span className="font-bold tabular-nums">{OB_EXPANSION_WEEK3.before.revenuePerWeek}</span></div>
            </Card>
            <Card style={{ background: "var(--spyne-primary-soft)", borderColor: "var(--spyne-primary)" }}>
              <div className="text-[10.5px] font-bold uppercase" style={{ color: "var(--spyne-primary)" }}>2 campaign types</div>
              <div className="mt-2 flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-secondary)" }}>Appointments/week</span><span className="font-bold tabular-nums">{OB_EXPANSION_WEEK3.after.apptsPerWeek}</span></div>
              <div className="flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-secondary)" }}>Revenue/week</span><span className="font-bold tabular-nums">{OB_EXPANSION_WEEK3.after.revenuePerWeek}</span></div>
            </Card>
          </div>
        </div>
      )}

      {week >= 4 && (
        <div>
          <div className="mb-2 text-[13px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Human team vs Vini</div>
          <table className="w-full border-collapse overflow-hidden rounded-xl" style={{ border: "1px solid var(--spyne-border)" }}>
            <thead>
              <tr style={{ background: "var(--spyne-page-bg)" }}>
                <th className="p-2.5 text-left text-[11px] font-semibold" style={{ color: "var(--spyne-text-secondary)" }}></th>
                <th className="p-2.5 text-right text-[11px] font-semibold" style={{ color: "var(--spyne-text-secondary)" }}>Human team</th>
                <th className="p-2.5 text-right text-[11px] font-semibold" style={{ color: "var(--spyne-primary)" }}>Vini</th>
              </tr>
            </thead>
            <tbody>
              {(track === "inbound" ? IB_PARITY_WEEK4 : OB_PARITY_WEEK4).map((r) => (
                <tr key={r.label} style={{ borderTop: "1px solid var(--spyne-border)" }}>
                  <td className="p-2.5 text-[12.5px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>{r.label}</td>
                  <td className="p-2.5 text-right text-[12.5px] font-bold tabular-nums">{r.human}</td>
                  <td className="p-2.5 text-right text-[12.5px] font-bold tabular-nums" style={{ color: "var(--spyne-primary)" }}>{r.vini}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-start gap-2 rounded-lg p-3" style={{ background: "var(--spyne-success-subtle)" }}>
        <MaterialSymbol name="shield" size={15} />
        <span className="text-[12px] font-medium" style={{ color: "var(--spyne-success-text)" }}>
          {track === "inbound"
            ? "All lift shown is after-hours and overflow only. Your team's daytime numbers are unchanged."
            : "All lift shown is from automated outreach. Your team's existing process is unchanged."}{" "}
          Vini adds on top, it does not take from your advisors.
        </span>
      </div>
    </div>
  )
}

function ActivityScreen({ track, week }: { track: Track; week: TrainingWeek }) {
  if (week === 0) {
    return (
      <Card>
        <EmptyState glyph={track === "inbound" ? "call" : "campaign"} title={track === "inbound" ? "Vini is not taking calls yet" : "Vini has not sent anything yet"} helper={track === "inbound" ? "Turn on after-hours answering and the first customer who calls after close appears here in real time." : "Activate your first campaign and sends will appear here in real time."} />
      </Card>
    )
  }
  const feed = (track === "inbound" ? IB_LIVE_FEED : OB_LIVE_FEED).filter((c) => c.weekGate <= week)
  return (
    <Card className="!p-0" style={{ overflow: "hidden" }}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr style={{ background: "var(--spyne-page-bg)" }}>
              {["Customer", track === "inbound" ? "Vehicle" : "Status", "Intent", "Handled by", "Outcome", "Time"].map((h) => (
                <th key={h} className="p-3 text-left text-[10.5px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {feed.map((c) => (
              <tr key={c.id} style={{ borderTop: "1px solid var(--spyne-border)" }}>
                <td className="p-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold" style={{ background: "var(--spyne-page-bg)", color: "var(--spyne-text-secondary)" }}>{c.initials}</span>
                    <div><div className="text-[13px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>{c.customer}</div><div className="text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>{c.context}</div></div>
                  </div>
                </td>
                <td className="p-3 text-[12.5px]" style={{ color: "var(--spyne-text-secondary)" }}>{c.detail}</td>
                <td className="p-3"><Pill severity="neutral"><MaterialSymbol name={c.intentGlyph} size={12} />{c.intent}</Pill></td>
                <td className="p-3"><span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium" style={{ color: c.isVini ? "var(--spyne-primary)" : "var(--spyne-text-primary)" }}><MaterialSymbol name={c.isVini ? "smart_toy" : "person"} size={14} />{c.handledBy}</span></td>
                <td className="p-3"><Pill severity={c.outcomeSeverity}>{c.outcome}</Pill></td>
                <td className="p-3 text-right text-[12px] tabular-nums" style={{ color: "var(--spyne-text-muted)" }}>{c.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function SettingsScreen({ track, week }: { track: Track; week: TrainingWeek }) {
  const settings = track === "inbound" ? IB_SETTINGS : OB_SETTINGS
  const overflowState = week >= 3 ? "active" : week === 2 ? "setup" : "locked"
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <Card>
          <div className="mb-2 text-[14px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Agent persona</div>
          {settings.map((s) => (
            <div key={s.label} className="flex items-center gap-3 border-b py-3 last:border-0" style={{ borderColor: "var(--spyne-border)" }}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ background: "var(--spyne-primary-soft)", color: "var(--spyne-primary)" }}><MaterialSymbol name={s.glyph} size={17} /></span>
              <div className="min-w-0 flex-1"><div className="text-[13px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>{s.label}</div><div className="text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>{s.helper}</div></div>
              <span className="shrink-0 text-[12px] font-medium" style={{ color: "var(--spyne-text-secondary)" }}>{s.value}</span>
            </div>
          ))}
        </Card>
        <Card>
          <div className="mb-2 text-[14px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Coverage</div>
          <div className="flex items-center gap-3 border-b py-3" style={{ borderColor: "var(--spyne-border)" }}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ background: "var(--spyne-primary-soft)", color: "var(--spyne-primary)" }}><MaterialSymbol name={track === "inbound" ? "bedtime" : "fact_check"} size={17} /></span>
            <div className="min-w-0 flex-1"><div className="text-[13px] font-semibold">{track === "inbound" ? "After-hours answering" : "First campaign"}</div><div className="text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>Starts Week 1.</div></div>
            <Pill severity={week > 0 ? "success" : "neutral"}>{week > 0 ? "On" : "Off"}</Pill>
          </div>
          <div className="flex items-center gap-3 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ background: "var(--spyne-primary-soft)", color: "var(--spyne-primary)" }}><MaterialSymbol name="groups" size={17} /></span>
            <div className="min-w-0 flex-1"><div className="text-[13px] font-semibold">{track === "inbound" ? "Daytime overflow" : "Second campaign type"}</div><div className="text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>{track === "inbound" ? "Vini answers daytime calls only when all advisors are busy" : "Adds First-Service Welcome to the portfolio"}</div></div>
            {overflowState === "locked" && <Pill severity="neutral"><MaterialSymbol name="lock" size={12} />Unlocks Week 3</Pill>}
            {overflowState === "setup" && <button className="rounded-lg px-3 py-1.5 text-[12px] font-semibold text-white" style={{ background: "var(--spyne-primary)", border: "none", cursor: "pointer" }}>Set up →</button>}
            {overflowState === "active" && <Pill severity="success">Active</Pill>}
          </div>
        </Card>
      </div>
      <div className="flex flex-col gap-4">
        <Card style={{ background: "var(--spyne-page-bg)" }}>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg" style={{ background: "var(--spyne-danger-subtle)", color: "var(--spyne-danger-text)" }}><MaterialSymbol name="pause" size={20} /></span>
            <div><div className="text-[14px] font-bold">Pause Vini</div><div className="text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>Stop {track === "inbound" ? "all calls" : "all sends"} immediately. Your team keeps working as normal.</div></div>
          </div>
          <button className="mt-3 w-full rounded-lg py-2.5 text-[13px] font-semibold" style={{ background: "var(--spyne-surface)", color: "var(--spyne-text-primary)", border: "1px solid var(--spyne-border)", cursor: "pointer" }}>Pause agent</button>
        </Card>
        <Card>
          <div className="mb-2.5 text-[14px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Operating principles</div>
          <div className="flex flex-col gap-2.5">
            {OPERATING_PRINCIPLES.map((p) => (
              <div key={p} className="flex items-start gap-2"><MaterialSymbol name="check_circle" size={15} /><span className="text-[12.5px]" style={{ color: "var(--spyne-text-secondary)" }}>{p}</span></div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

/** Graduation overlay — the seam between Training Mode and the real console. Summarizes whichever tracks were active. */
function GraduationOverlay({ activeTracks, onGoConsole }: { activeTracks: Track[]; onGoConsole: () => void }) {
  const stats: Record<Track, { calls: string; label: string }> = {
    inbound: { calls: "112", label: "calls captured" },
    outbound: { calls: "289", label: "customers reached" },
  }
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6" style={{ background: "rgba(16,24,40,.55)", backdropFilter: "blur(6px)" }}>
      <div className="w-full max-w-[520px] rounded-2xl p-6" style={{ background: "var(--spyne-surface)", boxShadow: "0 12px 32px rgba(0,0,0,.2)" }}>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full text-white" style={{ background: "linear-gradient(135deg, #7C3AED, #DB2777)" }}>
            <MaterialSymbol name="workspace_premium" size={22} />
          </span>
          <div>
            <div className="text-[10.5px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-primary)" }}>Week 4 · Complete</div>
            <div className="text-[16px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>
              Vini has completed training{activeTracks.length > 1 ? " — both tracks" : ""}
            </div>
          </div>
        </div>

        <div className={`mt-4 grid gap-2.5 ${activeTracks.length > 1 ? "grid-cols-2" : "grid-cols-3"}`}>
          {activeTracks.map((t) => (
            <div key={t} className="rounded-lg p-2.5 text-center" style={{ background: "var(--spyne-page-bg)" }}>
              <div className="text-[10px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-primary)" }}>{TRACK_META[t].label}</div>
              <div className="text-[17px] font-bold tabular-nums">{stats[t].calls}</div>
              <div className="text-[10px]" style={{ color: "var(--spyne-text-muted)" }}>{stats[t].label}</div>
            </div>
          ))}
          {activeTracks.length === 1 && (
            <div className="rounded-lg p-2.5 text-center" style={{ background: "var(--spyne-page-bg)" }}>
              <div className="text-[17px] font-bold tabular-nums">94%</div>
              <div className="text-[10px]" style={{ color: "var(--spyne-text-muted)" }}>pickup / send rate</div>
            </div>
          )}
        </div>

        <p className="mt-4 text-[13px]" style={{ color: "var(--spyne-text-secondary)" }}>
          Vini now moves to full-time duty on your regular Service console. Your Customer Success team will shadow the transition for the next 30 days before Vini is judged on steady-state Green metrics.
        </p>

        <div className="mt-5 flex items-center justify-end gap-3">
          <button className="rounded-lg px-4 py-2.5 text-[13.5px] font-semibold text-white" style={{ background: "var(--spyne-primary)", border: "none", cursor: "pointer" }} onClick={onGoConsole}>
            Go to your Service Console →
          </button>
        </div>
      </div>
    </div>
  )
}

export type DealerPackage = "inbound" | "outbound" | "both"

export function ServiceTrainingMode({
  onGraduate,
  weeks: weeksProp,
  onWeeksChange,
  dealerPackage: packageProp,
  onDealerPackageChange,
}: {
  onGraduate: (graduatedOn: string) => void
  /** Controlled from Console so training progress (and chosen package) survive
   *  switching to the post-training flow and back. Falls back to internal state
   *  when omitted, so the component still works standalone. */
  weeks?: Record<Track, TrainingWeek>
  onWeeksChange?: (weeks: Record<Track, TrainingWeek>) => void
  dealerPackage?: DealerPackage
  onDealerPackageChange?: (p: DealerPackage) => void
}) {
  const [tab, setTab] = useState<TrainingTab>("home")
  // mock-only: which package this dealer bought — determines which track(s) exist at all
  const [packageInternal, setPackageInternal] = useState<DealerPackage>("both")
  const dealerPackage = packageProp ?? packageInternal
  const activeTracks: Track[] = dealerPackage === "both" ? ["inbound", "outbound"] : [dealerPackage]
  const [activeTrack, setActiveTrack] = useState<Track>("inbound")
  const track: Track = activeTracks.includes(activeTrack) ? activeTrack : activeTracks[0]

  const [weeksInternal, setWeeksInternal] = useState<Record<Track, TrainingWeek>>({ inbound: 1, outbound: 1 })
  const weeks = weeksProp ?? weeksInternal
  const week = weeks[track]
  const [dmsConnected, setDmsConnected] = useState(false)
  const [showGraduation, setShowGraduation] = useState(false)

  const setPackage = (p: DealerPackage) => {
    ;(onDealerPackageChange ?? setPackageInternal)(p)
    const next: Track[] = p === "both" ? ["inbound", "outbound"] : [p]
    if (!next.includes(activeTrack)) setActiveTrack(next[0])
  }
  const setWeek = (t: Track, w: TrainingWeek) => {
    ;(onWeeksChange ?? setWeeksInternal)({ ...weeks, [t]: w })
  }
  const goAhead = () => setWeek(track, Math.min(4, week + 1) as TrainingWeek)

  const allGraduated = activeTracks.every((t) => weeks[t] === 4)

  return (
    <div className="flex h-full min-h-[calc(100vh-52px)]">
      <aside className="flex w-[230px] shrink-0 flex-col gap-4 overflow-y-auto p-4" style={{ background: "var(--spyne-surface)", borderRight: "1px solid var(--spyne-border)" }}>
        <div className="flex items-center gap-2 px-1 pb-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg text-[14px] font-bold text-white" style={{ background: "var(--spyne-primary)" }}>V</span>
          <span className="text-[15px] font-bold">Vini</span>
        </div>
        <nav className="flex flex-col gap-1">
          {TRAINING_TABS.map((t) => (
            <button key={t.id} className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[13.5px] font-medium" style={{ background: tab === t.id ? "var(--spyne-primary-soft)" : "transparent", color: tab === t.id ? "var(--spyne-primary)" : "var(--spyne-text-secondary)", border: "none", cursor: "pointer" }} onClick={() => setTab(t.id)}>
              <MaterialSymbol name={t.glyph} size={17} />
              {t.label}
            </button>
          ))}
        </nav>

        {/* Demo controls live directly under the nav (not at the very bottom) so
            they never fall under the fixed bottom-left flow switcher. */}
        <div className="rounded-xl p-3" style={{ background: "var(--spyne-page-bg)", border: "1px dashed var(--spyne-border-strong, var(--spyne-border))" }}>
          <div className="mb-1.5 text-[9.5px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>Demo controls</div>

          <div className="mb-2">
            <div className="mb-1 text-[9.5px] font-semibold" style={{ color: "var(--spyne-text-muted)" }}>Dealer package</div>
            <div className="flex flex-wrap gap-1">
              {(["inbound", "outbound", "both"] as DealerPackage[]).map((p) => (
                <button key={p} className="rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize" style={{ background: dealerPackage === p ? "var(--spyne-primary)" : "var(--spyne-surface)", color: dealerPackage === p ? "#fff" : "var(--spyne-text-muted)", border: "1px solid var(--spyne-border)", cursor: "pointer" }} onClick={() => setPackage(p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-2">
            <div className="mb-1 text-[9.5px] font-semibold" style={{ color: "var(--spyne-text-muted)" }}>{TRACK_META[track].label} week</div>
            <div className="flex flex-wrap gap-1">
              {[0, 1, 2, 3, 4].map((w) => (
                <button key={w} className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: week === w ? "var(--spyne-primary)" : "var(--spyne-surface)", color: week === w ? "#fff" : "var(--spyne-text-muted)", border: "1px solid var(--spyne-border)", cursor: "pointer" }} onClick={() => setWeek(track, w as TrainingWeek)}>
                  {w === 0 ? "Day 0" : w}
                </button>
              ))}
            </div>
          </div>

          <button className="w-full rounded-lg px-2 py-1.5 text-[10.5px] font-semibold" style={{ background: dmsConnected ? "var(--spyne-success-subtle)" : "var(--spyne-surface)", color: dmsConnected ? "var(--spyne-success-text)" : "var(--spyne-text-muted)", border: "1px solid var(--spyne-border)", cursor: "pointer" }} onClick={() => setDmsConnected((v) => !v)}>
            {dmsConnected ? "✓ DMS connected" : "DMS not connected"}
          </button>

          {allGraduated && (
            <button className="mt-2 w-full rounded-lg px-2 py-1.5 text-[10.5px] font-semibold text-white" style={{ background: "linear-gradient(135deg, #7C3AED, #DB2777)", border: "none", cursor: "pointer" }} onClick={() => setShowGraduation(true)}>
              🎓 Graduate to console
            </button>
          )}
        </div>

        <div className="mt-auto flex flex-col gap-3">
          {activeTracks.map((t) => (
            <ProgressFooter key={t} track={t} week={weeks[t]} />
          ))}
          <div className="flex items-start gap-2 rounded-lg p-2.5" style={{ background: "var(--spyne-success-subtle)" }}>
            <MaterialSymbol name="shield" size={14} />
            <span className="text-[10.5px] leading-tight" style={{ color: "var(--spyne-success-text)" }}>Your team always answers first. Vini steps in only when they can't.</span>
          </div>
        </div>
      </aside>

      <div className="flex-1 overflow-y-auto p-5">
        {dealerPackage === "both" && <TrackSwitcher active={track} onChange={setActiveTrack} />}
        {tab === "home" && <HomeScreen track={track} week={week} dmsConnected={dmsConnected} onGoAhead={goAhead} onGoto={setTab} />}
        {tab === "journey" && <JourneyScreen track={track} week={week} />}
        {tab === "dashboard" && <DashboardScreen track={track} week={week} />}
        {tab === "calls" && <ActivityScreen track={track} week={week} />}
        {tab === "settings" && <SettingsScreen track={track} week={week} />}
      </div>

      {showGraduation && (
        <GraduationOverlay
          activeTracks={activeTracks}
          onGoConsole={() => {
            const graduationWeek = track === "inbound" ? IB_WEEK_PLAN[3] : OB_WEEK_PLAN[3]
            onGraduate(graduationWeek.dateLabel)
          }}
        />
      )}
    </div>
  )
}

export default ServiceTrainingMode
