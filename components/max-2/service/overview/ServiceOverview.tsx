"use client"

/**
 * Service Overview — a STATUS BOARD + CONTROL PLANE: "is my AI working, what is
 * it worth (credibly), and what needs me today" — with every section deep-linking
 * to its own tab. Deep analytics lives in the Reports sub-tab.
 */

import { MaterialSymbol } from "@/components/max-2/material-symbol"
import {
  SectionLabel,
  StatusBanner,
  EmptyState,
  SEVERITY,
  type Severity,
} from "@/components/max-2/sales/console-v2/shared"
import { useState, useEffect } from "react"
import {
  ROOFTOP,
  AGENT_HEALTH,
  SERVICE_AGENTS,
  moduleNarrative,
  APPOINTMENTS_TODAY,
  CALLBACKS_DUE,
  DELTAS,
  ACTIVE_CAMPAIGNS,
  ATTENTION_ITEMS,
  VALUE_SNAPSHOTS,
  valueTier,
  fmtRooftopTime,
  type AppointmentStatus,
  type ValueSnapshot,
  type ValueTier,
  type AgentState,
  type AgentModuleData,
} from "./data"

const money = (n: number) => `$${n.toLocaleString("en-US")}`

const APPT_TONE: Record<AppointmentStatus, { severity: Severity; label: string }> = {
  confirmed: { severity: "success", label: "Confirmed" },
  at_risk: { severity: "warning", label: "At risk" },
  no_show: { severity: "danger", label: "No-show" },
  completed: { severity: "neutral", label: "Done" },
}

function Pill({ severity, children }: { severity: Severity; children: React.ReactNode }) {
  const t = SEVERITY[severity]
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
      style={{ background: t.fill, color: t.ink, border: `1px solid ${t.border}` }}
    >
      {children}
    </span>
  )
}

