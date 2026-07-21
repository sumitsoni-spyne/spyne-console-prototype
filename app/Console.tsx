"use client"

import { useState, type CSSProperties } from "react"
import { TABS, railHTML, submenuHTML, contentHTML, crumbsHTML } from "./console-data"
import { ActionItemsConsole } from "@/components/max-2/sales/console-v2/action-items"
import { ServiceInbox } from "@/components/max-2/service/inbox"
import ServiceOverview from "@/components/max-2/service/overview/ServiceOverview"
import ServiceCampaigns from "@/components/max-2/service/campaigns/ServiceCampaigns"
import ServiceTrainingMode from "@/components/max-2/service/training/ServiceTrainingMode"
import AppointmentsView from "@/components/appointments/AppointmentsView"
import Reports from "./reports/Reports"
import { SettingsSidebar } from "@/components/shell/settings-sidebar"
import { SettingsScreenContent } from "@/components/settings"
import {
  DEFAULT_SETTINGS_SCREEN,
  SETTINGS_SCREENS,
  type SettingsScreenId,
} from "@/lib/settings-config"

export default function Console() {
  // This is the combined training + post-training prototype, so it opens on
  // Service — the tab where both flows live — instead of Home.
  const [tab, setTab] = useState<string>("service")
  const [sub, setSub] = useState<Record<string, number>>({})
  const [navCollapsed, setNavCollapsed] = useState(false)
  // agent pre-selected when the user clicks an agent on the reporting Overview → jumps to Reports
  const [reportAgent, setReportAgent] = useState<string | undefined>(undefined)
  const [settingsScreen, setSettingsScreen] = useState<SettingsScreenId>(
    DEFAULT_SETTINGS_SCREEN,
  )
  // Service Inbound starts in Training Mode; graduating swaps it for the real
  // console with no other change to routing below — see ServiceTrainingMode.
  const [serviceMode, setServiceMode] = useState<"training" | "graduated">("training")
  const [graduatedOn, setGraduatedOn] = useState<string | null>(null)
  // Training progress is lifted here so it survives switching to the post-training
  // flow and back (otherwise ServiceTrainingMode remounts and resets to Week 1).
  const [trainingWeeks, setTrainingWeeks] = useState<Record<"inbound" | "outbound", 0 | 1 | 2 | 3 | 4>>({
    inbound: 1,
    outbound: 1,
  })
  const [trainingPackage, setTrainingPackage] = useState<"inbound" | "outbound" | "both">("both")

  // The bottom-left flow switcher drives both directions. Jumping straight into
  // the post-training flow (without walking through graduation) still needs a
  // date label for the "Graduated from training" chip, so default one in.
  const DEFAULT_GRADUATED_ON = "Jul 21"
  const goToTrainingFlow = () => {
    setServiceMode("training")
    setTab("service")
  }
  const goToPostTrainingFlow = () => {
    setGraduatedOn((d) => d ?? DEFAULT_GRADUATED_ON)
    setServiceMode("graduated")
    setTab("service")
    const svc = TABS.find((t: any) => t.id === "service")
    const overviewIdx = svc?.secondary?.findIndex((s: any) => s.label === "Overview") ?? 0
    setSub((s) => ({ ...s, service: overviewIdx >= 0 ? overviewIdx : 0 }))
  }

  const current = TABS.find((t: any) => t.id === tab) ?? TABS[0]
  const curSub = sub[tab] ?? 0
  const isSettings = tab === "settings"
  const activeSettingsScreen = SETTINGS_SCREENS.find(
    (s) => s.id === settingsScreen,
  )

  const activeSubLabel = current.secondary?.[curSub]?.label

  // Action Items tab (ported from intelligent-console-v2 sales)
  const showActionItems =
    (current.id === "sales" || current.id === "service") && activeSubLabel === "Action Items"

  // Appointments view (Sales and Service)
  const showAppointments =
    (current.id === "sales" || current.id === "service") && activeSubLabel === "Appointments"

  // Service · Overview is a status board; Conversations is the unified customer thread.
  // Both are Service-only React modules — Sales keeps the reporting Overview below.
  const showServiceOverview = current.id === "service" && activeSubLabel === "Overview"
  const showServiceConversations = current.id === "service" && activeSubLabel === "Conversations"
  const showServiceCampaigns = current.id === "service" && activeSubLabel === "Campaigns"
  const showServiceTraining = current.id === "service" && serviceMode === "training"

  // Sales / Service · Overview & Reports sub-tabs powered by the React reporting module
  const isReportTab = current.id === "sales" || current.id === "service"
  const reportView = activeSubLabel === "Reports" ? "reports" : activeSubLabel === "Overview" ? "overview" : null
  const showReports =
    isReportTab && reportView !== null && !showActionItems && !showAppointments && !showServiceOverview

  return (
    <div className="app">
      {/* Primary icon rail */}
      <aside className="rail">
        <div className="rail-logo">
          <img src="/spyne-logo.png" alt="Spyne" style={{ width: 34, height: 34, objectFit: "contain" }} />
        </div>
        <nav
          className="rail-nav"
          onClick={(e) => {
            const b = (e.target as HTMLElement).closest(".rail-item") as HTMLElement | null
            if (b?.dataset.tab) setTab(b.dataset.tab)
          }}
          dangerouslySetInnerHTML={{ __html: railHTML(tab) }}
        />
        <div className="rail-foot">
          <button className="rail-item" title="Help" style={{ width: 44, height: 44 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="12" cy="12" r="9" />
              <path d="M9.6 9.6a2.5 2.5 0 014.4 1.6c0 1.7-2.5 2-2.5 3.3M12 17h.01" />
            </svg>
          </button>
          <button className="rail-avatar" title="Apex Auto Group">AA</button>
        </div>
      </aside>

      {/* Secondary contextual menu — Settings tab gets the dealer-onboarding
          sidebar; every other tab uses the legacy collapsible submenu. */}
      {isSettings ? (
        <SettingsSidebar
          activeScreenId={settingsScreen}
          onSelect={setSettingsScreen}
        />
      ) : showServiceTraining ? null : (
        !navCollapsed && (
          <aside className="submenu">
            <button
              className="nav-collapse-btn"
              title="Collapse menu"
              aria-label="Collapse menu"
              onClick={() => setNavCollapsed(true)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 6l-6 6 6 6M19 6l-6 6 6 6" />
              </svg>
            </button>
            <div
              className="submenu-scroll"
              onClick={(e) => {
                const b = (e.target as HTMLElement).closest(".sub-item") as HTMLElement | null
                if (b?.dataset.sub != null) setSub((s) => ({ ...s, [tab]: Number(b.dataset.sub) }))
              }}
              dangerouslySetInnerHTML={{ __html: submenuHTML(current, curSub) }}
            />
          </aside>
        )
      )}

      {/* Main */}
      <div className="main">
        <header className="topbar">
          <div className="topbar-left">
            {!isSettings && navCollapsed && (
              <button
                className="nav-expand-btn"
                title="Expand menu"
                aria-label="Expand menu"
                onClick={() => setNavCollapsed(false)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 6l6 6-6 6M5 6l6 6-6 6" />
                </svg>
              </button>
            )}
            {isSettings ? (
              <div className="crumbs">
                <b>{current.title}</b>
                <span className="sep">›</span>
                {activeSettingsScreen?.label ?? ""}
              </div>
            ) : (
              <div className="crumbs" dangerouslySetInnerHTML={{ __html: crumbsHTML(current, curSub) }} />
            )}
          </div>
          <div className="topbar-right">
            <div className="search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4-4" />
              </svg>
              <input placeholder="Search" />
            </div>
            <button className="chip">
              <span className="dot" />
              Comprehensive
            </button>
          </div>
        </header>
        {isSettings ? (
          <main className="content" key={`${tab}:${settingsScreen}`}>
            <div className="content-inner">
              <SettingsScreenContent screenId={settingsScreen} />
            </div>
          </main>
        ) : showServiceTraining ? (
          <main className="content" key={`${tab}-service-training`} style={{ padding: 0 }}>
            <div className="console-v2-sales-root w-full min-w-0 bg-spyne-page" style={{ minHeight: "100%" }}>
              <ServiceTrainingMode
                weeks={trainingWeeks}
                onWeeksChange={setTrainingWeeks}
                dealerPackage={trainingPackage}
                onDealerPackageChange={setTrainingPackage}
                onGraduate={(date) => {
                  setGraduatedOn(date)
                  setServiceMode("graduated")
                  setSub((s) => ({ ...s, [tab]: 0 })) // land on Overview, the real console's front door
                }}
              />
            </div>
          </main>
        ) : showActionItems ? (
          <main className="content" key={`${tab}-action-items`} style={{ padding: 0 }}>
            <div className="console-v2-sales-root w-full min-w-0 bg-spyne-page" style={{ minHeight: "100%" }}>
              <ActionItemsConsole />
            </div>
          </main>
        ) : showServiceOverview ? (
          <main className="content" key={`${tab}-service-overview`} style={{ padding: 0 }}>
            <div className="console-v2-sales-root w-full min-w-0 bg-spyne-page" style={{ minHeight: "100%" }}>
              <ServiceOverview
                graduatedOn={graduatedOn ?? undefined}
                onBackToTraining={graduatedOn ? goToTrainingFlow : undefined}
                onNavigate={(label) => {
                  const idx = current.secondary.findIndex((s: any) => s.label === label)
                  if (idx >= 0) setSub((s) => ({ ...s, [tab]: idx }))
                }}
              />
            </div>
          </main>
        ) : showServiceConversations ? (
          <main className="content" key={`${tab}-service-conversations`} style={{ padding: 0 }}>
            <div className="console-v2-sales-root w-full min-w-0 bg-spyne-page" style={{ height: "100%" }}>
              <ServiceInbox />
            </div>
          </main>
        ) : showServiceCampaigns ? (
          <main className="content" key={`${tab}-service-campaigns`} style={{ padding: 0 }}>
            <div className="console-v2-sales-root w-full min-w-0 bg-spyne-page" style={{ minHeight: "100%" }}>
              <ServiceCampaigns />
            </div>
          </main>
        ) : showAppointments ? (
          <main className="content" key={`${tab}-appointments`} style={{ padding: 0 }}>
            <AppointmentsView dept={current.id === "service" ? "service" : "sales"} />
          </main>
        ) : showReports ? (
          <main className="content" key={`${tab}-${activeSubLabel}`} style={{ padding: 0 }}>
            <Reports
              dept={current.id === "sales" ? "Sales" : "Service"}
              view={reportView as "overview" | "reports"}
              initialAgent={reportAgent}
              onOpenAgent={(id) => {
                const idx = current.secondary.findIndex((s: any) => s.label === "Reports")
                setReportAgent(id)
                if (idx >= 0) setSub((s) => ({ ...s, [tab]: idx }))
              }}
            />
          </main>
        ) : (
          <main className="content" key={tab} dangerouslySetInnerHTML={{ __html: contentHTML(current) }} />
        )}
      </div>

      {/* Prototype-only flow switcher — jump between the during-training and
          post-training experiences from anywhere. Not part of the shipping product. */}
      <FlowSwitcher
        mode={serviceMode}
        onDuring={goToTrainingFlow}
        onPost={goToPostTrainingFlow}
      />
    </div>
  )
}

/** Fixed bottom-left segmented toggle between the two prototype flows. Uses the
 *  console shell's global tokens (:root in console.css) since it sits outside the
 *  Service module's scoped design-token root. */
function FlowSwitcher({
  mode,
  onDuring,
  onPost,
}: {
  mode: "training" | "graduated"
  onDuring: () => void
  onPost: () => void
}) {
  const seg = (active: boolean): CSSProperties => ({
    appearance: "none",
    border: "none",
    cursor: "pointer",
    borderRadius: 8,
    padding: "7px 13px",
    fontSize: 12.5,
    fontWeight: 600,
    fontFamily: "inherit",
    lineHeight: 1.1,
    background: active ? "var(--surface-brand, #522EBF)" : "transparent",
    color: active ? "#fff" : "var(--text-muted, #86839A)",
    transition: "background .15s, color .15s",
  })
  return (
    <div
      role="group"
      aria-label="Prototype flow switcher"
      style={{
        position: "fixed",
        left: 72,
        bottom: 18,
        zIndex: 300,
        background: "var(--surface-default, #fff)",
        border: "1px solid var(--border-default, #E1E3E9)",
        borderRadius: 12,
        boxShadow: "0 6px 20px rgba(24,16,56,.16)",
        padding: "9px 11px 10px",
        maxWidth: "calc(100vw - 36px)",
      }}
    >
      <div
        style={{
          fontSize: 9.5,
          fontWeight: 700,
          letterSpacing: ".07em",
          textTransform: "uppercase",
          color: "var(--text-muted, #86839A)",
          marginBottom: 7,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <span aria-hidden style={{ fontSize: 11 }}>🎓</span>
        Prototype flow · demo only
      </div>
      <div
        style={{
          display: "flex",
          gap: 3,
          background: "var(--surface-sunken, #F1F1F5)",
          borderRadius: 10,
          padding: 3,
        }}
      >
        <button
          type="button"
          style={seg(mode === "training")}
          aria-pressed={mode === "training"}
          onClick={onDuring}
        >
          During training
        </button>
        <button
          type="button"
          style={seg(mode === "graduated")}
          aria-pressed={mode === "graduated"}
          onClick={onPost}
        >
          Post-training
        </button>
      </div>
    </div>
  )
}
