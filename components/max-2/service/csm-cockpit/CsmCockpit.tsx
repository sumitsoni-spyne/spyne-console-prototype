"use client"

/**
 * CSM Cockpit — Retention & Expansion.
 *
 * A CSM's daily priority list across their rooftop book. Two independent
 * lenses per rooftop — "needs help" (risk) and "opportunity" (upsell/
 * cross-sell) — are never blended into one score, because a rooftop can be
 * Green AND have an opportunity (Honda DTLA), or Critical with nothing to
 * upsell into (Sport Durst). Lifecycle (Training vs Steady-state) is a third,
 * separate axis again.
 */

import { useMemo, useState } from "react"
import { MaterialSymbol } from "@/components/max-2/material-symbol"
import { SEVERITY, SectionLabel, StatTile, EmptyState, type Severity } from "@/components/max-2/sales/console-v2/shared"
import { INITIAL_ROOFTOPS, RISK_LABEL, priorityScore, fmtMoney, type Rooftop, type RiskLevel } from "./data"

const RISK_TO_SEVERITY: Record<RiskLevel, Severity> = {
  critical: "danger",
  risk: "warning",
  stable: "info",
  green: "success",
}

type FilterKey = "all" | "critical" | "risk" | "opportunity" | "training"

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "critical", label: "Critical" },
  { key: "risk", label: "At Risk" },
  { key: "opportunity", label: "Has Opportunity" },
  { key: "training", label: "In Training" },
]

function Pill({ severity, children }: { severity: Severity; children: React.ReactNode }) {
  const t = SEVERITY[severity]
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
      style={{ background: t.fill, color: t.ink, border: `1px solid ${t.border}` }}
    >
      {children}
    </span>
  )
}

function Card({ children, className = "", onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div
      className={`rounded-xl ${onClick ? "cursor-pointer transition-shadow hover:shadow-md" : ""} ${className}`}
      style={{ background: "var(--spyne-surface)", border: "1px solid var(--spyne-border)" }}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

function Sparkline({ data, w = 120, h = 32 }: { data: number[]; w?: number; h?: number }) {
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * (w - 4) + 2
    const y = h - 4 - ((v - min) / range) * (h - 8)
    return [x, y] as const
  })
  const line = pts.map((p) => p.join(",")).join(" ")
  const area = `2,${h - 2} ${line} ${w - 2},${h - 2}`
  const last = pts[pts.length - 1]
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <polygon points={area} fill="var(--spyne-primary-soft)" opacity={0.7} />
      <polyline points={line} fill="none" stroke="var(--spyne-primary)" strokeWidth={1.6} />
      <circle cx={last[0]} cy={last[1]} r={3} fill="var(--spyne-primary)" />
    </svg>
  )
}

