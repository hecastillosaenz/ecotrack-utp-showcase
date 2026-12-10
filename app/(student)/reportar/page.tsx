import { getConfig } from "@/lib/queries/config";
import { loadLocations } from "@/lib/queries/locations";
import { ReportFlow } from "./report-flow";

export default async function ReportPage() {
  const [nodes, aiEnabled] = await Promise.all([loadLocations(), getConfig("ai_enabled", false)]);
  return <ReportFlow nodes={nodes} aiEnabled={aiEnabled} />;
}
