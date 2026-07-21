"use client"

/**
 * Service Conversations — per-CUSTOMER unified voice+SMS thread.
 * Pattern-matched to the Sales team's Inbox (intelligent-console.vercel.app/
 * max-2/sales/inbox): AI summary card, handling pill + Take over, campaign
 * strip, inline journey chips + day separators, journey timeline sidebar with
 * tags / Stop engagement / Next scheduled. Service-specific: vehicle context
 * (VIN / RO / appointment / advisor) stays first-class in the sidebar.
 * Uses --spyne-* tokens + console-v2 shared primitives only.
 */

import { useEffect, useMemo, useState } from "react"
import { MaterialSymbol } from "@/components/max-2/material-symbol"
import { SectionLabel, EmptyState, SEVERITY, type Severity } from "@/components/max-2/sales/console-v2/shared"
import {
  INBOX_CUSTOMERS,
  MOCK_CALL_REPORTS,
  CUSTOMER_JOURNEYS,
  getConversations,
  type Channel,
  type InboxCustomer,
  type MockConversation,
  type JourneyEvent,
} from "./data"

const TZ = "America/Chicago" // rooftop TZ — matches overview/data.ts ROOFTOP

function fmtTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ }).format(new Date(iso))
}
function fmtDay(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: TZ }).format(new Date(iso))
}
function fmtDuration(sec?: number): string {
  if (!sec) return ""
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`
}

type ChannelFilter = "all" | Channel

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

// ---------------------------------------------------------------- left pane

function ThreadList({
  customers,
  selectedId,
  onSelect,
}: {
  customers: InboxCustomer[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  return (
    <ul className="flex flex-col">
      {customers.map((c) => {
        const selected = c.customer_id === selectedId
        return (
          <li key={c.customer_id}>
            <button
              className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left"
              style={{
                background: selected ? "var(--spyne-primary-soft)" : "transparent",
                borderLeft: `3px solid ${selected ? "var(--spyne-primary)" : "transparent"}`,
              }}
              onClick={() => onSelect(c.customer_id)}
            >
              <span
                className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[12px] font-bold"
                style={{ background: "var(--spyne-page-bg)", color: "var(--spyne-text-secondary)" }}
              >
                {c.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-[13px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
                      {c.name}
                    </span>
                    {c.needsAttention && (
                      <span
                        className="inline-flex shrink-0 items-center gap-0.5 rounded px-1 py-px text-[9.5px] font-bold"
                        style={{ background: SEVERITY.warning.fill, color: SEVERITY.warning.ink }}
                        title="Needs attention"
                      >
                        <MaterialSymbol name="priority_high" size={14} className="!size-[10px] !text-[10px]" />
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-[10.5px] tabular-nums" style={{ color: "var(--spyne-text-muted)" }}>
                    {fmtDay(c.lastMessageAt)}
                  </span>
                </span>
                <span className="mt-0.5 flex items-center gap-1.5">
                  <span className="inline-flex gap-0.5" style={{ color: "var(--spyne-text-muted)" }}>
                    {c.channels.includes("call") && <MaterialSymbol name="call" size={14} />}
                    {c.channels.includes("sms") && <MaterialSymbol name="sms" size={14} />}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>
                    {c.lastMessagePreview}
                  </span>
                  {c.unread > 0 && (
                    <span
                      className="inline-flex min-w-[18px] shrink-0 items-center justify-center rounded-full px-1 text-[10px] font-bold"
                      style={{ background: "var(--spyne-success-text)", color: "#fff" }}
                    >
                      {c.unread}
                    </span>
                  )}
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

// ---------------------------------------------------------------- thread entries

function SmsBubbles({ conv }: { conv: MockConversation }) {
  return (
    <div className="flex flex-col gap-1.5">
      {(conv.smsMessages ?? []).map((m, i) => {
        const out = m.direction === "out" // agent → customer
        return (
          <div key={i} className={`flex ${out ? "justify-end" : "justify-start"}`}>
            <div
              className="max-w-[78%] rounded-2xl px-3.5 py-2 text-[12.5px] leading-relaxed"
              style={
                out
                  ? { background: "var(--spyne-primary)", color: "#fff", borderBottomRightRadius: 6 }
                  : { background: "var(--spyne-surface)", border: "1px solid var(--spyne-border)", color: "var(--spyne-text-primary)", borderBottomLeftRadius: 6 }
              }
            >
              {m.body}
              <div className="mt-1 text-right text-[9.5px]" style={{ color: out ? "rgba(255,255,255,.75)" : "var(--spyne-text-muted)" }}>
                {out ? "Service AI · " : ""}
                {fmtTime(m.createdAt)}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function CallEntry({ conv }: { conv: MockConversation }) {
  const [open, setOpen] = useState(false)
  const report = conv.callSid ? MOCK_CALL_REPORTS[conv.callSid] : undefined
  return (
    <div className="rounded-xl" style={{ background: "var(--spyne-surface)", border: "1px solid var(--spyne-border)" }}>
      <button className="flex w-full items-center gap-3 px-3.5 py-3 text-left" onClick={() => setOpen((o) => !o)}>
        <span
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg"
          style={{ background: "var(--spyne-primary-soft)", color: "var(--spyne-primary)" }}
        >
          <MaterialSymbol name="call" size={16} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
            {conv.summaryText}
          </span>
          <span className="text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>
            Call · {fmtDuration(conv.durationSec)} min{report ? ` · ${report.outcome}` : ""}
          </span>
        </span>
        <span style={{ color: "var(--spyne-text-muted)" }}>
          <MaterialSymbol name={open ? "expand_less" : "expand_more"} size={20} />
        </span>
      </button>
      {open && report && (
        <div className="px-3.5 pb-3.5" style={{ borderTop: "1px solid var(--spyne-border)" }}>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              ["Outcome", report.outcome],
              ["Sentiment", report.sentiment],
              ["AI quality", report.aiQuality],
              ["Duration", `${fmtDuration(report.durationSec)} min`],
            ].map(([l, v]) => (
              <div key={l as string} className="rounded-lg p-2" style={{ background: "var(--spyne-page-bg)" }}>
                <div className="text-[9.5px] font-medium uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
                  {l}
                </div>
                <div className="text-[12px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
                  {v}
                </div>
              </div>
            ))}
          </div>
          {report.summaryPoints.length > 0 && (
            <ul className="mt-3 flex list-disc flex-col gap-1 pl-5 text-[12px]" style={{ color: "var(--spyne-text-secondary)" }}>
              {report.summaryPoints.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          )}
          <div className="mt-3">
            <SectionLabel glyph="record_voice_over" text="Transcript" className="mb-2" />
            <div className="flex flex-col gap-1.5">
              {report.messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "agent" ? "justify-end" : "justify-start"}`}>
                  <div
                    className="max-w-[82%] rounded-xl px-3 py-1.5 text-[12px] leading-relaxed"
                    style={{
                      background: m.role === "agent" ? "var(--spyne-primary-soft)" : "var(--spyne-page-bg)",
                      color: "var(--spyne-text-primary)",
                    }}
                  >
                    <span className="mr-1.5 text-[9.5px] font-bold uppercase" style={{ color: "var(--spyne-text-muted)" }}>
                      {m.role === "agent" ? "AI" : "Cust"}
                    </span>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {open && !report && (
        <div className="px-3.5 pb-3" style={{ borderTop: "1px solid var(--spyne-border)" }}>
          <p className="pt-2 text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>
            Call report unavailable.
          </p>
        </div>
      )}
    </div>
  )
}

