import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardSidebar from "@/components/DashboardSidebar";
import GuidedTour from "@/components/GuidedTour";
import CompanyBranding from "@/components/CompanyBranding";
import type { Profile, UserRole } from "@/lib/types";
import ProfileErrorFallback from "@/components/ProfileErrorFallback";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

    let profile: Profile | null = profileData;

    // Fallback logic for role and name
    const rawMetadataRole = user.user_metadata?.role || user.app_metadata?.role || "";
    const metadataRole = typeof rawMetadataRole === 'string' ? rawMetadataRole.toLowerCase() : "";
    const isAdminEmail = user.email?.toLowerCase().includes("admin") || user.email?.toLowerCase().includes("amir"); // Amir is the project owner

    // Database role check (case-insensitive)
    const dbRole = profileData?.role?.toLowerCase();

    // finalRole priority: 
    // 1. Hardcoded admin emails/metadata (Force)
    // 2. Database role if exists
    // 3. Default to employee
    const finalRole: UserRole = (metadataRole === "admin" || isAdminEmail || dbRole === "admin") ? "admin" : "employee";

    // Fallback to Metadata if Profile is missing in DB
    if (!profileData) {
        const fallbackName = user.user_metadata?.full_name || user.email?.split("@")[0] || "مستخدم";

        profile = {
            id: user.id,
            email: user.email || "",
            full_name: fallbackName,
            role: finalRole,
            is_disabled: false,
            created_at: user.created_at,
            updated_at: user.created_at
        };
    } else {
        profile = {
            ...profileData,
            role: finalRole
        };
    }

    if (!profile) {
        return <ProfileErrorFallback />;
    }

    return (
        <div className="min-h-screen bg-slate-50 text-brand-navy-950 relative overflow-x-hidden">

            {/* Global Ambient Background */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-5%] w-[600px] h-[600px] bg-brand-navy-100/30 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[10%] w-[500px] h-[500px] bg-brand-blue-50/20 rounded-full blur-[100px]" />
            </div>

            <DashboardSidebar profile={profile as Profile} />

            {/* Main Workspace: Adpative padding for fixed sidebar */}
            <main className="lg:pr-72 flex flex-col min-h-screen relative z-10 transition-all duration-500 pt-16 lg:pt-0">
                <div className="flex-1 w-full max-w-[1600px] mx-auto px-4 py-8 md:p-10 lg:p-14">
                    <div className="fade-in">
                        {children}
                    </div>
                </div>

                <footer className="mt-auto py-10 px-4 md:px-10 lg:px-14 border-t border-brand-navy-100/50 bg-white/30 backdrop-blur-xl relative z-20">
                    <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
                        {/* Company Branding */}
                        <div className="flex items-center gap-4 group">
                            <div className="w-12 h-12 relative overflow-hidden rounded-2xl border border-brand-navy-100/50 shadow-lg transition-transform group-hover:scale-105 duration-500 bg-white p-1">
                                <img
                                    src="/FON.jpg"
                                    alt="Logo"
                                    className="w-full h-full object-contain"
                                />
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-black text-brand-navy-400 uppercase tracking-widest leading-none mb-1.5">مكتب النائب محمود الشامي</p>
                                <CompanyBranding />
                            </div>
                        </div>
                    </div>

                    <div className="max-w-[1600px] mx-auto mt-8 pt-8 border-t border-brand-navy-100/50 flex flex-col md:flex-row items-center justify-between text-[10px] font-bold text-brand-navy-400 gap-4">
                        <p>© {new Date().getFullYear()} جميع الحقوق محفوظة لمكتب النائب المهندس محمود الشامي</p>
                        <div className="flex items-center gap-6">
                            <span className="hover:text-brand-navy-950 transition-colors cursor-help">اتفاقية الاستخدام</span>
                            <span className="hover:text-brand-navy-950 transition-colors cursor-help">سياسة الخصوصية</span>
                        </div>
                    </div>
                </footer>
            </main>
            {profile && <GuidedTour profile={profile as Profile} />}
        </div>
    );
}
