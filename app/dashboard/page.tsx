import { createClient } from "@/lib/supabase/server";
import DashboardContent from "./DashboardContent";
import type { Request } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    // Simplified queries for stats dashboard
    const [profileRes, statsRes, recentRes] = await Promise.all([
        supabase.from("profiles").select("role").eq("id", user.id).single(),
        supabase.from("requests").select("status"),
        supabase.from("requests")
            .select("*, authority:authorities(name), creator:profiles!created_by(full_name)")
            .order("created_at", { ascending: false })
            .limit(10)
    ]);

    const profileData = profileRes.data;
    const allRequests = statsRes.data || [];
    let recentRequests = recentRes.data || [];

    const metadataRole = (user.user_metadata?.role || user.app_metadata?.role || "").toLowerCase();
    const isAdminEmail = (user.email?.toLowerCase() || "").includes("admin") || (user.email?.toLowerCase() || "").includes("amir");
    const isAdmin = profileData?.role === "admin" || metadataRole === "admin" || isAdminEmail;

    // Filter recent if not admin
    if (!isAdmin) {
        recentRequests = recentRequests.filter(r => r.created_by === user.id);
    }

    return (
        <DashboardContent
            stats={{
                total: allRequests.length,
                new: allRequests.filter(r => r.status === 'new').length,
                processing: allRequests.filter(r => r.status === 'sent_to_authority').length,
                completed: allRequests.filter(r => r.status === 'delivered').length
            }}
            recentRequests={recentRequests as Request[]}
            isAdmin={!!isAdmin}
        />
    );
}