/** Inline journey chip inside the thread — matches the sales inbox pattern. */
function JourneyChip({ ev }: { ev: JourneyEvent }) {
  return (
    <div
      className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-[11.5px]"
      style={{ background: "var(--spyne-primary-soft)" }}
    >
      <span className="inline-flex shrink-0" style={{ color: "var(--spyne-primary)" }}>
        <MaterialSymbol name={ev.glyph} size={14} />
      </span>
      <span className="font-semibold" style={{ color: "var(--spyne-primary)" }}>
        {ev.title}
      </span>
      <span className="min-w-0 truncate" style={{ color: "var(--spyne-text-secondary)" }}>
        · {ev.detail}
      </span>
      <span className="ml-auto shrink-0" style={{ color: "var(--spyne-text-muted)" }}>
        {ev.dayLabel}
      </span>
    </div>
  )
}

// ---------------------------------------------------------------- right sidebar

const TAG_TONE: Record<string, Severity> = { brand: "brand", danger: "danger", success: "success", warning: "warning", neutral: "neutral" }

function ContextRow({ glyph, label, value }: { glyph: string; label: string; value?: string }) {
  return (
    <div className="flex items-start gap-2.5 py-2">
      <span className="mt-0.5 inline-flex" style={{ color: "var(--spyne-text-muted)" }}>
        <MaterialSymbol name={glyph} size={14} />
      </span>
      <div className="min-w-0">
        <div className="text-[9.5px] font-medium uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
          {label}
        </div>
        <div className="truncate text-[12.5px] font-medium" style={{ color: value ? "var(--spyne-text-primary)" : "var(--spyne-text-muted)" }}>
          {value ?? "—"}
        </div>
      </div>
    </div>
  )
}