function Card({
  children,
  className = "",
  onClick,
}: {
  children: React.ReactNode
  className?: string
  onClick?: () => void
}) {
  return (
    <div
      className={`rounded-xl p-4 ${onClick ? "cursor-pointer transition-shadow hover:shadow-md" : ""} ${className}`}
      style={{ background: "var(--spyne-surface)", border: "1px solid var(--spyne-border)" }}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

function Delta({ today, prior }: { today: number; prior: number }) {
  if (prior === 0) return null
  const pct = Math.round(((today - prior) / prior) * 100)
  const up = pct >= 0
  return (
    <span
      className="text-[10.5px] font-semibold tabular-nums"
      style={{ color: up ? "var(--spyne-success-text)" : "var(--spyne-danger-text)" }}
    >
      {up ? "↑" : "↓"} {Math.abs(pct)}%
    </span>
  )
}

/**
 * LinkableSection — a section header that doubles as a deep-link to its tab,
 * turning the Overview into a control plane. Falls back to a plain label when
 * no navigation handler is wired.
 */
function LinkableSection({
  glyph,
  text,
  hint,
  onOpen,
}: {
  glyph: string
  text: string
  hint?: string
  onOpen?: () => void
}) {
  if (!onOpen) return <SectionLabel glyph={glyph} text={text} hint={hint} />
  return (
    <button
      onClick={onOpen}
      className="group mb-2 flex w-full items-center gap-1.5 text-left"
      style={{ background: "transparent", border: "none", padding: 0, cursor: "pointer" }}
    >
      <SectionLabel glyph={glyph} text={text} hint={hint} />
      <span
        className="opacity-40 transition-opacity group-hover:opacity-90"
        style={{ color: "var(--spyne-primary)" }}
      >
        <MaterialSymbol name="chevron_right" size={16} />
      </span>
    </button>
  )
}

/**
 * ValueHero — credible ROI in three layers of decreasing certainty:
 *  1) Floor: verifiable events in the dealer's own DMS/scheduler (never zero).
 *  2) Estimate: transparent, using the dealer's OWN editable avg RO value.
 *  3) Proof: invoiced ROs, locked until DMS closed-RO attribution connects.
 * Every tier leads with the floor, so nothing ever reads as "empty".
 */
function ValueHero({
  v,
  roValue,
  onRoValue,
}: {
  v: ValueSnapshot
  roValue: number
  onRoValue: (n: number) => void
}) {
  const tier = valueTier(v)
  const estRevenue = v.apptsShown * roValue

  return (
    <div
      className="rounded-2xl p-5 text-white"
      style={{ background: "linear-gradient(120deg, #2a1a5e 0%, #522EBF 70%, #6843CC 100%)" }}
    >
      {/* Layer 1 — verifiable events (the floor) */}
      <div className="text-[10.5px] font-bold uppercase tracking-widest opacity-80">
        What your AI did · {v.monthLabel}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            [v.afterHoursCalls, "calls captured after-hours"],
            [v.apptsBooked, "appointments booked"],
            [v.apptsShown, "showed up"],
            [v.callsHandled, "calls handled"],
          ] as [number, string][]
        ).map(([n, l]) => (
          <div key={l} className="rounded-xl p-2.5" style={{ background: "rgba(255,255,255,.08)" }}>
            <div className="text-[20px] font-bold tabular-nums">{n.toLocaleString("en-US")}</div>
            <div className="text-[9.5px] font-medium uppercase tracking-wide opacity-70">{l}</div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11px] opacity-70">
        Every number above is a real event in your DMS &amp; scheduler — verify any of them.
      </p>

      {/* Layer 2 — transparent, dealer-owned estimate */}
      <div className="mt-4 rounded-xl p-3.5" style={{ background: "rgba(255,255,255,.10)" }}>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-[10.5px] font-bold uppercase tracking-widest opacity-80">
            Estimated service revenue
          </span>
          {tier === "building" && v.deltaVsLastMonthPct > 0 && (
            <span className="text-[12px] font-semibold tabular-nums" style={{ color: "#5EEAA4" }}>
              ↑ {v.deltaVsLastMonthPct}% vs last month
            </span>
          )}
        </div>
        <div className="mt-1 text-[30px] font-extrabold leading-none tabular-nums">
          ≈ {money(Math.round(estRevenue))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px] opacity-90">
          <span>{v.apptsShown} shown ×</span>
          <span
            className="inline-flex items-center rounded-md px-1.5 py-0.5"
            style={{ background: "rgba(255,255,255,.16)" }}
          >
            $
            <input
              type="number"
              value={roValue}
              onChange={(e) => onRoValue(Math.max(0, Number(e.target.value) || 0))}
              className="w-[54px] bg-transparent text-white outline-none tabular-nums"
              aria-label="Average repair order value"
            />
          </span>
          <span>avg repair order — your number, edit it. Gross revenue, not profit, vs your {money(v.mrr)}/mo.</span>
        </div>
      </div>

      {/* Layer 3 — the real proof, when it connects */}
      <div className="mt-2 flex items-center gap-1.5 text-[11.5px] opacity-75">
        <MaterialSymbol name="lock" size={13} />
        <span>Invoiced ROs from AI-booked appointments — unlocks when your DMS closed-RO data connects.</span>
      </div>
    </div>
  )
}

const DIR_GLYPH: Record<string, string> = {
  Inbound: "call_received",
  Outbound: "campaign",
  Recall: "gpp_maybe",
}

function ModuleStat({ big, label }: { big: React.ReactNode; label: string }) {
  return (
    <div className="rounded-lg p-2" style={{ background: "var(--spyne-page-bg)" }}>
      <div className="text-[17px] font-bold tabular-nums" style={{ color: "var(--spyne-text-primary)" }}>
        {big}
      </div>
      <div className="text-[9.5px] font-medium uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
        {label}
      </div>
    </div>
  )
}

/**
 * AgentModule — pluggable, state-adaptive agent card.
 * Not entitled → upsell teaser (future-agent extensibility).
 * Entitled → asymmetric render (IB coverage/trust, OB opportunity/ROI), with a
 * primary CTA + an optional secondary on-ramp (IB overflow, OB manual-data path).
 * Degraded → reassurance ("we're on it"), never a to-do the dealer can't action.
 */
function AgentModule({
  a,
  state,
  onNavigate,
}: {
  a: AgentModuleData
  state: AgentState
  onNavigate?: (subLabel: string) => void
}) {
  if (!a.entitled) {
    return (
      <div
        className="flex flex-col gap-2 rounded-xl p-4"
        style={{ background: "var(--spyne-page-bg)", border: "1px dashed var(--spyne-border-strong, var(--spyne-border))" }}
      >
        <div className="flex items-center gap-2">
          <MaterialSymbol name={DIR_GLYPH[a.direction]} size={16} />
          <span className="text-[13px] font-semibold" style={{ color: "var(--spyne-text-secondary)" }}>
            {a.direction}
          </span>
          <Pill severity="neutral">Not added</Pill>
        </div>
        <p className="text-[13px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
          {a.teaser?.headline}
        </p>
        <p className="text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>
          {a.teaser?.sub}
        </p>
        <button
          className="mt-1 self-start rounded-lg px-3 py-1.5 text-[12px] font-semibold"
          style={{ background: "var(--spyne-primary-soft)", color: "var(--spyne-primary)" }}
        >
          + Add {a.direction}
        </button>
      </div>
    )
  }

  const n = moduleNarrative(a.direction, state, a.ob)
  const sev: Severity = a.health === "up" ? "success" : a.health === "degraded" ? "warning" : "danger"
  const isIB = a.direction === "Inbound"
  const accent = isIB ? "var(--spyne-info-text, #0369A1)" : "var(--spyne-success-text)"
  const degraded = a.health === "degraded"

  return (
    <div
      className="flex flex-col gap-3 rounded-xl p-4"
      style={{ background: "var(--spyne-surface)", border: "1px solid var(--spyne-border)", borderTop: `3px solid ${accent}` }}
    >
      <div className="flex items-center gap-2">
        <MaterialSymbol name={DIR_GLYPH[a.direction]} size={16} />
        <span className="text-[14px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
          {a.direction} agent
        </span>
        <Pill severity={sev}>{a.health === "up" ? "Live" : a.health === "degraded" ? "Degraded" : "Down"}</Pill>
        <span className="ml-auto text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>
          {a.callsToday} calls today
        </span>
      </div>

      {/* asymmetric lead: IB = coverage/trust, OB = opportunity/ROI */}
      <p className="text-[12.5px] font-medium" style={{ color: accent }}>
        {n.lead}
      </p>

      {/* asymmetric hero metrics */}
      {isIB && a.ib && (
        <div className="grid grid-cols-3 gap-2">
          <ModuleStat big={a.ib.afterHoursCaptured} label="captured after-hours" />
          <ModuleStat big={`${a.ib.resolvedPct}%`} label="resolved by AI" />
          <ModuleStat big={a.ib.callsHandled.toLocaleString("en-US")} label="calls handled" />
        </div>
      )}
      {!isIB && a.ob && (
        <div className="grid grid-cols-3 gap-2">
          <ModuleStat big={`${a.ob.typesActive}/${a.ob.typesAvailable}`} label="campaign types" />
          <ModuleStat
            big={`$${Math.round(a.ob.untappedLow / 1000)}–${Math.round(a.ob.untappedHigh / 1000)}K`}
            label="untapped (modeled)"
          />
          <ModuleStat big={a.ob.apptsPerRooftop} label="appts / rooftop" />
        </div>
      )}

      {/* degraded: reassurance, not a dealer to-do (this is Spyne-side) */}
      {degraded && a.degradedReason && (
        <div className="flex items-start gap-1.5 rounded-lg p-2" style={{ background: "var(--spyne-page-bg)" }}>
          <span style={{ color: "var(--spyne-text-muted)" }}>
            <MaterialSymbol name="info" size={14} />
          </span>
          <p className="text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>
            {a.degradedReason}{" "}
            <button
              className="font-semibold"
              style={{ color: "var(--spyne-primary)", background: "transparent", border: "none", padding: 0, cursor: "pointer" }}
              onClick={() => onNavigate?.("Action Items")}
            >
              View status
            </button>
          </p>
        </div>
      )}

      {/* primary CTA + optional secondary on-ramp (overflow / manual-data) */}
      {(n.cta || n.secondary) && (
        <div className="flex flex-col gap-1.5">
          {n.cta && (
            <button
              className="self-start rounded-lg px-3 py-1.5 text-[12px] font-semibold"
              style={{ background: "var(--spyne-primary)", color: "#fff", border: "none", cursor: "pointer" }}
              onClick={() => onNavigate?.(n.ctaTarget)}
            >
              {n.cta}
            </button>
          )}
          {n.secondary && (
            <button
              className="self-start text-[11.5px] font-semibold"
              style={{ background: "transparent", border: "none", padding: 0, color: "var(--spyne-primary)", cursor: "pointer" }}
              onClick={() => onNavigate?.(n.secondary!.target)}
            >
              {n.secondary.label} →
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export function ServiceOverview({
  onNavigate,
  graduatedOn,
  onBackToTraining,
}: {
  onNavigate?: (subLabel: string) => void
  /** Set once Training Mode hands off (ServiceTrainingMode's onGraduate) — surfaces the CS shadow-period chip. Omit for no change to today's Overview. */
  graduatedOn?: string
  /** Demo-only: lets a reviewer step back into Training Mode after graduating, since the handoff is otherwise one-way. Only rendered alongside the graduation chip. */
  onBackToTraining?: () => void
}) {
  // Mock-only tier switcher — demos the modular value hero. Remove at live wiring.
  const [demoTier, setDemoTier] = useState<ValueTier>("proving")
  // Mock-only state switcher — walks the agent modules through the state-ladder.
  const [agentState, setAgentState] = useState<AgentState>("performing")
  const snapshot = VALUE_SNAPSHOTS[demoTier]
  // Dealer-owned avg RO value (Layer 2 credibility). Resets when the demo tier changes.
  const [roValue, setRoValue] = useState<number>(snapshot.avgRoValue)
  useEffect(() => {
    setRoValue(VALUE_SNAPSHOTS[demoTier].avgRoValue)
  }, [demoTier])

  const [dismissed, setDismissed] = useState<string[]>([])
  const visibleAttention = ATTENTION_ITEMS.filter((it) => !dismissed.includes(it.id))

  const degraded = AGENT_HEALTH.filter((a) => a.status !== "up")
  const atRisk = APPOINTMENTS_TODAY.filter((a) => a.status === "at_risk").length
  const noShows = APPOINTMENTS_TODAY.filter((a) => a.status === "no_show").length
  const upcoming = APPOINTMENTS_TODAY.filter((a) => a.status === "confirmed" || a.status === "at_risk")
  const overdue = CALLBACKS_DUE.filter((c) => c.overdue)
  const queue = [...CALLBACKS_DUE].sort((a, b) => Number(b.overdue) - Number(a.overdue) || b.ageMinutes - a.ageMinutes)

  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-5 p-5">
      {/* header */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-[19px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>
            Service · Overview
          </h1>
          <p className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>
            {ROOFTOP.name} · all times in rooftop time
          </p>
          {graduatedOn && (
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold" style={{ color: "var(--spyne-primary)" }}>
                <MaterialSymbol name="workspace_premium" size={13} />
                Graduated from training {graduatedOn} · CS shadow period for the next 30 days
              </p>
              {onBackToTraining && (
                <button
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                  style={{ background: "var(--spyne-page-bg)", color: "var(--spyne-text-secondary)", border: "1px dashed var(--spyne-border-strong, var(--spyne-border))", cursor: "pointer" }}
                  onClick={onBackToTraining}
                  title="Demo only — revisit Training Mode"
                >
                  <MaterialSymbol name="undo" size={12} />
                  Back to Training Mode
                </button>
              )}
            </div>
          )}
        </div>
        <Pill severity={degraded.length ? "warning" : "success"}>
          <MaterialSymbol name={degraded.length ? "warning" : "check_circle"} size={14} />
          {degraded.length ? "Attention needed" : "All systems go"}
        </Pill>
      </div>

      {/* value module — first thing the dealer sees */}
      <section>
        <ValueHero v={snapshot} roValue={roValue} onRoValue={setRoValue} />
        {/* mock-only: demo the three tiers */}
        <div className="mt-1.5 flex items-center gap-1.5">
          <span className="text-[9.5px] uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
            demo tier
          </span>
          {(["proving", "building", "early"] as ValueTier[]).map((t) => (
            <button
              key={t}
              className="rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize"
              style={{
                background: demoTier === t ? "var(--spyne-primary-soft)" : "transparent",
                color: demoTier === t ? "var(--spyne-primary)" : "var(--spyne-text-muted)",
                border: "1px solid var(--spyne-border)",
              }}
              onClick={() => setDemoTier(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      {/* NEEDS YOU TODAY — only true action items. Everything else (agent
          self-healing, positive metrics) lives on its own card, not here,
          so the badge count stays trustworthy. */}
      <section>
        <LinkableSection
          glyph="priority_high"
          text="Needs you today"
          hint={visibleAttention.length ? `${visibleAttention.length} to handle` : undefined}
          onOpen={onNavigate ? () => onNavigate("Action Items") : undefined}
        />
        {visibleAttention.length === 0 ? (
          <Card>
            <EmptyState glyph="task_alt" title="Nothing needs you" helper="The agent is handling everything within thresholds." />
          </Card>
        ) : (
          <div className="flex flex-col gap-2">
            {visibleAttention.map((it, i) => {
              const t = SEVERITY[it.severity]
              return (
                <div
                  key={it.id}
                  className="flex items-center gap-3 rounded-xl p-3.5"
                  style={{
                    background: i === 0 ? t.fill : "var(--spyne-surface)",
                    border: `1px solid ${i === 0 ? t.border : "var(--spyne-border)"}`,
                  }}
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                    style={{ background: i === 0 ? "rgba(255,255,255,.5)" : t.fill, color: t.ink }}
                  >
                    <MaterialSymbol name={it.glyph} size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={`truncate font-semibold ${i === 0 ? "text-[14px]" : "text-[13px]"}`} style={{ color: "var(--spyne-text-primary)" }}>
                      {it.title}
                    </p>
                    <p className="truncate text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>
                      {it.detail}
                    </p>
                  </div>
                  <button
                    className="shrink-0 rounded-lg px-3 py-1.5 text-[12px] font-semibold"
                    style={{ background: "var(--spyne-primary)", color: "#fff", border: "none", cursor: "pointer" }}
                    onClick={() => onNavigate?.(it.linkTarget)}
                  >
                    {it.ctaLabel}
                  </button>
                  <button
                    title="Mark handled"
                    className="shrink-0 rounded-full p-1.5"
                    style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--spyne-text-muted)" }}
                    onClick={() => setDismissed((d) => [...d, it.id])}
                  >
                    <MaterialSymbol name="check_circle" size={20} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* your agents — pluggable, state-adaptive modules over the shared spine */}
      <section>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <SectionLabel glyph="smart_toy" text="Your agents" hint="each renders by its own state" />
          {/* mock-only: walk the state-ladder to demo the modular behavior */}
          <div className="flex items-center gap-1.5">
            <span className="text-[9.5px] uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
              demo state
            </span>
            {(["not_live", "early", "performing", "green"] as AgentState[]).map((s) => (
              <button
                key={s}
                className="rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize"
                style={{
                  background: agentState === s ? "var(--spyne-primary-soft)" : "transparent",
                  color: agentState === s ? "var(--spyne-primary)" : "var(--spyne-text-muted)",
                  border: "1px solid var(--spyne-border)",
                }}
                onClick={() => setAgentState(s)}
              >
                {s.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_AGENTS.map((a) => (
            <AgentModule key={a.agentId} a={a} state={agentState} onNavigate={onNavigate} />
          ))}
        </div>
      </section>

      {/* deltas */}
      <section>
        <LinkableSection
          glyph="trending_up"
          text="Today vs. usual"
          hint="vs yesterday · vs 7-day avg"
          onOpen={onNavigate ? () => onNavigate("Reports") : undefined}
        />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {DELTAS.map((d) => (
            <Card key={d.key} className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span style={{ color: "var(--spyne-text-muted)" }}>
                  <MaterialSymbol name={d.glyph} size={16} />
                </span>
                <div className="flex gap-2">
                  <Delta today={d.today} prior={d.yesterday} />
                  <Delta today={d.today} prior={d.last7Avg} />
                </div>
              </div>
              <div className="text-[22px] font-bold leading-none tabular-nums" style={{ color: "var(--spyne-text-primary)" }}>
                {d.today}
              </div>
              <div className="text-[10px] font-medium uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
                {d.label}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* today's appointments */}
        <section className="min-w-0">
          <LinkableSection
            glyph="event"
            text="Today's appointments"
            hint={`${upcoming.length} upcoming · ${atRisk} at risk · ${noShows} no-show`}
            onOpen={onNavigate ? () => onNavigate("Appointments") : undefined}
          />
          <Card className="p-0">
            {APPOINTMENTS_TODAY.length === 0 ? (
              <EmptyState glyph="event_busy" title="No appointments today" />
            ) : (
              <ul>
                {APPOINTMENTS_TODAY.map((a, i) => {
                  const tone = APPT_TONE[a.status]
                  return (
                    <li
                      key={a.id}
                      className={`flex items-center gap-3 px-4 py-2.5 ${onNavigate ? "cursor-pointer" : ""}`}
                      style={{ borderTop: i ? "1px solid var(--spyne-border-subtle, var(--spyne-border))" : "none" }}
                      onClick={() => onNavigate?.("Appointments")}
                    >
                      <span className="w-[64px] shrink-0 text-[12px] font-semibold tabular-nums" style={{ color: "var(--spyne-text-secondary)" }}>
                        {fmtRooftopTime(a.time)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium" style={{ color: "var(--spyne-text-primary)" }}>
                          {a.customerName}
                        </p>
                        <p className="truncate text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>
                          {a.vehicle} · adv. {a.advisor}
                        </p>
                      </div>
                      <Pill severity={tone.severity}>{tone.label}</Pill>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>
        </section>

        {/* SLA callback queue */}
        <section className="min-w-0">
          <LinkableSection
            glyph="phone_callback"
            text="Callback queue"
            hint={overdue.length ? `${overdue.length} past SLA` : "all within SLA"}
            onOpen={onNavigate ? () => onNavigate("Action Items") : undefined}
          />
          <Card className="p-0">
            {queue.length === 0 ? (
              <EmptyState glyph="task_alt" title="All callbacks handled" helper="Nothing due. New callbacks appear here as the agent creates them." />
            ) : (
              <ul>
                {queue.map((c, i) => (
                  <li
                    key={c.id}
                    className={`flex items-center gap-3 px-4 py-2.5 ${onNavigate ? "cursor-pointer" : ""}`}
                    style={{ borderTop: i ? "1px solid var(--spyne-border-subtle, var(--spyne-border))" : "none" }}
                    onClick={() => onNavigate?.("Action Items")}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium" style={{ color: "var(--spyne-text-primary)" }}>
                        {c.customerName}
                      </p>
                      <p className="truncate text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>
                        {c.intent} · due {fmtRooftopTime(c.dueAt)}
                      </p>
                    </div>
                    <Pill severity={c.overdue ? "danger" : "neutral"}>
                      {c.overdue ? `${c.ageMinutes}m over` : "on time"}
                    </Pill>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>
      </div>

      {/* active campaigns */}
      <section>
        <LinkableSection
          glyph="campaign"
          text="Active campaigns"
          hint="outbound"
          onOpen={onNavigate ? () => onNavigate("Campaigns") : undefined}
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {ACTIVE_CAMPAIGNS.map((c) => (
            <Card key={c.id} className="flex items-center justify-between gap-2" onClick={onNavigate ? () => onNavigate("Campaigns") : undefined}>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
                  {c.name}
                </p>
                <p className="text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>
                  {c.type} · {c.sentToday} sent · {c.responses} replies
                </p>
              </div>
              <Pill severity={c.status === "running" ? "success" : "neutral"}>{c.status}</Pill>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}

export default ServiceOverview
