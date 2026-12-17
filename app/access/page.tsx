import { hasSession } from "@ia/lib/server/session";
import AccessLogin from "./_components/AccessLogin";
import AccessDashboard from "./_components/AccessDashboard";

export const dynamic = "force-dynamic";

export default async function AccessPage() {
    const ok = await hasSession();
    return ok ? <AccessDashboard /> : <AccessLogin />;
}