function RightSidebar({ customer }: { customer: InboxCustomer }) {
  const ctx = customer.context
  const journey = CUSTOMER_JOURNEYS[customer.customer_id]
  const ctxEmpty = !ctx.vehicle && !ctx.vin && !ctx.roNumber && !ctx.appointmentAt && !ctx.advisorName
  return (
    <aside
      className="hidden w-[264px] shrink-0 flex-col gap-4 overflow-y-auto p-4 xl:flex"
      style={{ borderLeft: "1px solid var(--spyne-border)", background: "var(--spyne-surface)" }}
    >
      {/* tags + stop engagement */}
      {journey && (journey.tags.length > 0 || journey.nextScheduled) && (
        <div className="flex flex-col gap-2">
          {journey.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {journey.tags.map((t) => (
                <Pill key={t.label} severity={TAG_TONE[t.tone]}>
                  {t.label}
                </Pill>
              ))}
            </div>
          )}
          <button
            className="flex w-full items-center justify-center gap-1.5 rounded-full py-1.5 text-[12px] font-semibold"
            style={{ border: "1px solid var(--spyne-border)", color: "var(--spyne-text-secondary)", background: "transparent" }}
            onClick={() => window.confirm(`Stop all automated engagement for ${customer.name}?`)}
          >
            <MaterialSymbol name="block" size={14} />
            Stop engagement
          </button>
        </div>
      )}

      {/* vehicle context — service-specific, stays first-class */}
      <div>
        <SectionLabel glyph="directions_car" text="Context" className="mb-1" />
        {ctxEmpty ? (
          <p className="py-2 text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>
            No vehicle on file — context appears once a vehicle or repair order is linked.
          </p>
        ) : (
          <div className="flex flex-col divide-y" style={{ borderColor: "var(--spyne-border)" }}>
            <ContextRow glyph="directions_car" label="Vehicle" value={ctx.vehicle} />
            <ContextRow glyph="tag" label="VIN" value={ctx.vin} />
            <ContextRow glyph="build" label="Repair order" value={ctx.roNumber ? `${ctx.roNumber} · ${ctx.roStatus ?? ""}` : undefined} />
            <ContextRow glyph="event" label="Appointment" value={ctx.appointmentAt ? `${fmtDay(ctx.appointmentAt)} · ${fmtTime(ctx.appointmentAt)}` : undefined} />
            <ContextRow glyph="badge" label="Advisor" value={ctx.advisorName} />
          </div>
        )}
      </div>

      {/* journey timeline */}
      {journey && journey.events.length > 0 && (
        <div>
          <SectionLabel glyph="route" text="Customer journey" className="mb-2" />
          <div className="flex flex-col">
            {journey.events.map((ev, i) => (
              <div key={ev.id} className="relative flex gap-2.5 pb-4">
                {i < journey.events.length - 1 && (
                  <span className="absolute left-[11px] top-6 h-full w-px" style={{ background: "var(--spyne-border)" }} />
                )}
                <span
                  className="z-[1] inline-flex size-6 shrink-0 items-center justify-center rounded-full"
                  style={{ background: "var(--spyne-primary-soft)", color: "var(--spyne-primary)" }}
                >
                  <MaterialSymbol name={ev.glyph} size={14} />
                </span>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[12px] font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
                      {ev.title}
                    </span>
                    <span className="text-[10px]" style={{ color: "var(--spyne-text-muted)" }}>
                      {ev.dayLabel}
                    </span>
                  </div>
                  <p className="text-[11px] leading-snug" style={{ color: "var(--spyne-text-secondary)" }}>
                    {ev.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {journey.nextScheduled && (
            <div
              className="rounded-xl border border-dashed p-3"
              style={{ borderColor: "var(--spyne-border-strong, var(--spyne-border))" }}
            >
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
                <MaterialSymbol name="schedule" size={14} />
                Next scheduled
                <span className="ml-auto font-semibold normal-case">{journey.nextScheduled.when}</span>
              </div>
              <p className="mt-1 text-[11.5px] leading-snug" style={{ color: "var(--spyne-text-secondary)" }}>
                {journey.nextScheduled.detail}
              </p>
            </div>
          )}
        </div>
      )}
    </aside>
  )
}

// ---------------------------------------------------------------- main

export function ServiceInbox() {
  const [selectedId, setSelectedId] = useState<string | null>(INBOX_CUSTOMERS[0]?.customer_id ?? null)
  const [channelFilter, setChannelFilter] = useState<ChannelFilter>("all")
  const [listTab, setListTab] = useState<"all" | "unread">("all")
  const [query, setQuery] = useState("")
  const [convs, setConvs] = useState<MockConversation[]>([])
  const [loading, setLoading] = useState(false)
  const [takenOver, setTakenOver] = useState<Record<string, boolean>>({})

  const unreadCount = INBOX_CUSTOMERS.filter((c) => c.unread > 0).length

  const customers = useMemo(() => {
    return INBOX_CUSTOMERS.filter((c) => {
      if (channelFilter !== "all" && !c.channels.includes(channelFilter)) return false
      if (listTab === "unread" && c.unread === 0) return false
      if (query && !c.name.toLowerCase().includes(query.toLowerCase())) return false
      return true
    }).sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt))
  }, [channelFilter, listTab, query])

  const selected = INBOX_CUSTOMERS.find((c) => c.customer_id === selectedId) ?? null
  const journey = selected ? CUSTOMER_JOURNEYS[selected.customer_id] : undefined
  const isTakenOver = selected ? (takenOver[selected.customer_id] ?? journey?.handledBy === "human") : false

  useEffect(() => {
    if (!selectedId) return
    let cancel = false
    setLoading(true)
    getConversations(selectedId).then((list) => {
      if (!cancel) {
        setConvs([...list].sort((a, b) => a.createdAt.localeCompare(b.createdAt)))
        setLoading(false)
      }
    })
    return () => {
      cancel = true
    }
  }, [selectedId])

  // unified chronological timeline: conversations + inline journey chips
  const timeline = useMemo(() => {
    const items: { at: string; kind: "conv" | "event"; conv?: MockConversation; ev?: JourneyEvent }[] = [
      ...convs.map((c) => ({ at: c.createdAt, kind: "conv" as const, conv: c })),
      ...(journey?.events ?? []).map((e) => ({ at: e.at, kind: "event" as const, ev: e })),
    ]
    return items.sort((a, b) => a.at.localeCompare(b.at))
  }, [convs, journey])

  const segBtn = (active: boolean) => ({
    background: active ? "var(--spyne-primary-soft)" : "transparent",
    color: active ? "var(--spyne-primary)" : "var(--spyne-text-muted)",
  })

  let lastDay = ""

  return (
    <div className="flex h-full min-h-0 flex-col" style={{ background: "var(--spyne-page-bg)" }}>
      {/* page header — mirrors sales inbox */}
      <div
        className="flex flex-wrap items-center gap-3 px-5 py-3"
        style={{ borderBottom: "1px solid var(--spyne-border)", background: "var(--spyne-surface)" }}
      >
        <div className="min-w-0 flex-1">
          <h1 className="text-[16px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>
            Conversations
          </h1>
          <p className="text-[11.5px]" style={{ color: "var(--spyne-text-muted)" }}>
            Recent SMS and call conversations across every customer
          </p>
        </div>
        <div className="flex overflow-hidden rounded-lg" style={{ border: "1px solid var(--spyne-border)" }}>
          {(["all", "sms", "call"] as const).map((f) => (
            <button
              key={f}
              className="px-3 py-1.5 text-[12px] font-semibold"
              style={segBtn(channelFilter === (f === "all" ? "all" : f))}
              onClick={() => setChannelFilter(f === "all" ? "all" : (f as Channel))}
            >
              {f === "all" ? "All" : f === "sms" ? "SMS" : "Calls"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* left: customer list */}
        <div
          className="flex w-[300px] shrink-0 flex-col"
          style={{ borderRight: "1px solid var(--spyne-border)", background: "var(--spyne-surface)" }}
        >
          <div className="flex flex-col gap-2 p-3" style={{ borderBottom: "1px solid var(--spyne-border)" }}>
            <input
              placeholder="Search conversations"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-lg px-2.5 py-1.5 text-[12.5px] outline-none"
              style={{ background: "var(--spyne-page-bg)", border: "1px solid var(--spyne-border)", color: "var(--spyne-text-primary)" }}
            />
            <div className="flex gap-4 px-1">
              {(
                [
                  ["all", `All (${INBOX_CUSTOMERS.length})`],
                  ["unread", `Unread (${unreadCount})`],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  className="pb-1 text-[12px] font-semibold"
                  style={{
                    color: listTab === k ? "var(--spyne-primary)" : "var(--spyne-text-muted)",
                    borderBottom: `2px solid ${listTab === k ? "var(--spyne-primary)" : "transparent"}`,
                  }}
                  onClick={() => setListTab(k)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {customers.length === 0 ? (
              <EmptyState glyph="filter_alt_off" title="No matches" helper="No conversations match the current filters." />
            ) : (
              <ThreadList customers={customers} selectedId={selectedId} onSelect={setSelectedId} />
            )}
          </div>
        </div>

        {/* center: unified thread */}
        <div className="flex min-w-0 flex-1 flex-col">
          {!selected ? (
            <EmptyState glyph="forum" title="Select a conversation" className="my-auto" />
          ) : (
            <>
              <div
                className="flex flex-wrap items-center gap-3 px-4 py-3"
                style={{ borderBottom: "1px solid var(--spyne-border)", background: "var(--spyne-surface)" }}
              >
                <span
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[13px] font-bold"
                  style={{ background: "var(--spyne-page-bg)", color: "var(--spyne-text-secondary)" }}
                >
                  {selected.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold" style={{ color: "var(--spyne-text-primary)" }}>
                    {selected.name}
                  </p>
                  <p className="text-[11px]" style={{ color: "var(--spyne-text-muted)" }}>
                    Last interacted {fmtDay(selected.lastMessageAt)}, {fmtTime(selected.lastMessageAt)} · {selected.mobile}
                  </p>
                </div>
                <Pill severity={isTakenOver ? "warning" : "brand"}>
                  <span className="inline-block size-1.5 rounded-full" style={{ background: "currentColor" }} />
                  {isTakenOver ? "ADVISOR HANDLING" : "VINI HANDLING"}
                </Pill>
                {!isTakenOver && (
                  <button
                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-semibold"
                    style={{ background: "var(--spyne-primary)", color: "#fff" }}
                    onClick={() => setTakenOver((t) => ({ ...t, [selected.customer_id]: true }))}
                  >
                    <MaterialSymbol name="back_hand" size={14} />
                    Take over
                  </button>
                )}
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-4">
                <div className="mx-auto flex max-w-[720px] flex-col gap-3">
                  {/* AI summary card — sales inbox pattern */}
                  {journey?.summary && (
                    <div
                      className="rounded-xl p-3.5"
                      style={{ background: "var(--spyne-primary-soft)", borderLeft: "3px solid var(--spyne-primary)" }}
                    >
                      <div className="text-[10px] font-bold uppercase tracking-wide" style={{ color: "var(--spyne-primary)" }}>
                        Summary
                      </div>
                      <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: "var(--spyne-text-primary)" }}>
                        {journey.summary}
                      </p>
                    </div>
                  )}

                  {/* campaign strip */}
                  {journey?.campaign && (
                    <div className="flex flex-wrap items-center gap-2 px-1 text-[11.5px]" style={{ color: "var(--spyne-text-secondary)" }}>
                      <MaterialSymbol name="campaign" size={14} />
                      <span className="font-semibold" style={{ color: "var(--spyne-text-primary)" }}>
                        {journey.campaign.name}
                      </span>
                      <span>· {journey.campaign.code}</span>
                      <span>
                        · Day {journey.campaign.day} of {journey.campaign.of}
                      </span>
                      <Pill severity={journey.campaign.status === "ACTIVE" ? "success" : "neutral"}>{journey.campaign.status}</Pill>
                    </div>
                  )}

                  {loading ? (
                    <p className="text-[12px]" style={{ color: "var(--spyne-text-muted)" }}>
                      Loading…
                    </p>
                  ) : timeline.length === 0 ? (
                    <EmptyState glyph="forum" title="No conversations yet" helper="Calls and texts with this customer will appear here." />
                  ) : (
                    timeline.map((item) => {
                      const day = fmtDay(item.at)
                      const showDay = day !== lastDay
                      lastDay = day
                      return (
                        <div key={item.kind === "conv" ? item.conv!.conversationId : item.ev!.id} className="flex flex-col gap-1.5">
                          {showDay && (
                            <div className="my-1 flex items-center gap-3">
                              <span className="h-px flex-1" style={{ background: "var(--spyne-border)" }} />
                              <span className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: "var(--spyne-text-muted)" }}>
                                {day}
                              </span>
                              <span className="h-px flex-1" style={{ background: "var(--spyne-border)" }} />
                            </div>
                          )}
                          {item.kind === "event" ? (
                            <JourneyChip ev={item.ev!} />
                          ) : item.conv!.channel === "call" ? (
                            <CallEntry conv={item.conv!} />
                          ) : (
                            <SmsBubbles conv={item.conv!} />
                          )}
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* right: tags + context + journey */}
        {selected && <RightSidebar customer={selected} />}
      </div>
    </div>
  )
}

export default ServiceInbox
