import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { formatDateTime } from "@/lib/utils";
import { STATUS_ORDER, STATUS_LABELS } from "@/lib/types";
import {
    FileText,
    User,
    Building2,
    Calendar,
    Hash,
    ExternalLink,
    ChevronRight,
    History,
    Info,
    UserCheck,
    Phone,
    ArrowRight,
    ShieldCheck,
    Circle,
    CheckCircle2,
    FileCheck,
    UploadCloud,
    MapPin
} from "lucide-react";
import StatusUpdater from "@/components/StatusUpdater";
import type { Request, StatusHistory, RequestStatus } from "@/lib/types";
import Link from "next/link";
import RevertButton from "@/components/RevertButton";
import RequestMetadataEditor from "@/components/RequestMetadataEditor";

export const dynamic = "force-dynamic";

export default async function RequestDetailsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    // Parallel fetching for performance
    const [requestRes, historyRes, authoritiesRes] = await Promise.all([
        supabase
            .from("requests")
            .select("*, authority:authorities(*), creator:profiles!created_by(full_name), last_modifier:profiles!last_modified_by(full_name)")
            .eq("id", id)
            .single(),
        supabase
            .from("status_history")
            .select("*, profiles(full_name)")
            .eq("request_id", id)
            .order("created_at", { ascending: false }),
        supabase
            .from("authorities")
            .select("*")
            .order("name")
    ]);

    const request = requestRes.data;
    const history = historyRes.data;
    const authorities = authoritiesRes.data || [];

    if (!request) notFound();

    const currentStatusIdx = STATUS_ORDER.indexOf(request.status as RequestStatus);

    return (
        <div className="max-w-6xl mx-auto space-y-10 pb-24 slide-up">

            {/* Dynamic Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 border-b border-latte-200 pb-10">
                <div className="space-y-3">
                    <div className="flex items-center gap-2 text-latte-400 font-black text-[10px] uppercase tracking-[0.2em] mb-1">
                        <Link href="/dashboard" className="hover:text-latte-900 transition-colors">لوحة التحكم</Link>
                        <ChevronRight className="w-3 h-3" />
                        <span>معاملة رقم: {request.request_number}</span>
                    </div>
                    <h1 className="text-4xl font-black text-latte-950 tracking-tight leading-tight">
                        {request.title}
                    </h1>
                    <div className="flex items-center gap-4 flex-wrap">
                        <div className="px-3 py-1 rounded-lg bg-latte-100 border border-latte-200 text-latte-700 text-[11px] font-black uppercase tracking-widest">
                            {request.request_number}
                        </div>
                        <div className="px-3 py-1 rounded-lg bg-latte-100 border border-latte-200 text-latte-500 text-[11px] font-bold">
                            تاريخ التسجيل: {formatDateTime(request.created_at)}
                        </div>
                        <RequestMetadataEditor request={request} authorities={authorities} />
                    </div>
                </div>

                {request.pdf_url && (
                    <a
                        href={request.pdf_url}
                        target="_blank"
                        className="btn-ghost !rounded-2xl !px-8 !py-4 shadow-xl group border-blue-500/10 hover:border-blue-500/30"
                    >
                        <FileText className="w-5 h-5 text-blue-400" />
                        <span className="text-sm font-black">تحميل المستند الرسمي</span>
                        <ExternalLink className="w-4 h-4 ml-[-4px] opacity-40 group-hover:opacity-100 transition-opacity" />
                    </a>
                )}
            </div>

            {/* Main Grid: Management Flow */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                {/* Left Column: Flow & Actions (2/3 width) */}
                <div className="lg:col-span-2 space-y-10">

                    {/* 1. Processing Roadmap */}
                    <section className="glass-card !rounded-[32px] p-8 md:p-10">
                        <div className="flex items-center justify-between mb-10 gap-4 flex-wrap">
                            <div className="flex items-center gap-3">
                                <div className="w-1.5 h-6 bg-latte-700 rounded-full" />
                                <h3 className="text-xl font-black text-latte-950">خريطة المعالجة الفنية</h3>
                            </div>
                            {history && history.length > 0 && (
                                <RevertButton requestId={request.id} />
                            )}
                        </div>

                        <div className="relative">
                            <div className="hidden sm:block absolute top-[1.5rem] right-10 left-10 h-[2px] bg-latte-200 z-0 rounded-full" />
                            <div className="flex justify-between items-start relative z-10 gap-2">
                                {(STATUS_ORDER as RequestStatus[]).map((step, idx) => {
                                    const isDone = idx <= currentStatusIdx;
                                    const isCurrent = idx === currentStatusIdx;

                                    // Semantic Colors Mapping
                                    const colorMap: Record<RequestStatus, string> = {
                                        new: 'latte',
                                        sent_to_authority: 'blue',
                                        response_received: 'amber',
                                        delivered: 'emerald'
                                    };

                                    const color = colorMap[step];

                                    return (
                                        <div key={idx} className="flex flex-col items-center flex-1 group">
                                            <div className={`w-12 h-12 rounded-[18px] mb-4 flex items-center justify-center transition-all duration-700 border-2 ${isDone
                                                ? (color === 'emerald' ? 'bg-emerald-50 border-emerald-500 text-emerald-600' :
                                                    color === 'amber' ? 'bg-amber-50 border-amber-500 text-amber-600' :
                                                        color === 'blue' ? 'bg-blue-50 border-blue-500 text-blue-600' :
                                                            'bg-latte-100 border-latte-500 text-latte-700')
                                                : 'bg-latte-50 border-latte-200 text-latte-300'
                                                } ${isCurrent ? 'scale-110 ring-8 ring-latte-100/50 !border-2' : ''}`}>
                                                {isDone ? <CheckCircle2 className="w-5 h-5" /> : <div className="w-2 h-2 rounded-full bg-current" />}
                                            </div>
                                            <span className={`text-[10px] sm:text-xs font-black text-center transition-colors ${isDone ? 'text-latte-900' : 'text-latte-400'
                                                }`}>
                                                {STATUS_LABELS[step]}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* 2. Decision Center (Status Updater) */}
                    {request.status !== 'delivered' && (
                        <section className="glass-card !rounded-[32px] p-0 overflow-hidden border-latte-200">
                            <div className="bg-latte-100 px-8 pt-8 pb-4">
                                <div className="flex items-center gap-3 mb-2">
                                    <ShieldCheck className="w-5 h-5 text-latte-700" />
                                    <h3 className="text-xl font-black text-latte-950">لوحة اتخاذ القرار</h3>
                                </div>
                                <p className="text-latte-500 text-sm font-bold pr-8">تغيير حالة الطلب وتوثيق الإجراءات الإدارية المتخذة.</p>
                            </div>
                            <div className="p-8">
                                <StatusUpdater requestId={request.id} currentStatus={request.status as RequestStatus} />
                            </div>
                        </section>
                    )}

                    {/* 3. History Timeline */}
                    <section className="space-y-6">
                        <div className="flex items-center justify-between px-1">
                            <h3 className="text-2xl font-black text-latte-900 flex items-center gap-3">
                                <History className="w-6 h-6 text-latte-500" />
                                سجل الحالة والتدقيق
                            </h3>
                        </div>

                        <div className="space-y-4">
                            {history?.map((entry, idx) => (
                                <div key={entry.id} className="glass-card !rounded-[24px] p-6 relative group border-latte-100">
                                    <div className="flex items-start gap-5">
                                        <div className="w-1.5 h-full absolute right-0 top-0 bottom-0 bg-latte-600/20 group-hover:bg-latte-600/50 transition-colors" />
                                        <div className="w-10 h-10 rounded-xl bg-latte-100 border border-latte-200 flex items-center justify-center shrink-0">
                                            <Circle className={`w-3 h-3 ${idx === 0 ? 'text-latte-700 fill-latte-700 animate-pulse' : 'text-latte-300'}`} />
                                        </div>
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="inline-block px-3 py-1 rounded-lg bg-latte-50 border border-latte-200 text-[10px] font-black text-latte-700 tracking-widest uppercase">
                                                    {STATUS_LABELS[entry.status as RequestStatus]}
                                                </span>
                                                <span className="text-[10px] font-bold text-latte-400">{formatDateTime(entry.created_at)}</span>
                                            </div>
                                            <p className="text-latte-700 text-sm leading-relaxed font-medium">{entry.note || "لا توجد ملاحظات مرفقة."}</p>
                                            <div className="flex items-center gap-2 pt-2 text-[10px] font-black text-latte-500 uppercase tracking-widest">
                                                <UserCheck className="w-3.5 h-3.5" />
                                                <span>بواسطة: {entry.profiles?.full_name || "النظام"}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                </div>

                {/* Right Column: Metadata Cards (1/3 width) */}
                <div className="space-y-8">

                    {/* Authority Card */}
                    <section className="glass-card !rounded-[28px] overflow-hidden">
                        <div className="bg-latte-100 p-6 border-b border-latte-200 flex items-center gap-3">
                            <Building2 className="w-5 h-5 text-latte-600" />
                            <span className="text-xs font-black text-latte-500 uppercase tracking-widest">الجهة الحكومية الموجه لها</span>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-latte-400 uppercase tracking-widest">الجهة الحكومية</p>
                                <p className="text-xl font-black text-latte-950">{request.authority?.name || "عام"}</p>
                                <p className="text-latte-500 text-[10px] font-bold uppercase tracking-widest">{request.authority?.category || "تصنيف عام"}</p>
                            </div>
                            
                            {request.governorate && (
                                <div className="pt-4 border-t border-latte-50 space-y-2">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-coffee-600" />
                                        <span className="text-[10px] font-black text-latte-400 uppercase tracking-widest">الموقع الجغرافي</span>
                                    </div>
                                    <p className="text-latte-900 font-black">{request.governorate}</p>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* 2. Applicant Card */}
                    <section className="glass-card !rounded-[28px] overflow-hidden border-latte-200">
                        <div className="bg-latte-100 p-6 border-b border-latte-200 flex items-center gap-3">
                            <User className="text-latte-600 w-5 h-5" />
                            <span className="text-xs font-black text-latte-500 uppercase tracking-widest">بيانات مقدم المعاملة</span>
                        </div>
                        <div className="p-6 space-y-5">
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-latte-400 uppercase tracking-widest">الاسم الكامل</p>
                                <p className="text-latte-900 font-bold">{request.applicant_name}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-latte-400 uppercase tracking-widest">الرقم القومي</p>
                                <p className="text-latte-900 font-mono text-sm tracking-wider" dir="ltr">{request.national_id}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-latte-400 uppercase tracking-widest">رقم الاتصال</p>
                                <div className="flex items-center gap-2 text-latte-900 font-bold text-sm" dir="ltr">
                                    <Phone className="w-3.5 h-3.5 text-latte-400" />
                                    {request.phone}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Authority Response Section (NEW) */}
                    {(request.response_text || request.response_pdf_url) && (
                        <section className="glass-card !rounded-[28px] overflow-hidden border-amber-200 bg-amber-50/5 relative">
                            <div className="absolute top-0 right-0 w-1 h-full bg-amber-500" />
                            <div className="bg-amber-100/50 p-6 border-b border-amber-200 flex items-center gap-3">
                                <FileCheck className="text-amber-600 w-5 h-5" />
                                <span className="text-xs font-black text-amber-700 uppercase tracking-widest">الرد الرسمي النهائي</span>
                            </div>
                            <div className="p-6 space-y-5">
                                {request.response_text && (
                                    <div className="space-y-2">
                                        <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest ps-1">منطوق الرد</p>
                                        <div className="bg-white/50 p-4 rounded-xl border border-amber-100 text-latte-950 font-bold text-sm leading-relaxed">
                                            {request.response_text}
                                        </div>
                                    </div>
                                )}

                                {request.response_pdf_url && (
                                    <a
                                        href={request.response_pdf_url}
                                        target="_blank"
                                        className="flex items-center justify-between p-4 rounded-xl bg-amber-600 text-white hover:bg-amber-700 transition-all shadow-lg shadow-amber-600/20 group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <UploadCloud className="w-5 h-5 opacity-80" />
                                            <span className="text-sm font-black">تحميل مرفق الرد الرسمي</span>
                                        </div>
                                        <ExternalLink className="w-4 h-4 opacity-50 group-hover:opacity-100" />
                                    </a>
                                )}
                            </div>
                        </section>
                    )
                    }

                    {/* Audit Tracking Card */}
                    <section className="glass-card !rounded-[28px] overflow-hidden border-latte-200">
                        <div className="bg-latte-100 p-6 border-b border-latte-200 flex items-center gap-3">
                            <ShieldCheck className="text-latte-600 w-5 h-5" />
                            <span className="text-xs font-black text-latte-500 uppercase tracking-widest">سجل المسؤولية والتدقيق</span>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-latte-100 flex items-center justify-center text-latte-700 font-black">
                                    {(request.creator?.full_name || "م").charAt(0)}
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-latte-400 uppercase tracking-widest">أنشئ بواسطة</p>
                                    <p className="text-latte-900 font-bold text-sm">{request.creator?.full_name || "النظام"}</p>
                                </div>
                            </div>

                            {request.last_modifier && (
                                <div className="flex items-center gap-4 pt-2 border-t border-latte-50">
                                    <div className="w-10 h-10 rounded-full bg-latte-100 flex items-center justify-center text-latte-700 font-black">
                                        {(request.last_modifier?.full_name || "م").charAt(0)}
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-latte-400 uppercase tracking-widest">آخر تعديل بواسطة</p>
                                        <p className="text-latte-900 font-bold text-sm">{request.last_modifier?.full_name}</p>
                                        <p className="text-[9px] text-latte-400 font-medium">{formatDateTime(request.updated_at)}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Internal Notes Card */}
                    <section className="glass-card !rounded-[28px] p-6 space-y-4">
                        <div className="flex items-center gap-3">
                            <Info className="w-5 h-5 text-latte-600" />
                            <h4 className="text-sm font-black text-latte-900 uppercase tracking-wider">ملاحظات داخلية</h4>
                        </div>
                        <div className="bg-latte-50 p-5 rounded-2xl border border-latte-100">
                            <p className="text-latte-600 text-sm leading-relaxed italic font-medium">
                                {request.notes || "لم يتم تدوين ملاحظات إضافية عند التكويد."}
                            </p>
                        </div>
                    </section>

                    {/* Action Bar */}
                    <Link href="/dashboard" className="flex items-center justify-center gap-3 p-5 rounded-[22px] bg-latte-100 border border-latte-200 text-latte-500 hover:text-latte-900 hover:bg-latte-200 transition-all font-black text-xs uppercase tracking-widest">
                        <ArrowRight className="w-4 h-4" />
                        العودة لقائمة الطلبات
                    </Link>

                </div>

            </div>
        </div>
    );
}
