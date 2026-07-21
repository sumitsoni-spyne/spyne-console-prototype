import CsmCockpit from "@/components/max-2/service/csm-cockpit/CsmCockpit"

export default function CsmCockpitPage() {
  return (
    <div
      className="console-v2-sales-root w-full min-w-0 bg-spyne-page"
      style={{ height: "100vh", overflowY: "auto" }}
    >
      <CsmCockpit />
    </div>
  )
}
