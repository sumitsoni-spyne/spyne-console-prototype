"use client"

/**
 * Service · Training Mode — the pre-console onboarding ramp. Owns its own
 * mini shell (sidebar nav + progress tracker) inside the Service tab's main
 * content slot, so it reads as a distinct "new hire" experience rather than
 * a re-skinned console tab. At Week 4 it hands off through a graduation
 * overlay into the real Service console (ServiceOverview/ServiceCampaigns) —
 * see Console.tsx's `serviceMode` state for the seam.
 */

import { useState } from "react"
import { MaterialSymbol } from "@/components/max-2/material-symbol"
import { SectionLabel, EmptyState, SEVERITY, type Severity } from "@/components/max-2/sales/console-v2/shared"
import {
  ROOFTOP,
  WEEK_PLAN,
  WEEK4_UNLOCK_CAMPAIGN,
  AFTER_HOURS_COST,
  OVERFLOW_COST,
  LIVE_KPIS,
  PEER_BENCHMARK,
  IMPACT_THIS_WEEK,
  BEFORE_AFTER_ROWS,
  OVERFLOW_WEEK3,
  PARITY_WEEK4,
  LIVE_CALL_FEED,
  PERSONA_SETTINGS,
  OPERATING_PRINCIPLES,
  type TrainingWeek,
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
  { id: "calls", label: "Live calls", glyph: "call" },
  { id: "settings", label: "Settings", glyph: "settings" },
] as const
type TrainingTab = (typeof TRAINING_TABS)[number]["id"]

/** Sidebar progress tracker — persistent across every training screen, mirrors the Sales artifact's segment bar. */
function ProgressFooter({ week }: { week: TrainingWeek }) {
  const pct = (week / 4) * 100
  return (
    <div className="flex flex-col gap-2.5 rounded-xl p-3" style={{ background: "var(--spyne-page-bg)", border: "1px solid var(--spyne-border)" }}>
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
          Onboarding
        </span>
        {week > 0 ? <Pill severity="brand">Week {week} of 4</Pill> : <Pill severity="warning">Not started</Pill>}
      </div>
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((seg) => (
          <span key={seg} className="h-[5px] flex-1 rounded-full" style={{ background: seg <= week ? "var(--spyne-primary)" : "var(--spyne-border)" }} />
        ))}
      </div>
      <div className="text-[11.5px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
        {week === 0 ? "Turn on after-hours" : WEEK_PLAN[Math.min(week, 4) - 1].title}
      </div>
      <div className="flex items-start gap-2 rounded-lg p-2.5" style={{ background: "var(--spyne-success-subtle)" }}>
        <MaterialSymbol name="shield" size={14} />
        <span className="text-[10.5px] leading-tight" style={{ color: "var(--spyne-success-text)" }}>
          Your team always answers first. Vini steps in only when they can't.
        </span>
      </div>
    </div>
  )
}

function DayBar({ openPct }: { openPct: number }) {
  return (
    <div>
      <div className="flex h-3.5 overflow-hidden rounded-full border" style={{ borderColor: "var(--spyne-border)" }}>
        <span style={{ flex: `0 0 ${openPct}%`, background: "var(--spyne-primary-soft)" }} />
        <span
          className="flex-1"
          style={{ background: "repeating-linear-gradient(45deg, var(--spyne-danger-subtle), var(--spyne-danger-subtle) 5px, transparent 5px, transparent 10px)" }}
        />
      </div>
      <div className="mt-1 flex justify-between text-[10px]" style={{ color: "var(--spyne-text-muted)" }}>
        <span>Open</span>
        <span style={{ color: "var(--spyne-danger-text)", fontWeight: 600 }}>
          Closed — uncovered
        </span>
      </div>
    </div>
  )
}

