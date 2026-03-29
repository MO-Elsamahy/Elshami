"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
    ArrowLeft,
    Send,
    CheckCircle2,
    Info,
    Clock,
    ShieldCheck,
    ChevronRight,
    MessageSquare,
    UploadCloud,
    FileCheck
} from "lucide-react";
import { STATUS_ORDER, STATUS_LABELS } from "@/lib/types";
import type { RequestStatus } from "@/lib/types";

interface StatusUpdaterProps {
    requestId: string;
    currentStatus: RequestStatus;
}

export default function StatusUpdater({ requestId, currentStatus }: StatusUpdaterProps) {
    const [loading, setLoading] = useState(false);
    const [note, setNote] = useState("");
    const [responseText, setResponseText] = useState("");
    const [responseFile, setResponseFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const currentIndex = STATUS_ORDER.indexOf(currentStatus);
    const nextStatus = STATUS_ORDER[currentIndex + 1] as RequestStatus | undefined;

    async function updateStatus() {
        if (!nextStatus) return;
        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Authentication failed");

            let response_pdf_url: string | null = null;

            // 1. Handle File Upload first if needed
            if (nextStatus === 'response_received' && responseFile) {
                setUploading(true);
                const fileExt = responseFile.name.split('.').pop();
                const fileName = `response_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
                const filePath = `${user.id}/${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from("request-pdfs")
                    .upload(filePath, responseFile);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from("request-pdfs")
                    .getPublicUrl(filePath);

                response_pdf_url = publicUrl;
                setUploading(false);
            }

            // 2. Update Request (Status + Response Details)
            const updatePayload: any = {
                status: nextStatus,
                last_modified_by: user.id
            };

            if (nextStatus === 'response_received') {
                updatePayload.response_text = responseText.trim() || null;
                if (response_pdf_url) {
                    updatePayload.response_pdf_url = response_pdf_url;
                }
            }

            const { error: requestError } = await supabase
                .from("requests")
                .update(updatePayload)
                .eq("id", requestId);

            if (requestError) throw requestError;

            // 3. Add History Entry
            const { error: historyError } = await supabase
                .from("status_history")
                .insert([{
                    request_id: requestId,
                    status: nextStatus,
                    changed_by: user.id,
                    note: note.trim() || undefined
                }]);

            if (historyError) throw historyError;

            toast.success(`تم تحديث مسار المعاملة إلى: ${STATUS_LABELS[nextStatus]}`);
            setNote("");
            setResponseText("");
            setResponseFile(null);
            router.refresh();
        } catch (error: any) {
            console.error("Update error:", error);
            toast.error(error.message || "عذراً، تعذر تحديث الحالة حالياً.");
        } finally {
            setLoading(false);
            setUploading(false);
        }
    }

    if (!nextStatus) {
        return (
            <div className="p-6 rounded-2xl bg-brand-navy-50 border border-brand-navy-100 flex flex-col items-center text-center gap-4">
                <div className="w-12 h-12 rounded-full bg-brand-navy-100 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-brand-navy-600" />
                </div>
                <div className="space-y-1">
                    <h4 className="text-brand-navy-900 font-black">المعاملة مكتملة التنفيذ</h4>
                    <p className="text-brand-navy-400 text-xs font-bold uppercase tracking-widest leading-relaxed">تم إغلاق ملف الطلب وتسليمه رسمياً لصاحب الشأن.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">

            {/* Visual Direction Indicator */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-brand-navy-100/50">
                <div className="flex flex-col gap-1 items-start ps-4">
                    <span className="text-[10px] font-black text-brand-navy-300 uppercase tracking-widest">الموقف الحالي</span>
                    <span className="text-brand-navy-900 font-bold text-sm">{STATUS_LABELS[currentStatus]}</span>
                </div>
                <div className="flex items-center text-brand-navy-200">
                    <ChevronRight className="w-6 h-6" />
                </div>
                <div className="flex flex-col gap-1 items-end pe-4">
                    <span className="text-[10px] font-black text-brand-blue-600 uppercase tracking-widest">الموقف التالي</span>
                    <span className="text-brand-navy-800 font-bold text-sm tracking-wide">{STATUS_LABELS[nextStatus]}</span>
                </div>
            </div>

            {/* Narrative Input */}
            <div className="space-y-3">
                <div className="flex items-center gap-2 ps-1">
                    <MessageSquare className="w-4 h-4 text-brand-navy-400" />
                    <label className="text-[10px] font-black text-brand-navy-600 uppercase tracking-widest">ملاحظات التحديث / الإجراء المتخذ</label>
                </div>
                <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="يرجى تدوين الإجراء التنفيذي الذي تم اتخاذه للتحديث..."
                    className="input-base !min-h-[120px] !py-5 border-brand-blue-500/10 focus:border-brand-blue-500/40"
                />
            </div>

            {/* Response Received Fields */}
            {nextStatus === 'response_received' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 ps-1">
                            <FileCheck className="w-4 h-4 text-brand-blue-600" />
                            <label className="text-[10px] font-black text-brand-blue-700 uppercase tracking-widest">منطوق الرد الرسمي المستلم</label>
                        </div>
                        <textarea
                            value={responseText}
                            onChange={(e) => setResponseText(e.target.value)}
                            placeholder="اكتب هنا ملخص الرد الذي ورد من الجهة المختصة..."
                            className="input-base !min-h-[140px] !py-5 border-brand-blue-500/20 focus:border-brand-blue-500/50 bg-brand-blue-50/10"
                        />
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center gap-2 ps-1">
                            <UploadCloud className="w-4 h-4 text-brand-navy-400" />
                            <label className="text-[10px] font-black text-brand-navy-600 uppercase tracking-widest">المرفق الرسمي للرد (اختياري)</label>
                        </div>
                        <label className="flex flex-col items-center justify-center min-h-[160px] p-8 rounded-2xl border-2 border-dashed border-brand-navy-100 bg-white hover:bg-brand-navy-50 transition-all cursor-pointer group hover:border-brand-navy-300">
                            <div className="flex flex-col items-center gap-3 text-center">
                                {responseFile ? (
                                    <div className="space-y-3 animate-in fade-in zoom-in">
                                        <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto shadow-inner">
                                            <FileCheck className="w-8 h-8" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-xs font-black text-brand-navy-950 truncate max-w-[200px]">{responseFile.name}</p>
                                            <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">جاهز للرفع والتشفير</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={(e) => { e.preventDefault(); setResponseFile(null); }}
                                            className="text-[10px] font-black text-red-500 hover:text-red-600 underline uppercase tracking-widest"
                                        >
                                            إلغاء الملف
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <div className="w-16 h-16 bg-brand-navy-50 rounded-2xl flex items-center justify-center text-brand-navy-300 group-hover:text-brand-navy-400 transition-colors">
                                            <UploadCloud className="w-8 h-8" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm font-black text-brand-navy-900 leading-none">اضغط لرفع الرد الرسمي</p>
                                            <p className="text-[10px] text-brand-navy-400 font-bold uppercase tracking-widest">صورة أو ملف PDF حتى 5 ميجا</p>
                                        </div>
                                    </>
                                )}
                            </div>
                            <input
                                type="file"
                                className="hidden"
                                accept=".pdf,image/*"
                                onChange={(e) => setResponseFile(e.target.files?.[0] || null)}
                            />
                        </label>
                    </div>
                </div>
            )}

            {/* Decision CTA */}
            <button
                onClick={updateStatus}
                disabled={loading}
                className="btn-primary w-full !py-5 !rounded-2xl group relative overflow-hidden active:scale-[0.99] transition-all shadow-brand-navy-500/20"
            >
                <div className="absolute inset-0 bg-gradient-to-l from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out" />
                {loading || uploading ? (
                    <div className="flex items-center gap-3">
                        <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                        <span>{uploading ? "جاري رفع المستند..." : "جاري المعالجة..."}</span>
                    </div>
                ) : (
                    <div className="flex items-center justify-center gap-3">
                        <span className="text-lg font-black tracking-wide">اعتماد التحديث الانتقالي</span>
                        <Send className="w-5 h-5 group-hover:translate-x-[-4px] group-hover:translate-y-[-2px] transition-transform duration-300" />
                    </div>
                )}
            </button>

            {/* Safety Info */}
            <div className="flex items-start gap-3 p-4 rounded-xl bg-brand-navy-50 border border-brand-navy-100">
                <Info className="w-4 h-4 text-brand-navy-400 shrink-0 mt-0.5" />
                <p className="text-[10px] font-medium text-brand-navy-600 leading-relaxed text-right">
                    بمجرد الضغط على اعتماد، سيتم توثيق هذا الإجراء في سجل الحالة المفتوحة بشكل دائم،
                    وسيتمكن الموظفون ذوي الصلاحية من مراجعة التفاصيل.
                </p>
            </div>

        </div>
    );
}
