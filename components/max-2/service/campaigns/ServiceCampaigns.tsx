"use client"

/**
 * Service · Campaigns — the Intelligent Campaign Audit.
 * Landing = what's running + the opportunity teaser (mirrors the Outbound
 * agent card on Overview, in full). Audit = 5-step flow: Connect → Analyze →
 * Campaigns → Go live → Results. Nothing is contacted during analysis.
 */

import { useEffect, useState } from "react"
import { MaterialSymbol } from "@/components/max-2/material-symbol"
import { SectionLabel, ProcessingButton, SEVERITY, type Severity } from "@/components/max-2/sales/console-v2/shared"
import {
  ROOFTOP,
  CAMPAIGN_VALUE,
  LIVE_CAMPAIGNS,
  CAMPAIGN_TYPES_ACTIVE,
  CAMPAIGN_TYPES_AVAILABLE,
  DATA_SOURCES,
  MANUAL_TEMPLATE_COLUMNS,
  MANUAL_REQUEST_CHANNELS,
  SCAN_STEPS,
  SCAN_FINDINGS,
  CAMPAIGN_RECOMMENDATIONS,
  GO_LIVE_CHECKS,
  RESULT_KPIS,
  RESULT_CAMPAIGN_ROWS,
  MONTHLY_INTELLIGENCE,
  type LiveCampaign,
} from "./data"