function BenchmarkTable({ title, rows, unit }: { title: string; rows: { label: string; phone: number; web: number }[]; unit?: string }) {
  return (
    <div>
      <div className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
        {title}
      </div>
      <table className="w-full border-collapse overflow-hidden rounded-xl" style={{ border: "1px solid var(--spyne-border)" }}>
        <thead>
          <tr style={{ background: "var(--spyne-page-bg)" }}>
            <th className="p-2.5 text-left text-[11px] font-semibold" style={{ color: "var(--spyne-text-secondary)" }}></th>
            <th className="p-2.5 text-right text-[11px] font-semibold" style={{ color: "var(--spyne-text-secondary)" }}>Phone</th>
            <th className="p-2.5 text-right text-[11px] font-semibold" style={{ color: "var(--spyne-text-secondary)" }}>Web</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const isAfter = r.label.toLowerCase().includes("after")
            return (
              <tr key={r.label} style={{ borderTop: "1px solid var(--spyne-border)", background: isAfter ? "var(--spyne-danger-subtle)" : undefined }}>
                <td className="p-2.5 text-[12.5px] font-medium" style={{ color: isAfter ? "var(--spyne-danger-text)" : "var(--spyne-text-secondary)" }}>{r.label}</td>
                <td className="p-2.5 text-right text-[12.5px] font-bold tabular-nums" style={{ color: isAfter ? "var(--spyne-danger-text)" : "var(--spyne-text-primary)" }}>{r.phone}{unit}</td>
                <td className="p-2.5 text-right text-[12.5px] font-bold tabular-nums" style={{ color: isAfter ? "var(--spyne-danger-text)" : "var(--spyne-text-primary)" }}>{r.web}{unit}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function HomeScreen({ week, dmsConnected, onGoAhead, onGoto }: { week: TrainingWeek; dmsConnected: boolean; onGoAhead: () => void; onGoto: (t: TrainingTab) => void }) {
  const live = week > 0
  const dealerName = ROOFTOP.name.split(" — ")[0]
  const readyForOverflow = week === 2 // nudge appears once week 2 is complete, ahead of week 3

  return (
    <div className="flex flex-col gap-5">
      {/* hero */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl p-5 sm:grid-cols-[1.3fr_1fr]" style={{ background: "var(--spyne-surface)", border: "1px solid var(--spyne-border)" }}>
        <div className="flex items-center gap-5">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full" style={{ background: "radial-gradient(120% 120% at 30% 25%, var(--spyne-primary-soft), var(--spyne-surface))" }}>
            <MaterialSymbol name="support_agent" size={40} />
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-bold tracking-wide text-white" style={{ background: "var(--spyne-primary)" }}>
              NEW HIRE
            </span>
          </div>
          <div>
            {live ? <Pill severity="brand">Week {week} of 4 · Live</Pill> : <Pill severity="warning">Ready to start</Pill>}
            <h1 className="mt-3 text-[20px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>
              Meet your new service rep: Vini
            </h1>
            <p className="mt-1 text-[13px]" style={{ color: "var(--spyne-text-muted)" }}>
              Learning {dealerName} Service
            </p>
            <button
              className="mt-3 rounded-lg px-3 py-1.5 text-[12.5px] font-semibold"
              style={{ background: "var(--spyne-surface)", color: "var(--spyne-text-secondary)", border: "1px solid var(--spyne-border)", cursor: "pointer" }}
              onClick={() => onGoto("settings")}
            >
              Configure agent
            </button>
          </div>
        </div>

        {/* collapsed vertical tracker */}
        <div className="rounded-xl p-3.5" style={{ background: "var(--spyne-page-bg)", border: "1px solid var(--spyne-border)" }}>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>The 4-week journey</span>
          </div>
          <div className="flex flex-col gap-2">
            {WEEK_PLAN.map((w) => {
              const state = w.week < week ? "done" : w.week === week ? "cur" : "up"
              return (
                <div key={w.week} className="flex items-center gap-2.5 cursor-pointer" onClick={() => onGoto("journey")}>
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9.5px] font-bold"
                    style={{
                      background: state === "done" ? "var(--spyne-text-primary)" : state === "cur" ? "var(--spyne-primary)" : "var(--spyne-surface)",
                      color: state === "up" ? "var(--spyne-text-muted)" : "#fff",
                      border: state === "up" ? "1px solid var(--spyne-border)" : "none",
                    }}
                  >
                    {w.week}
                  </span>
                  <span className="flex-1 text-[12px] font-semibold" style={{ color: state === "cur" ? "var(--spyne-primary)" : state === "up" ? "var(--spyne-text-muted)" : "var(--spyne-text-primary)" }}>
                    Wk {w.week} · {w.title.split(" ")[0]}
                  </span>
                  <span className="text-[10.5px]" style={{ color: state === "cur" ? "var(--spyne-primary)" : "var(--spyne-text-muted)" }}>
                    {state === "cur" ? "NOW" : w.dateLabel}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* week-3 push nudge */}
      {readyForOverflow && (
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl sm:grid-cols-2" style={{ border: "1px solid var(--spyne-primary)" }}>
          <div className="p-5">
            <div className="text-[10.5px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-primary)" }}>Ready for the next step</div>
            <h3 className="mt-2 text-[17px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Vini is ready for daytime overflow</h3>
            <p className="mt-1.5 text-[13px]" style={{ color: "var(--spyne-text-secondary)" }}>When your floor is slammed, Vini catches the calls that would hit voicemail. No extra cost.</p>
            <button className="mt-4 rounded-lg px-4 py-2.5 text-[14px] font-semibold text-white" style={{ background: "var(--spyne-primary)", cursor: "pointer", border: "none" }} onClick={onGoAhead}>
              Turn on daytime overflow
            </button>
          </div>
          <div className="p-5" style={{ background: "var(--spyne-danger-subtle)" }}>
            <div className="text-[10px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>Costing you now</div>
            <div className="mt-2 flex items-center gap-2.5 border-b py-2" style={{ borderColor: "var(--spyne-border)" }}>
              <span className="text-[16px] font-extrabold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>{OVERFLOW_COST.callsToVoicemailPerDay} calls/day</span>
              <span className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>to voicemail during the rush</span>
            </div>
            <div className="flex items-center gap-2.5 py-2">
              <span className="text-[16px] font-extrabold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>~{OVERFLOW_COST.apptsLostPerBusyDay}</span>
              <span className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>appointments lost per busy day</span>
            </div>
          </div>
        </div>
      )}

      {/* upper gate: performance or activation */}
      {live ? (
        <div>
          <div className="mb-2.5 text-[15px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>
            Your service performance <span className="text-[12px] font-medium" style={{ color: "var(--spyne-text-muted)" }}>· Last 30 days</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Card className="flex items-center justify-between"><div className="text-[11px] font-medium uppercase" style={{ color: "var(--spyne-text-muted)" }}>Pickup rate</div><div className="text-right"><div className="text-[22px] font-bold tabular-nums">{LIVE_KPIS.pickupRate}</div><div className="text-[11px] font-semibold" style={{ color: "var(--spyne-success-text)" }}>{LIVE_KPIS.pickupDelta}</div></div></Card>
            <Card className="flex items-center justify-between"><div className="text-[11px] font-medium uppercase" style={{ color: "var(--spyne-text-muted)" }}>Response time</div><div className="text-right"><div className="text-[22px] font-bold tabular-nums">{LIVE_KPIS.responseTime}</div><div className="text-[11px] font-semibold" style={{ color: "var(--spyne-success-text)" }}>{LIVE_KPIS.responseDelta}</div></div></Card>
            <Card className="flex items-center justify-between"><div className="text-[11px] font-medium uppercase" style={{ color: "var(--spyne-text-muted)" }}>Booking rate</div><div className="text-right"><div className="text-[22px] font-bold tabular-nums">{LIVE_KPIS.bookingRate}</div><div className="text-[11px] font-semibold" style={{ color: "var(--spyne-success-text)" }}>{LIVE_KPIS.bookingDelta}</div></div></Card>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl sm:grid-cols-2" style={{ border: "1px solid var(--spyne-border)" }}>
          <div className="p-5">
            <div className="text-[10.5px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-danger-text)" }}>Action needed</div>
            <h3 className="mt-2 text-[16px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Turn on after-hours to start Week 1</h3>
            <p className="mt-1.5 text-[13px]" style={{ color: "var(--spyne-text-secondary)" }}>
              You close in the evening, but service leads keep arriving after that. Right now they wait hours for a reply, and most go cold by morning.
            </p>
            <button className="mt-4 rounded-lg px-4 py-2.5 text-[14px] font-semibold text-white" style={{ background: "var(--spyne-primary)", cursor: "pointer", border: "none" }} onClick={onGoAhead}>
              Turn on after-hours answering
            </button>
          </div>
          <div className="p-5" style={{ background: "var(--spyne-danger-subtle)" }}>
            <div className="text-[10px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>What last night cost you</div>
            <div className="mt-2 flex items-center gap-2.5 border-b py-2" style={{ borderColor: "var(--spyne-border)" }}>
              <span className="text-[16px] font-extrabold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>{AFTER_HOURS_COST.callsUnanswered} calls</span>
              <span className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>after close, unanswered</span>
            </div>
            <div className="flex items-center gap-2.5 border-b py-2" style={{ borderColor: "var(--spyne-border)" }}>
              <span className="text-[16px] font-extrabold tabular-nums" style={{ color: "var(--spyne-danger-text)" }}>{AFTER_HOURS_COST.avgWaitFirstReply}</span>
              <span className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>average wait for a first reply</span>
            </div>
            <div className="mt-2">
              <DayBar openPct={AFTER_HOURS_COST.openPct} />
            </div>
          </div>
        </div>
      )}

      {/* lower gate: benchmark vs own data */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <div className="text-[17px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>{dealerName} Service Dashboard</div>
          {dmsConnected ? <Pill severity="success">Your data</Pill> : <Pill severity="warning">Sample · dealers like you</Pill>}
        </div>
        {!dmsConnected ? (
          <div className="flex flex-col gap-3">
            <p className="text-[12.5px]" style={{ color: "var(--spyne-text-muted)" }}>
              Until you connect your DMS, here's the picture across <b>{PEER_BENCHMARK.cohortLabel}</b>. Gaps in <span style={{ color: "var(--spyne-danger-text)", fontWeight: 600 }}>red</span> are where Vini starts.
            </p>
            <BenchmarkTable title="Connect rate · peer average (%)" rows={PEER_BENCHMARK.connectRate} />
            <BenchmarkTable title="Speed to lead (mins) · peer average" rows={PEER_BENCHMARK.speedToLead} />
            <BenchmarkTable title="Calls to appointment · peer average (%)" rows={PEER_BENCHMARK.callsToAppt} />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card><div className="text-[10.5px] font-medium uppercase" style={{ color: "var(--spyne-text-muted)" }}>After-hours recovered</div><div className="mt-1 text-[20px] font-bold tabular-nums" style={{ color: "var(--spyne-primary)" }}>{IMPACT_THIS_WEEK.afterHoursLeadsRecovered.value}</div><div className="text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>{IMPACT_THIS_WEEK.afterHoursLeadsRecovered.baseline} without Vini</div></Card>
            <Card><div className="text-[10.5px] font-medium uppercase" style={{ color: "var(--spyne-text-muted)" }}>Extra appts booked</div><div className="mt-1 text-[20px] font-bold tabular-nums" style={{ color: "var(--spyne-primary)" }}>+{IMPACT_THIS_WEEK.extraApptsBooked.value}</div><div className="text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>{IMPACT_THIS_WEEK.extraApptsBooked.baseline} without Vini</div></Card>
            <Card><div className="text-[10.5px] font-medium uppercase" style={{ color: "var(--spyne-text-muted)" }}>After-hours response</div><div className="mt-1 text-[20px] font-bold tabular-nums" style={{ color: "var(--spyne-primary)" }}>{IMPACT_THIS_WEEK.afterHoursResponse.value}</div><div className="text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>{IMPACT_THIS_WEEK.afterHoursResponse.baseline} without Vini</div></Card>
            <Card><div className="text-[10.5px] font-medium uppercase" style={{ color: "var(--spyne-text-muted)" }}>Missed calls</div><div className="mt-1 text-[20px] font-bold tabular-nums" style={{ color: "var(--spyne-primary)" }}>{IMPACT_THIS_WEEK.missedCalls.value}</div><div className="text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>{IMPACT_THIS_WEEK.missedCalls.baseline} without Vini</div></Card>
          </div>
        )}
      </div>
    </div>
  )
}

function JourneyScreen({ week }: { week: TrainingWeek }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl p-5" style={{ background: "var(--spyne-surface)", border: "1px solid var(--spyne-border)" }}>
        <div className="text-[10.5px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-primary)" }}>4-week plan</div>
        <h1 className="mt-1.5 text-[19px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Vini earns responsibility, one week at a time</h1>
        <div className="mt-5 flex items-center justify-between">
          {WEEK_PLAN.map((w, i) => {
            const state = w.week < week ? "done" : w.week === week ? "cur" : "up"
            return (
              <div key={w.week} className="flex flex-1 flex-col items-center gap-2 text-center">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-full"
                  style={{
                    background: state === "cur" ? "var(--spyne-primary)" : "var(--spyne-surface)",
                    border: `2px solid ${state === "cur" ? "var(--spyne-primary)" : "var(--spyne-border)"}`,
                    color: state === "cur" ? "#fff" : state === "done" ? "var(--spyne-text-primary)" : "var(--spyne-text-muted)",
                  }}
                >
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
        {WEEK_PLAN.map((w) => {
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
              {w.week === 4 && (
                <div className="mt-1 flex items-center gap-1.5 rounded-lg p-2" style={{ background: "var(--spyne-primary-soft)" }}>
                  <MaterialSymbol name="workspace_premium" size={14} />
                  <span className="text-[11.5px] font-semibold" style={{ color: "var(--spyne-primary)" }}>Bonus unlock: {WEEK4_UNLOCK_CAMPAIGN}</span>
                </div>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function DashboardScreen({ week }: { week: TrainingWeek }) {
  if (week === 0) {
    return (
      <Card>
        <EmptyState glyph="power_settings_new" title="Vini is not answering yet" helper="Turn on after-hours answering from Home to start Week 1. Pickup rate, response time and booked appointments appear here as calls come in." />
      </Card>
    )
  }
  return (
    <div className="flex flex-col gap-5">
      <div>
        <div className="mb-2 text-[13px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Today's overview</div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {[
            ["Inbound calls", "58", "All lines"],
            ["By team", "44", "Daytime"],
            ["By Vini", "14", "After hours"],
            ["Missed", "4", "Down from 16"],
            ["Qualified", "17", "Team 12, Vini 5"],
            ["Appointments", "6", "Team 5, Vini 1"],
          ].map(([label, val, sub]) => (
            <Card key={label}>
              <div className="text-[10px] font-medium uppercase" style={{ color: "var(--spyne-text-muted)" }}>{label}</div>
              <div className="mt-1 text-[19px] font-bold tabular-nums">{val}</div>
              <div className="text-[10.5px]" style={{ color: "var(--spyne-text-muted)" }}>{sub}</div>
            </Card>
          ))}
        </div>
      </div>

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
            {BEFORE_AFTER_ROWS.map((r) => (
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

      {week >= 3 && (
        <div>
          <div className="mb-2 text-[13px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Daytime overflow this week</div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Card>
              <div className="text-[10.5px] font-bold uppercase" style={{ color: "var(--spyne-text-muted)" }}>Human team</div>
              <div className="mt-2 flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-muted)" }}>Calls answered</span><span className="font-bold tabular-nums">{OVERFLOW_WEEK3.human.callsAnswered}</span></div>
              <div className="flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-muted)" }}>Pickup rate</span><span className="font-bold tabular-nums">{OVERFLOW_WEEK3.human.pickupRate}</span></div>
              <div className="flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-muted)" }}>Booking rate</span><span className="font-bold tabular-nums">{OVERFLOW_WEEK3.human.bookingRate}</span></div>
            </Card>
            <Card style={{ background: "var(--spyne-primary-soft)", borderColor: "var(--spyne-primary)" }}>
              <div className="text-[10.5px] font-bold uppercase" style={{ color: "var(--spyne-primary)" }}>Vini · overflow</div>
              <div className="mt-2 flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-secondary)" }}>Calls caught</span><span className="font-bold tabular-nums">{OVERFLOW_WEEK3.vini.callsCaught}</span></div>
              <div className="flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-secondary)" }}>Response time</span><span className="font-bold tabular-nums">{OVERFLOW_WEEK3.vini.responseTime}</span></div>
              <div className="flex justify-between text-[12.5px]"><span style={{ color: "var(--spyne-text-secondary)" }}>Booking rate</span><span className="font-bold tabular-nums">{OVERFLOW_WEEK3.vini.bookingRate}</span></div>
            </Card>
          </div>
        </div>
      )}

      {week >= 4 && (
        <div>
          <div className="mb-2 text-[13px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Human team vs Vini · parity check</div>
          <table className="w-full border-collapse overflow-hidden rounded-xl" style={{ border: "1px solid var(--spyne-border)" }}>
            <thead>
              <tr style={{ background: "var(--spyne-page-bg)" }}>
                <th className="p-2.5 text-left text-[11px] font-semibold" style={{ color: "var(--spyne-text-secondary)" }}></th>
                <th className="p-2.5 text-right text-[11px] font-semibold" style={{ color: "var(--spyne-text-secondary)" }}>Human team</th>
                <th className="p-2.5 text-right text-[11px] font-semibold" style={{ color: "var(--spyne-primary)" }}>Vini</th>
              </tr>
            </thead>
            <tbody>
              {PARITY_WEEK4.map((r) => (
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
          All lift shown is after-hours and overflow only. Your team's daytime numbers are unchanged. Vini adds on top, it does not take from your advisors.
        </span>
      </div>
    </div>
  )
}

function CallsScreen({ week }: { week: TrainingWeek }) {
  if (week === 0) {
    return (
      <Card>
        <EmptyState glyph="call" title="Vini is not taking calls yet" helper="Turn on after-hours answering and the first customer who calls after close appears here in real time." />
      </Card>
    )
  }
  const visible = LIVE_CALL_FEED.filter((c) => c.weekGate <= week)
  return (
    <Card className="!p-0" style={{ overflow: "hidden" }}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr style={{ background: "var(--spyne-page-bg)" }}>
              {["Customer", "Vehicle", "Intent", "Handled by", "Outcome", "Time"].map((h) => (
                <th key={h} className="p-3 text-left text-[10.5px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((c) => (
              <tr key={c.id} style={{ borderTop: "1px solid var(--spyne-border)" }}>
                <td className="p-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold" style={{ background: "var(--spyne-page-bg)", color: "var(--spyne-text-secondary)" }}>{c.initials}</span>
                    <div>
                      <div className="text-[13px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>{c.customer}</div>
                      <div className="text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>{c.context}</div>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-[12.5px]" style={{ color: "var(--spyne-text-secondary)" }}>{c.vehicle}</td>
                <td className="p-3"><Pill severity="neutral"><MaterialSymbol name={c.intentGlyph} size={12} />{c.intent}</Pill></td>
                <td className="p-3">
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium" style={{ color: c.isVini ? "var(--spyne-primary)" : "var(--spyne-text-primary)" }}>
                    <MaterialSymbol name={c.isVini ? "smart_toy" : "person"} size={14} />
                    {c.handledBy}
                  </span>
                </td>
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

function SettingsScreen({ week }: { week: TrainingWeek }) {
  const overflowState = week >= 3 ? "active" : week === 2 ? "setup" : "locked"
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <Card>
          <div className="mb-2 text-[14px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Agent persona</div>
          {PERSONA_SETTINGS.map((s) => (
            <div key={s.label} className="flex items-center gap-3 border-b py-3 last:border-0" style={{ borderColor: "var(--spyne-border)" }}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ background: "var(--spyne-primary-soft)", color: "var(--spyne-primary)" }}>
                <MaterialSymbol name={s.glyph} size={17} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>{s.label}</div>
                <div className="text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>{s.helper}</div>
              </div>
              <span className="shrink-0 text-[12px] font-medium" style={{ color: "var(--spyne-text-secondary)" }}>{s.value}</span>
            </div>
          ))}
        </Card>
        <Card>
          <div className="mb-2 text-[14px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Coverage</div>
          <div className="flex items-center gap-3 border-b py-3" style={{ borderColor: "var(--spyne-border)" }}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ background: "var(--spyne-primary-soft)", color: "var(--spyne-primary)" }}><MaterialSymbol name="bedtime" size={17} /></span>
            <div className="min-w-0 flex-1"><div className="text-[13px] font-semibold">After-hours answering</div><div className="text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>Evenings, Sundays, holidays. Starts Week 1.</div></div>
            <Pill severity={week > 0 ? "success" : "neutral"}>{week > 0 ? "On" : "Off"}</Pill>
          </div>
          <div className="flex items-center gap-3 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ background: "var(--spyne-primary-soft)", color: "var(--spyne-primary)" }}><MaterialSymbol name="groups" size={17} /></span>
            <div className="min-w-0 flex-1"><div className="text-[13px] font-semibold">Daytime overflow</div><div className="text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>Vini answers daytime calls only when all advisors are busy</div></div>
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
            <div><div className="text-[14px] font-bold">Pause Vini</div><div className="text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>Stop all calls immediately. Your team keeps answering as normal.</div></div>
          </div>
          <button className="mt-3 w-full rounded-lg py-2.5 text-[13px] font-semibold" style={{ background: "var(--spyne-surface)", color: "var(--spyne-text-primary)", border: "1px solid var(--spyne-border)", cursor: "pointer" }}>Pause agent</button>
        </Card>
        <Card>
          <div className="mb-2.5 text-[14px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Operating principles</div>
          <div className="flex flex-col gap-2.5">
            {OPERATING_PRINCIPLES.map((p) => (
              <div key={p} className="flex items-start gap-2">
                <MaterialSymbol name="check_circle" size={15} />
                <span className="text-[12.5px]" style={{ color: "var(--spyne-text-secondary)" }}>{p}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

/** Graduation overlay — the seam between Training Mode and the real console. Reuses the same "proactive push" pattern as the week-3 nudge, escalated to a full-screen moment. */
function GraduationOverlay({ onGoConsole }: { onGoConsole: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6" style={{ background: "rgba(16,24,40,.55)", backdropFilter: "blur(6px)" }}>
      <div className="w-full max-w-[480px] rounded-2xl p-6" style={{ background: "var(--spyne-surface)", boxShadow: "0 12px 32px rgba(0,0,0,.2)" }}>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full text-white" style={{ background: "linear-gradient(135deg, #7C3AED, #DB2777)" }}>
            <MaterialSymbol name="workspace_premium" size={22} />
          </span>
          <div>
            <div className="text-[10.5px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-primary)" }}>Week 4 · Complete</div>
            <div className="text-[16px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>Vini has completed training</div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-lg p-2.5 text-center" style={{ background: "var(--spyne-page-bg)" }}><div className="text-[17px] font-bold tabular-nums">112</div><div className="text-[10px]" style={{ color: "var(--spyne-text-muted)" }}>calls captured</div></div>
          <div className="rounded-lg p-2.5 text-center" style={{ background: "var(--spyne-page-bg)" }}><div className="text-[17px] font-bold tabular-nums">27</div><div className="text-[10px]" style={{ color: "var(--spyne-text-muted)" }}>appts booked</div></div>
          <div className="rounded-lg p-2.5 text-center" style={{ background: "var(--spyne-page-bg)" }}><div className="text-[17px] font-bold tabular-nums">94%</div><div className="text-[10px]" style={{ color: "var(--spyne-text-muted)" }}>pickup rate</div></div>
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

export function ServiceTrainingMode({ onGraduate }: { onGraduate: (graduatedOn: string) => void }) {
  const [tab, setTab] = useState<TrainingTab>("home")
  const [week, setWeek] = useState<TrainingWeek>(1)
  const [dmsConnected, setDmsConnected] = useState(false)
  const [showGraduation, setShowGraduation] = useState(false)

  const goAhead = () => setWeek((w) => (Math.min(4, w + 1) as TrainingWeek))

  return (
    <div className="flex h-full min-h-[calc(100vh-52px)]">
      {/* training-specific sidebar, replacing the normal Service sub-nav */}
      <aside className="flex w-[230px] shrink-0 flex-col gap-4 p-4" style={{ background: "var(--spyne-surface)", borderRight: "1px solid var(--spyne-border)" }}>
        <div className="flex items-center gap-2 px-1 pb-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg text-[14px] font-bold text-white" style={{ background: "var(--spyne-primary)" }}>V</span>
          <span className="text-[15px] font-bold">Vini</span>
        </div>
        <nav className="flex flex-col gap-1">
          {TRAINING_TABS.map((t) => (
            <button
              key={t.id}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[13.5px] font-medium"
              style={{
                background: tab === t.id ? "var(--spyne-primary-soft)" : "transparent",
                color: tab === t.id ? "var(--spyne-primary)" : "var(--spyne-text-secondary)",
                border: "none",
                cursor: "pointer",
              }}
              onClick={() => setTab(t.id)}
            >
              <MaterialSymbol name={t.glyph} size={17} />
              {t.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          <ProgressFooter week={week} />
          {/* mock-only demo controls, mirrors the Sales artifact's flow-switcher panel */}
          <div className="rounded-xl p-3" style={{ background: "var(--spyne-page-bg)", border: "1px dashed var(--spyne-border-strong, var(--spyne-border))" }}>
            <div className="mb-1.5 text-[9.5px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>Demo controls</div>
            <div className="mb-2 flex flex-wrap gap-1">
              {[0, 1, 2, 3, 4].map((w) => (
                <button
                  key={w}
                  className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{ background: week === w ? "var(--spyne-primary)" : "var(--spyne-surface)", color: week === w ? "#fff" : "var(--spyne-text-muted)", border: "1px solid var(--spyne-border)", cursor: "pointer" }}
                  onClick={() => setWeek(w as TrainingWeek)}
                >
                  {w === 0 ? "Day 0" : w}
                </button>
              ))}
            </div>
            <button
              className="w-full rounded-lg px-2 py-1.5 text-[10.5px] font-semibold"
              style={{ background: dmsConnected ? "var(--spyne-success-subtle)" : "var(--spyne-surface)", color: dmsConnected ? "var(--spyne-success-text)" : "var(--spyne-text-muted)", border: "1px solid var(--spyne-border)", cursor: "pointer" }}
              onClick={() => setDmsConnected((v) => !v)}
            >
              {dmsConnected ? "✓ DMS connected" : "DMS not connected"}
            </button>
            {week === 4 && (
              <button
                className="mt-2 w-full rounded-lg px-2 py-1.5 text-[10.5px] font-semibold text-white"
                style={{ background: "linear-gradient(135deg, #7C3AED, #DB2777)", border: "none", cursor: "pointer" }}
                onClick={() => setShowGraduation(true)}
              >
                🎓 Graduate to console
              </button>
            )}
          </div>
        </div>
      </aside>

      <div className="flex-1 overflow-y-auto p-5">
        {tab === "home" && <HomeScreen week={week} dmsConnected={dmsConnected} onGoAhead={goAhead} onGoto={setTab} />}
        {tab === "journey" && <JourneyScreen week={week} />}
        {tab === "dashboard" && <DashboardScreen week={week} />}
        {tab === "calls" && <CallsScreen week={week} />}
        {tab === "settings" && <SettingsScreen week={week} />}
      </div>

      {showGraduation && (
        <GraduationOverlay
          onGoConsole={() => {
            onGraduate(WEEK_PLAN[3].dateLabel)
          }}
        />
      )}
    </div>
  )
}

export default ServiceTrainingMode
