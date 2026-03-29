import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";
import { STATUS_LABELS } from "@/lib/types";
import Link from "next/link";
import {
    Archive,
    Search,
    History,
    FileBadge,
    Eye,
    Building2,
    Calendar,
    Layers,
    Search as SearchIcon
} from "lucide-react";
import type { RequestStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ArchivePage() {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    const isAdmin = profile?.role === "admin";

    let query = supabase
        .from("requests")
        .select("*, authority:authorities(name)")
        .eq("status", "delivered")
        .order("created_at", { ascending: false });

    if (!isAdmin) {
        query = query.eq("created_by", user.id);
    }

    const { data: requests } = await query;

    return (
        <div className="space-y-12 slide-up">

            {/* Archive Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-latte-200 pb-10">
                <div className="space-y-3">
                    <div className="flex items-center gap-3 text-latte-600 font-black text-xs uppercase tracking-[0.3em] mb-1">
                        <Archive className="w-5 h-5" />
                        الأرشيف الموحد للمعاملات
                    </div>
                    <h1 className="text-4xl font-black text-latte-950 tracking-tight leading-tight">سجل المعاملات المكتملة</h1>
                    <p className="text-latte-500 text-lg font-medium">قائمة تاريخية شاملة لجميع الطلبات التي تم تسويتها وإغلاق ملفاتها رسمياً.</p>
                </div>

                {/* Quick Search */}
                <div className="w-full md:w-80 relative group">
                    <input
                        type="text"
                        placeholder="البحث في الأرشيف..."
                        className="input-base !py-3.5 !ps-12 !text-sm bg-white"
                    />
                    <div className="absolute inset-y-0 start-4 flex items-center pointer-events-none">
                        <SearchIcon className="w-4 h-4 text-latte-400 group-focus-within:text-latte-600" />
                    </div>
                </div>
            </div>

            {/* Statistics Mini Bar */}
            <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-latte-100 border border-latte-200">
                    <FileBadge className="w-5 h-5 text-latte-600" />
                    <span className="text-sm font-black text-latte-900">{requests?.length || 0} معاملة مؤرشفة</span>
                </div>
                <div className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-latte-100 border border-latte-200">
                    <History className="w-5 h-5 text-latte-400" />
                    <span className="text-sm font-bold text-latte-500">آخر تحديث: {new Date().toLocaleDateString('ar-EG')}</span>
                </div>
            </div>

            {/* Archive Grid View */}
            <div className="space-y-6">
                <div className="glass-card !rounded-[32px] overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-right">
                            <thead>
                                <tr className="bg-latte-100 text-[10px] font-black text-latte-500 uppercase tracking-[0.2em] border-b border-latte-200">
                                    <th className="px-8 py-6">رقم المرجع</th>
                                    <th className="px-8 py-6">موضوع المعاملة</th>
                                    <th className="px-8 py-6">الجهة التنفيذية</th>
                                    <th className="px-8 py-6">صاحب المعاملة</th>
                                    <th className="px-8 py-6 text-center">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-latte-100">
                                {!requests || requests.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-8 py-24 text-center">
                                            <div className="flex flex-col items-center gap-4">
                                                <div className="w-16 h-16 rounded-full bg-latte-50 border border-latte-100 flex items-center justify-center">
                                                    <Layers className="w-8 h-8 text-latte-200" />
                                                </div>
                                                <p className="text-latte-400 font-bold text-lg">سجل الأرشيف فارغ حالياً.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    requests.map((req) => (
                                        <tr key={req.id} className="group hover:bg-latte-50 transition-all">
                                            <td className="px-8 py-6">
                                                <span className="font-mono font-black text-sm text-latte-400 tracking-tighter" dir="ltr">
                                                    {req.request_number}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="space-y-1">
                                                    <p className="font-bold text-latte-950 text-base group-hover:text-latte-700 transition-colors uppercase tracking-tight">{req.title}</p>
                                                    <div className="flex items-center gap-2 text-[10px] text-latte-500 font-medium">
                                                        <Calendar className="w-3 h-3" />
                                                        تاريخ الأرشفة: {formatDateTime(req.created_at)}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-8 h-8 rounded-lg bg-latte-100 flex items-center justify-center text-latte-500">
                                                        <Building2 className="w-4 h-4" />
                                                    </div>
                                                    <span className="text-latte-600 font-bold text-xs">{req.authority?.name || "عام"}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className="text-latte-600 font-bold text-xs">{req.applicant_name}</span>
                                            </td>
                                            <td className="px-8 py-6 text-center">
                                                <Link
                                                    href={`/dashboard/requests/${req.id}`}
                                                    className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-latte-50 border border-latte-200 text-latte-500 hover:text-latte-900 hover:bg-latte-100 transition-all"
                                                >
                                                    <Eye className="w-4.5 h-4.5 text-latte-400" />
                                                    <span className="text-[10px] font-black uppercase tracking-widest pt-1">عرض السجل</span>
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Information Alert */}
            <div className="glass-card !p-8 !rounded-[28px] border-latte-200 flex flex-col md:flex-row items-center gap-6">
                <div className="w-16 h-16 rounded-[22px] bg-latte-100 border border-latte-200 flex items-center justify-center text-latte-600 shrink-0">
                    <ShieldIcon className="w-8 h-8" />
                </div>
                <div className="space-y-1 text-center md:text-right">
                    <h4 className="text-latte-900 font-black text-lg">الأرشفة المركزية الدائمة</h4>
                    <p className="text-latte-500 text-sm font-medium leading-relaxed">
                        يتم الاحتفاظ بجميع السجلات المؤرشفة في هذه القاعدة المركزية للرجوع إليها في حالات التدقيق الإداري.
                        البيانات هنا للقراءة فقط ولا يمكن تعديلها بعد الانتقال لهذه المرحلة.
                    </p>
                </div>
            </div>

        </div>
    );
}

function ShieldIcon({ className }: { className?: string }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
        </svg>
    );
}