export default function CsmCockpit() {
  const [rooftops, setRooftops] = useState<Rooftop[]>(INITIAL_ROOFTOPS)
  const [filter, setFilter] = useState<FilterKey>("all")
  const [selectedId, setSelectedId] = useState<string>(INITIAL_ROOFTOPS[0].id)
  const [noteDraft, setNoteDraft] = useState("")

  const rollup = useMemo(() => {
    const total = rooftops.length
    const green = rooftops.filter((r) => r.risk === "green").length
    const atRisk = rooftops.filter((r) => r.risk === "critical" || r.risk === "risk").length
    const oppTotal = rooftops.reduce((s, r) => s + (r.opportunity ? r.opportunity.value : 0), 0)
    const stale = rooftops.filter((r) => r.daysSinceContact >= 14).length
    return { total, green, atRisk, oppTotal, stale }
  }, [rooftops])

  const filtered = useMemo(() => {
    let rows = rooftops.slice()
    if (filter === "critical") rows = rows.filter((r) => r.risk === "critical")
    if (filter === "risk") rows = rows.filter((r) => r.risk === "risk")
    if (filter === "opportunity") rows = rows.filter((r) => r.opportunity)
    if (filter === "training") rows = rows.filter((r) => r.lifecycle === "training")
    return rows.sort((a, b) => priorityScore(b) - priorityScore(a))
  }, [rooftops, filter])

  const selected = rooftops.find((r) => r.id === selectedId) ?? filtered[0]

  function addNote() {
    const val = noteDraft.trim()
    if (!val || !selected) return
    setRooftops((prev) =>
      prev.map((r) => (r.id === selected.id ? { ...r, log: [{ t: "Just now", n: val }, ...r.log] } : r)),
    )
    setNoteDraft("")
  }

  return (
    <div className="mx-auto w-full max-w-[1360px] px-6 py-7">
      {/* header */}
      <div className="mb-1 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-primary)" }}>
            Spyne Internal · Customer Success — Concept
          </p>
          <h1 className="text-[26px] font-bold leading-tight" style={{ color: "var(--spyne-text-primary)" }}>
            Retention &amp; Expansion
          </h1>
        </div>
        <div className="text-[13px]" style={{ color: "var(--spyne-text-secondary)" }}>
          Book: <b style={{ color: "var(--spyne-text-primary)" }}>Priya M.</b> ·{" "}
          {`${rollup.total} rooftops · Sales & Service, IB+OB`}
        </div>
      </div>

      {/* rollup */}
      <div className="my-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile glyph="check_circle" tone="success" value={`${rollup.green}/${rollup.total}`} label="Rooftops at Green (≥3×)" />
        <StatTile glyph="error" tone="danger" value={rollup.atRisk} label="Critical + At-Risk" />
        <StatTile glyph="trending_up" tone="brand" value={fmtMoney(rollup.oppTotal)} label="Opportunity identified this book" />
        <StatTile glyph="schedule" tone="warning" value={rollup.stale} label="Not contacted in 14+ days" />
      </div>

      {/* controls */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => {
            const active = filter === f.key
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className="rounded-full px-3 py-1 text-[11.5px] font-semibold tracking-wide"
                style={
                  active
                    ? { background: "var(--spyne-primary)", color: "#fff" }
                    : { background: "var(--spyne-surface)", color: "var(--spyne-text-secondary)", border: "1px solid var(--spyne-border)" }
                }
              >
                {f.label}
              </button>
            )
          })}
        </div>
        <div className="text-[12px]" style={{ color: "var(--spyne-text-secondary)" }}>
          Sorted by <b style={{ color: "var(--spyne-text-primary)" }}>Priority</b> = risk severity + days since contact + opportunity size
        </div>
      </div>

      {/* board */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[380px_minmax(0,1fr)]">
        {/* list */}
        <div className="flex flex-col gap-2">
          {filtered.length === 0 && (
            <Card>
              <EmptyState glyph="filter_alt_off" title="No rooftops match this filter" helper="Try a different filter above." />
            </Card>
          )}
          {filtered.map((r) => {
            const isSelected = r.id === selected?.id
            return (
              <Card
                key={r.id}
                onClick={() => setSelectedId(r.id)}
                className="p-3"
                {...(isSelected ? { style: { background: "var(--spyne-primary-soft)", border: "1px solid var(--spyne-primary)" } } : {})}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[14.5px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
                    {r.name}
                  </div>
                  {r.lifecycle === "training" ? (
                    <Pill severity="brand">Training</Pill>
                  ) : (
                    <Pill severity={RISK_TO_SEVERITY[r.risk as RiskLevel]}>{RISK_LABEL[r.risk as RiskLevel]}</Pill>
                  )}
                </div>
                <div className="mt-0.5 text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>
                  {r.meta}
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {r.agents.map((a) => (
                      <span
                        key={a.code}
                        className="rounded px-1.5 py-0.5 font-mono text-[10px]"
                        style={{ background: "var(--spyne-page-bg)", color: "var(--spyne-text-secondary)", border: "1px solid var(--spyne-border)" }}
                      >
                        {a.code}
                        {a.roi != null ? ` ${a.roi}×` : ""}
                      </span>
                    ))}
                    {r.opportunity && <Pill severity="brand">{fmtMoney(r.opportunity.value)} opp</Pill>}
                  </div>
                  <div
                    className="whitespace-nowrap text-[11px] tabular-nums"
                    style={{ color: r.daysSinceContact >= 14 ? "var(--spyne-warning-ink)" : "var(--spyne-text-muted)", fontWeight: r.daysSinceContact >= 14 ? 600 : 400 }}
                  >
                    {r.daysSinceContact}d since contact
                  </div>
                </div>
              </Card>
            )
          })}
        </div>

        {/* detail */}
        <Card className="min-h-[520px] p-7">
          {!selected ? (
            <EmptyState glyph="storefront" title="Select a rooftop" />
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-start justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--spyne-border)" }}>
                <div>
                  <p className="mb-1 text-[22px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>
                    {selected.name}
                  </p>
                  <p className="text-[12.5px]" style={{ color: "var(--spyne-text-muted)" }}>
                    {selected.meta} · {selected.daysSinceContact} days since last CSM contact
                  </p>
                  {selected.trainingNote && (
                    <div
                      className="mt-2.5 rounded-lg border border-dashed p-2.5 text-[12.5px]"
                      style={{ borderColor: "var(--spyne-border)", color: "var(--spyne-text-secondary)" }}
                    >
                      <b style={{ color: "var(--spyne-text-primary)" }}>Training note —</b> {selected.trainingNote}
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-[28px] font-bold tabular-nums" style={{ color: "var(--spyne-text-primary)" }}>
                    {selected.agents.filter((a) => a.roi != null).map((a) => `${a.code} ${a.roi}×`).join(" · ") || "—"}
                  </div>
                  <div className="text-[10.5px] font-semibold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
                    Current ROI
                  </div>
                  <div className="mt-1">
                    <Sparkline data={selected.trend} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-lg p-4" style={{ background: "var(--spyne-page-bg)" }}>
                  <SectionLabel glyph="flag" text="Needs help" className="mb-2.5" />
                  {selected.riskSignals.length === 0 ? (
                    <p className="py-1.5 text-[13px] italic" style={{ color: "var(--spyne-text-muted)" }}>
                      Nothing flagged — no action needed here right now.
                    </p>
                  ) : (
                    selected.riskSignals.map((s, i) => (
                      <div key={i} className={i > 0 ? "mt-2.5 border-t pt-2.5" : ""} style={{ borderColor: "var(--spyne-border)" }}>
                        <div className="flex items-start justify-between gap-2 text-[13.5px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
                          <span>{s.label}</span>
                          <Pill severity="warning">{s.severity}</Pill>
                        </div>
                        <p className="my-1.5 text-[13px] leading-relaxed" style={{ color: "var(--spyne-text-secondary)" }}>
                          {s.detail}
                        </p>
                        <p className="text-[12.5px]" style={{ color: "var(--spyne-primary)" }}>
                          <b className="mr-1.5 font-mono text-[10.5px] uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
                            Do
                          </b>
                          {s.action}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                <div className="rounded-lg p-4" style={{ background: "var(--spyne-page-bg)" }}>
                  <SectionLabel glyph="auto_awesome" text="Opportunity" className="mb-2.5" />
                  {!selected.opportunity ? (
                    <p className="py-1.5 text-[13px] italic" style={{ color: "var(--spyne-text-muted)" }}>
                      No upsell/cross-sell opportunity identified yet.
                    </p>
                  ) : (
                    <div>
                      <div className="flex items-start justify-between gap-2 text-[13.5px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
                        <span>{selected.opportunity.label}</span>
                        <Pill severity="brand">{fmtMoney(selected.opportunity.value)}</Pill>
                      </div>
                      <p className="my-1.5 text-[13px] leading-relaxed" style={{ color: "var(--spyne-text-secondary)" }}>
                        {selected.opportunity.detail}
                      </p>
                      <p className="text-[12.5px]" style={{ color: "var(--spyne-primary)" }}>
                        <b className="mr-1.5 font-mono text-[10.5px] uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
                          Do
                        </b>
                        {selected.opportunity.action}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <SectionLabel glyph="history" text="Contact log" className="mb-2.5" />
                <div>
                  {selected.log.length === 0 ? (
                    <p className="py-1.5 text-[13px] italic" style={{ color: "var(--spyne-text-muted)" }}>
                      No contact logged yet.
                    </p>
                  ) : (
                    selected.log.map((l, i) => (
                      <div
                        key={i}
                        className="flex gap-2.5 py-2 text-[13px]"
                        style={{ borderTop: i > 0 ? "1px solid var(--spyne-border)" : "none" }}
                      >
                        <time className="whitespace-nowrap font-mono text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>
                          {l.t}
                        </time>
                        <span style={{ color: "var(--spyne-text-secondary)" }}>{l.n}</span>
                      </div>
                    ))
                  )}
                </div>
                <div className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addNote()}
                    placeholder={`Log a note for ${selected.name}…`}
                    className="flex-1 rounded-md px-2.5 py-2 text-[13px] outline-none"
                    style={{ background: "var(--spyne-page-bg)", border: "1px solid var(--spyne-border)", color: "var(--spyne-text-primary)" }}
                  />
                  <button
                    onClick={addNote}
                    className="rounded-md px-3.5 py-2 text-[13px] font-semibold text-white"
                    style={{ background: "var(--spyne-primary)" }}
                  >
                    Add
                  </button>
                </div>
              </div>
            </>
          )}
        </Card>
      </div>

      <footer className="mt-8 border-t pt-4 text-[12px] leading-relaxed" style={{ borderColor: "var(--spyne-border)", color: "var(--spyne-text-muted)" }}>
        <b style={{ color: "var(--spyne-text-secondary)" }}>What&apos;s real today vs. not yet:</b> ROI multiplier, state-ladder position, and
        quality signals are computable now from ClickHouse + SuperBryn. Root-cause diagnosis (&quot;why is appt-intent low&quot;) is{" "}
        <b style={{ color: "var(--spyne-text-secondary)" }}>not yet available</b> — tool results aren&apos;t logged today, only invocations, so
        this waits on the LLM-judge overlay. Days-since-contact and the action log need a lightweight CS-touch log that doesn&apos;t exist yet.
        Contract/MRR-per-rooftop depends on billing-data integration status, unconfirmed. A manager-level rollup across every CSM&apos;s book
        (feeding the same 4 headline numbers) is a related, separate surface — not built here.
      </footer>
    </div>
  )
}