const money = (n: number) => `$${n.toLocaleString("en-US")}`
const fmtK = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(1)}K` : money(n))

const SOURCE_GLYPH: Record<string, string> = {
  cdk: "storage",
  tekion: "storage",
  xtime: "event",
  upload: "upload_file",
  vinsolutions: "contacts",
  website: "language",
}

function Card({ children, className = "", onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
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

function LiveCampaignRow({ c }: { c: LiveCampaign }) {
  const dotColor =
    c.status === "running" ? "var(--spyne-success-text)" : c.status === "scheduled" ? "var(--spyne-warning-ink)" : "var(--spyne-border-strong, var(--spyne-border))"
  return (
    <div className="flex items-center gap-3 rounded-lg px-3.5 py-2.5" style={{ background: "var(--spyne-page-bg)" }}>
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: dotColor }} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
          {c.name} <span className="font-normal" style={{ color: "var(--spyne-text-muted)" }}>· {c.cadence}</span>
        </p>
      </div>
      <div className="shrink-0 text-right text-[12px] tabular-nums" style={{ color: "var(--spyne-text-secondary)" }}>
        {c.note ? c.note : `${c.reached} reached · ${c.booked} booked · ${money(c.revenue)}`}
      </div>
    </div>
  )
}

const STEP_LABELS = ["Connect", "Analyze", "Campaigns", "Go live", "Results"]

function Stepper({ step }: { step: number }) {
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {STEP_LABELS.map((label, i) => {
        const state = i === step ? "active" : i < step ? "done" : "todo"
        return (
          <div
            key={label}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold"
            style={{
              background: state === "active" ? "var(--spyne-primary-soft)" : state === "done" ? "var(--spyne-success-subtle)" : "var(--spyne-page-bg)",
              color: state === "active" ? "var(--spyne-primary)" : state === "done" ? "var(--spyne-success-text)" : "var(--spyne-text-muted)",
            }}
          >
            <span
              className="flex h-[18px] w-[18px] items-center justify-center rounded-full text-[10.5px] font-bold text-white"
              style={{ background: state === "active" ? "var(--spyne-primary)" : state === "done" ? "var(--spyne-success-text)" : "var(--spyne-border-strong, var(--spyne-border))" }}
            >
              {state === "done" ? "✓" : i + 1}
            </span>
            {label}
          </div>
        )
      })}
    </div>
  )
}

/** Step 0 — Connect a data source. Defaults to the fastest path (CRM upload). */
function ConnectStep({ onAnalyze }: { onAnalyze: () => void }) {
  const [selected, setSelected] = useState("upload")
  return (
    <div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {DATA_SOURCES.map((s) => (
          <Card
            key={s.id}
            onClick={() => setSelected(s.id)}
            className={selected === s.id ? "ring-2" : ""}
            {...(selected === s.id
              ? { style: { background: "var(--spyne-primary-soft)", border: "1px solid var(--spyne-primary)" } as any }
              : {})}
          >
            <div className="mb-2 flex items-start justify-between gap-2">
              <span style={{ color: "var(--spyne-text-muted)" }}>
                <MaterialSymbol name={SOURCE_GLYPH[s.id] ?? "database"} size={20} />
              </span>
              {s.badge && (
                <Pill severity={s.badge === "Integrated" ? "success" : "info"}>{s.badge}</Pill>
              )}
            </div>
            <p className="text-[13.5px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
              {s.name}
            </p>
            <p className="mt-0.5 text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>
              {s.sub}
            </p>
          </Card>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          className="rounded-lg px-4 py-2 text-[13px] font-semibold"
          style={{ background: "var(--spyne-primary)", color: "#fff", border: "none", cursor: "pointer" }}
          onClick={onAnalyze}
        >
          Analyze my data
        </button>
        <span className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>
          Read-only analysis · no customer is contacted
        </span>
      </div>
    </div>
  )
}

/**
 * Step 0 (alt) — No integration connected. The audit can't read a live system,
 * so the path becomes "request a customer list" instead of "pick a source."
 * Same destination (Analyze) once a file is in hand.
 */
function ManualDataStep({ onAnalyze }: { onAnalyze: () => void }) {
  const [requested, setRequested] = useState(false)
  const [channel, setChannel] = useState<(typeof MANUAL_REQUEST_CHANNELS)[number]>(MANUAL_REQUEST_CHANNELS[0])

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-start" style={{ background: "var(--spyne-surface)", border: "1px solid var(--spyne-border)" }}>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={{ background: "var(--spyne-warning-subtle)", color: "var(--spyne-warning-ink)" }}>
          <MaterialSymbol name="cloud_off" size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>
            No DMS or CRM connected yet
          </p>
          <p className="mt-0.5 text-[12.5px]" style={{ color: "var(--spyne-text-secondary)" }}>
            We can still find your campaign opportunities — we just need a customer &amp; vehicle list from the dealer. Any spreadsheet works; nothing is contacted until you review and activate.
          </p>
        </div>
      </div>

      <div className="mt-4">
        <SectionLabel glyph="checklist" text="What we need" hint="one export, any format" />
        <Card>
          <div className="flex flex-col gap-2">
            {MANUAL_TEMPLATE_COLUMNS.map((c) => (
              <div key={c.field} className="flex items-center gap-2.5">
                <Pill severity={c.required ? "brand" : "neutral"}>{c.required ? "Required" : "Optional"}</Pill>
                <span className="text-[13px] font-medium" style={{ color: "var(--spyne-text-primary)" }}>
                  {c.field}
                </span>
                {c.note && (
                  <span className="text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>
                    · {c.note}
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {!requested ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            className="rounded-lg px-4 py-2 text-[13px] font-semibold"
            style={{ background: "var(--spyne-surface)", color: "var(--spyne-text-secondary)", border: "1px solid var(--spyne-border)", cursor: "pointer" }}
            onClick={() => {}}
          >
            <span className="inline-flex items-center gap-1.5">
              <MaterialSymbol name="download" size={15} /> Download template
            </span>
          </button>
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value as typeof channel)}
            className="rounded-lg px-3 py-2 text-[12.5px] font-medium"
            style={{ background: "var(--spyne-page-bg)", border: "1px solid var(--spyne-border)", color: "var(--spyne-text-secondary)" }}
          >
            {MANUAL_REQUEST_CHANNELS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <ProcessingButton
            icon="send"
            processingLabel="Sending request…"
            doneLabel="Request sent"
            durationMs={800}
            onRun={() => setTimeout(() => setRequested(true), 800)}
          >
            Request customer list from dealer
          </ProcessingButton>
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-3 rounded-xl p-4" style={{ background: "var(--spyne-warning-subtle)", border: "1px solid var(--spyne-border)" }}>
          <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full" style={{ background: "rgba(255,255,255,.6)" }}>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-50" style={{ background: "var(--spyne-warning-ink)" }} />
            <span className="relative" style={{ color: "var(--spyne-warning-ink)" }}>
              <MaterialSymbol name="hourglass_empty" size={16} />
            </span>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
              Waiting on {ROOFTOP.name.split(" — ")[0]} — requested just now via {channel}
            </p>
            <p className="text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>
              You'll get a notification the moment the file lands. The audit picks up automatically.
            </p>
          </div>
          <button
            className="shrink-0 rounded-lg px-3 py-1.5 text-[11.5px] font-semibold"
            style={{ background: "var(--spyne-page-bg)", color: "var(--spyne-text-muted)", border: "1px dashed var(--spyne-border-strong, var(--spyne-border))", cursor: "pointer" }}
            onClick={onAnalyze}
            title="Demo only — skips the real wait"
          >
            Simulate: file received →
          </button>
        </div>
      )}
    </div>
  )
}

/** Step 1 — Analyze. A scripted scan ceremony: scanline + progress + findings that land in lockstep. */
function AnalyzeStep({ onDone, onContinue }: { onDone: () => void; onContinue: () => void }) {
  const [tick, setTick] = useState(0)
  const [complete, setComplete] = useState(false)
  useEffect(() => {
    if (complete) return
    const t = setInterval(() => {
      setTick((n) => {
        const next = n + 1
        if (next >= SCAN_STEPS.length + 1) {
          clearInterval(t)
          setComplete(true)
          onDone()
        }
        return next
      })
    }, 900)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const line = complete ? `Analysis complete — ${SCAN_FINDINGS.length} campaign opportunities found.` : SCAN_STEPS[Math.min(tick, SCAN_STEPS.length - 1)]
  const progress = Math.min(100, Math.round((tick / SCAN_STEPS.length) * 100))
  const shownFindings = complete ? SCAN_FINDINGS.length : Math.max(0, tick - 1)

  return (
    <div>
      <div className="rounded-2xl p-6" style={{ background: "var(--spyne-surface)", border: "1px solid var(--spyne-border)" }}>
        <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full" style={{ background: "var(--spyne-primary-soft)" }}>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-40" style={{ background: "var(--spyne-primary)" }} />
          <span className="relative" style={{ color: "var(--spyne-primary)" }}>
            <MaterialSymbol name="search" size={26} />
          </span>
        </div>
        <p className="mb-3 text-center text-[13.5px] font-medium" style={{ color: "var(--spyne-text-secondary)" }}>
          {line}
        </p>
        <div className="mb-5 h-1.5 overflow-hidden rounded-full" style={{ background: "var(--spyne-page-bg)" }}>
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, background: "var(--spyne-primary)" }} />
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {SCAN_FINDINGS.map((f, i) => (
            <div
              key={f.id}
              className="spyne-animate-fade-in rounded-lg p-3 transition-opacity duration-300"
              style={{ background: "var(--spyne-page-bg)", opacity: i < shownFindings ? 1 : 0 }}
            >
              <div className="text-[18px] font-bold tabular-nums" style={{ color: "var(--spyne-primary)" }}>
                {f.value}
              </div>
              <div className="text-[11px]" style={{ color: "var(--spyne-text-secondary)" }}>
                {f.label}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-5">
        <button
          disabled={!complete}
          className="rounded-lg px-4 py-2 text-[13px] font-semibold"
          style={{
            background: complete ? "var(--spyne-primary)" : "var(--spyne-border-strong, var(--spyne-border))",
            color: "#fff",
            border: "none",
            cursor: complete ? "pointer" : "not-allowed",
          }}
          onClick={onContinue}
        >
          See my campaigns
        </button>
      </div>
    </div>
  )
}

/** Step 2 — Campaigns. Pick which recommendations to activate; running total updates live. */
function CampaignsStep({ onContinue }: { onContinue: (selectedIds: string[]) => void }) {
  const [selected, setSelected] = useState<Record<string, boolean>>(
    Object.fromEntries(CAMPAIGN_RECOMMENDATIONS.map((c) => [c.id, c.defaultSelected])),
  )
  const toggle = (id: string) => setSelected((s) => ({ ...s, [id]: !s[id] }))
  const active = CAMPAIGN_RECOMMENDATIONS.filter((c) => !c.locked && selected[c.id])
  const lo = active.reduce((n, c) => n + c.modeledLow, 0)
  const hi = active.reduce((n, c) => n + c.modeledHigh, 0)

  return (
    <div>
      <div className="flex flex-col gap-2.5">
        {CAMPAIGN_RECOMMENDATIONS.map((c) => {
          const isSel = !c.locked && selected[c.id]
          return (
            <label
              key={c.id}
              className={`flex items-start gap-3 rounded-xl p-4 ${c.locked ? "" : "cursor-pointer"}`}
              style={{
                background: c.locked ? "var(--spyne-page-bg)" : isSel ? "var(--spyne-primary-soft)" : "var(--spyne-surface)",
                border: `1px solid ${isSel ? "var(--spyne-primary)" : "var(--spyne-border)"}`,
                opacity: c.locked ? 0.75 : 1,
              }}
            >
              <input
                type="checkbox"
                className="mt-1"
                checked={!!isSel}
                disabled={c.locked}
                onChange={() => toggle(c.id)}
                style={{ accentColor: "var(--spyne-primary)", width: 16, height: 16 }}
              />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-[14px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
                  {c.title}
                  <Pill severity={c.pillTone}>{c.pill}</Pill>
                </p>
                <p className="mt-0.5 text-[12.5px]" style={{ color: "var(--spyne-text-secondary)" }}>
                  {c.description}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-[15px] font-bold tabular-nums" style={{ color: c.locked ? "var(--spyne-text-muted)" : "var(--spyne-success-text)" }}>
                  {c.roiLabel}
                </div>
                <div className="text-[10.5px]" style={{ color: "var(--spyne-text-muted)" }}>
                  {c.roiSub}
                </div>
              </div>
            </label>
          )
        })}
      </div>

      <div
        className="sticky bottom-0 mt-4 flex flex-wrap items-center gap-4 rounded-xl p-4"
        style={{ background: "var(--spyne-surface)", border: "1px solid var(--spyne-border)", boxShadow: "0 4px 16px rgba(38,44,66,.08)" }}
      >
        <div>
          <div className="text-[16px] font-bold tabular-nums" style={{ color: "var(--spyne-success-text)" }}>
            {active.length ? `${fmtK(lo)}–${fmtK(hi)}` : "$0"}
          </div>
          <div className="text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>
            modeled revenue, selected campaigns
          </div>
        </div>
        <div>
          <div className="text-[16px] font-bold tabular-nums" style={{ color: "var(--spyne-primary)" }}>
            {active.length}
          </div>
          <div className="text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>
            campaigns selected
          </div>
        </div>
        <button
          disabled={active.length === 0}
          className="ml-auto rounded-lg px-4 py-2 text-[13px] font-semibold"
          style={{
            background: active.length ? "var(--spyne-primary)" : "var(--spyne-border-strong, var(--spyne-border))",
            color: "#fff",
            border: "none",
            cursor: active.length ? "pointer" : "not-allowed",
          }}
          onClick={() => onContinue(active.map((c) => c.id))}
        >
          Continue to go-live
        </button>
      </div>
    </div>
  )
}

/** Step 3 — Go live. Static readiness checks + the one real decision (activate). */
function GoLiveStep({ selectedCount, onActivate }: { selectedCount: number; onActivate: () => void }) {
  return (
    <div>
      <div className="flex flex-col gap-2">
        {GO_LIVE_CHECKS.map((c) => (
          <div key={c} className="flex items-center gap-3 rounded-lg px-4 py-3" style={{ background: "var(--spyne-surface)", border: "1px solid var(--spyne-border)" }}>
            <span
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
              style={{ background: "var(--spyne-success-text)" }}
            >
              ✓
            </span>
            <p className="text-[13px]" style={{ color: "var(--spyne-text-secondary)" }}>
              {c}
            </p>
          </div>
        ))}
        <div className="flex items-center gap-3 rounded-lg px-4 py-3" style={{ background: "var(--spyne-warning-subtle)", border: "1px solid var(--spyne-border)" }}>
          <span
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
            style={{ background: "var(--spyne-warning-ink)" }}
          >
            {selectedCount}
          </span>
          <p className="text-[13px]" style={{ color: "var(--spyne-text-secondary)" }}>
            Activate campaigns — <b>{selectedCount}</b> selected, ready to start
          </p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          className="rounded-lg px-4 py-2 text-[13px] font-semibold"
          style={{ background: "var(--spyne-primary)", color: "#fff", border: "none", cursor: "pointer" }}
          onClick={onActivate}
        >
          🚀 Activate & go live
        </button>
        <span className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>
          Your CSM reviews results with you after week 1 · an agent is live only with ≥1 active campaign
        </span>
      </div>
    </div>
  )
}

/** Step 4 — Results. First real numbers after the campaigns have been live a cycle. */
function ResultsStep({ onDone, onRestart }: { onDone: () => void; onRestart: () => void }) {
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {RESULT_KPIS.map((k) => (
          <Card key={k.label}>
            <div className="text-[21px] font-bold tabular-nums" style={{ color: "var(--spyne-text-primary)" }}>
              {k.value}
            </div>
            <div className="text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>
              {k.label}
            </div>
            <div className="mt-1 text-[11px] font-semibold" style={{ color: "var(--spyne-success-text)" }}>
              ▲ {k.delta.replace("▲ ", "")}
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-2">
        {RESULT_CAMPAIGN_ROWS.map((c) => (
          <LiveCampaignRow key={c.id} c={c} />
        ))}
      </div>
      <div className="mt-3 rounded-lg p-3.5 text-[12.5px]" style={{ background: "var(--spyne-info-subtle)", color: "var(--spyne-text-secondary)" }}>
        <b style={{ color: "var(--spyne-info-text)" }}>This month's intelligence:</b> {MONTHLY_INTELLIGENCE}
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          className="rounded-lg px-4 py-2 text-[13px] font-semibold"
          style={{ background: "var(--spyne-primary)", color: "#fff", border: "none", cursor: "pointer" }}
          onClick={onDone}
        >
          Back to Campaigns
        </button>
        <button
          className="rounded-lg px-4 py-2 text-[13px] font-semibold"
          style={{ background: "var(--spyne-surface)", color: "var(--spyne-text-secondary)", border: "1px solid var(--spyne-border)", cursor: "pointer" }}
          onClick={onRestart}
        >
          ↺ Restart audit demo
        </button>
      </div>
    </div>
  )
}

/** Landing — what's running today + the audit teaser. */
function CampaignsLanding({ onStartAudit }: { onStartAudit: () => void }) {
  const estRevenue = CAMPAIGN_VALUE.apptsShown * CAMPAIGN_VALUE.avgRoValue
  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-5 p-5">
      <div>
        <h1 className="text-[19px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>
          Service · Campaigns
        </h1>
        <p className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>
          {ROOFTOP.name} · all times in rooftop time
        </p>
      </div>

      {/* value hero */}
      <div className="rounded-2xl p-5 text-white" style={{ background: "linear-gradient(120deg, #2a1a5e 0%, #522EBF 70%, #6843CC 100%)" }}>
        <div className="text-[10.5px] font-bold uppercase tracking-widest opacity-80">Value delivered · {CAMPAIGN_VALUE.monthLabel}</div>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <span className="text-[30px] font-extrabold leading-none tabular-nums">{money(estRevenue)}</span>
          <span className="rounded-full px-3 py-1 text-[12px] font-semibold" style={{ background: "rgba(255,255,255,.16)", color: "#9FF0C6" }}>
            {CAMPAIGN_VALUE.roiMultiple}× what you pay
          </span>
        </div>
        <p className="mt-1.5 text-[12.5px] opacity-85">
          Service revenue from appointments your AI booked — {CAMPAIGN_VALUE.apptsShown} customers showed up, averaging {money(CAMPAIGN_VALUE.avgRoValue)} per repair order.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              [CAMPAIGN_VALUE.apptsBooked, "appointments booked"],
              [CAMPAIGN_VALUE.apptsShown, "showed up"],
              [money(CAMPAIGN_VALUE.avgRoValue), "avg repair order"],
              [CAMPAIGN_VALUE.customersReached, "customers reached"],
            ] as [React.ReactNode, string][]
          ).map(([n, l]) => (
            <div key={l} className="rounded-xl p-2.5" style={{ background: "rgba(255,255,255,.08)" }}>
              <div className="text-[19px] font-bold tabular-nums">{n}</div>
              <div className="text-[9.5px] font-medium uppercase tracking-wide opacity-70">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* audit opportunity card */}
      <div>
        <SectionLabel glyph="campaign" text="Campaign opportunities" hint="from your customer data · refreshed monthly" />
        <div className="flex flex-col items-start gap-4 rounded-2xl p-5 sm:flex-row sm:items-center" style={{ background: "var(--spyne-surface)", border: "1px solid var(--spyne-primary)" }}>
          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full" style={{ background: "var(--spyne-primary-soft)" }}>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-40" style={{ background: "var(--spyne-primary)" }} />
            <span className="relative" style={{ color: "var(--spyne-primary)" }}>
              <MaterialSymbol name="search" size={22} />
            </span>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>
              Intelligent Campaign Audit found <span style={{ color: "var(--spyne-success-text)" }}>$95K–190K</span> in your data
            </p>
            <p className="mt-0.5 text-[12.5px]" style={{ color: "var(--spyne-text-secondary)" }}>
              10,099 customers analyzed · you're running <b>{CAMPAIGN_TYPES_ACTIVE} of {CAMPAIGN_TYPES_AVAILABLE}</b> available campaign types · 1,195 of your buyers have never serviced here
            </p>
          </div>
          <button
            className="shrink-0 rounded-lg px-4 py-2 text-[13px] font-semibold"
            style={{ background: "var(--spyne-primary)", color: "#fff", border: "none", cursor: "pointer" }}
            onClick={onStartAudit}
          >
            Review & activate campaigns
          </button>
        </div>
      </div>

      {/* active campaigns */}
      <div>
        <SectionLabel glyph="play_circle" text="Active campaigns" hint="right now" />
        <div className="flex flex-col gap-2">
          {LIVE_CAMPAIGNS.map((c) => (
            <LiveCampaignRow key={c.id} c={c} />
          ))}
          <button
            className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-left"
            style={{ background: "var(--spyne-page-bg)", border: "none", cursor: "pointer" }}
            onClick={onStartAudit}
          >
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: "var(--spyne-border-strong, var(--spyne-border))" }} />
            <span className="flex-1 text-[13px]" style={{ color: "var(--spyne-text-muted)" }}>
              {CAMPAIGN_TYPES_AVAILABLE - CAMPAIGN_TYPES_ACTIVE} more campaign types available from your data
            </span>
            <span className="text-[12.5px] font-semibold" style={{ color: "var(--spyne-primary)" }}>
              See opportunities →
            </span>
          </button>
        </div>
      </div>

      <div className="rounded-lg p-3.5 text-[12.5px]" style={{ background: "var(--spyne-info-subtle)", color: "var(--spyne-text-secondary)" }}>
        <b style={{ color: "var(--spyne-info-text)" }}>This month's intelligence:</b> {MONTHLY_INTELLIGENCE}{" "}
        <button
          className="font-semibold underline"
          style={{ background: "none", border: "none", padding: 0, color: "var(--spyne-info-text)", cursor: "pointer" }}
          onClick={onStartAudit}
        >
          review in Campaign Audit
        </button>
      </div>
    </div>
  )
}

export function ServiceCampaigns() {
  const [view, setView] = useState<"landing" | "audit">("landing")
  const [step, setStep] = useState(0)
  const [selectedCount, setSelectedCount] = useState(1)
  // mock-only: lets you demo both the integrated-source and no-DMS-yet paths
  const [hasIntegration, setHasIntegration] = useState(true)

  const startAudit = () => {
    setView("audit")
    setStep(0)
  }
  const restart = () => setStep(0)

  if (view === "landing") {
    return <CampaignsLanding onStartAudit={startAudit} />
  }

  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-1 p-5">
      <button
        className="mb-2 self-start text-[13px] font-semibold"
        style={{ background: "none", border: "none", padding: 0, color: "var(--spyne-primary)", cursor: "pointer" }}
        onClick={() => setView("landing")}
      >
        ← Back to Campaigns
      </button>
      <h1 className="text-[19px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>
        Intelligent Campaign Audit
      </h1>
      <p className="mb-1 text-[12.5px]" style={{ color: "var(--spyne-text-muted)" }}>
        Connect a data source, see what campaigns your data supports, activate in minutes. Nothing is contacted during analysis.
      </p>
      <Stepper step={step} />

      {step === 0 && (
        <div className="mb-3 flex items-center gap-1.5">
          <span className="text-[9.5px] uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
            demo dealer
          </span>
          {(
            [
              [true, "Has a data source"],
              [false, "No integration yet"],
            ] as [boolean, string][]
          ).map(([v, label]) => (
            <button
              key={label}
              className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
              style={{
                background: hasIntegration === v ? "var(--spyne-primary-soft)" : "transparent",
                color: hasIntegration === v ? "var(--spyne-primary)" : "var(--spyne-text-muted)",
                border: "1px solid var(--spyne-border)",
              }}
              onClick={() => setHasIntegration(v)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {step === 0 && hasIntegration && <ConnectStep onAnalyze={() => setStep(1)} />}
      {step === 0 && !hasIntegration && <ManualDataStep onAnalyze={() => setStep(1)} />}
      {step === 1 && <AnalyzeStep onDone={() => {}} onContinue={() => setStep(2)} />}
      {step === 2 && (
        <CampaignsStep
          onContinue={(ids) => {
            setSelectedCount(ids.length)
            setStep(3)
          }}
        />
      )}
      {step === 3 && <GoLiveStep selectedCount={selectedCount} onActivate={() => setStep(4)} />}
      {step === 4 && <ResultsStep onDone={() => setView("landing")} onRestart={restart} />}
    </div>
  )
}

export default ServiceCampaigns
