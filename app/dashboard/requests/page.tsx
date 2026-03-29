import { createClient } from "@/lib/supabase/server";
import RequestsContent from "./RequestsContent";
import type { Request } from "@/lib/types";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function RequestsPage() {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    // Parallel fetching for faster load
    const [profileRes, requestsRes] = await Promise.all([
        supabase.from("profiles").select("role").eq("id", user.id).single(),
        supabase.from("requests")
            .select("*, authority:authorities(name), creator:profiles!created_by(full_name)")
            .order("created_at", { ascending: false })
    ]);

    const profileData = profileRes.data;
    let requests = requestsRes.data || [];

    const metadataRole = (user.user_metadata?.role || user.app_metadata?.role || "").toLowerCase();
    const isAdminEmail = user.email?.toLowerCase().includes("admin") || user.email?.toLowerCase().includes("amir");
    const isAdmin = !!(profileData?.role === "admin" || metadataRole === "admin" || isAdminEmail);


    return (
        <RequestsContent
            initialRequests={requests as Request[]}
            isAdmin={isAdmin}
        />
    );
}
