"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import {
    STATUS_ORDER,
    STATUS_LABELS,
    STATUS_DESCRIPTIONS
} from "@/lib/types";
import {
    Search,
    CheckCircle2,
    Clock,
    FileText,
    Building2,
    User,
    ShieldCheck,
    ChevronLeft,
    Calendar,
    Info,
    FileCheck,
    UploadCloud,
    ExternalLink,
    Sparkles,
    CheckCircle,
    ArrowRight,
    Lock,
    Hash,
    Fingerprint,
    Phone
} from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import type { Request, RequestStatus } from "@/lib/types";
import CompanyBranding from "@/components/CompanyBranding";
import toast from "react-hot-toast";

export default function InquiryPage() {
    const [requestNumber, setRequestNumber] = useState("");
    const [verificationVal, setVerificationVal] = useState("");
    const [request, setRequest] = useState<Request | null>(null);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const supabase = createClient();

    async function handleSearch(e: React.FormEvent) {
        e.preventDefault();
        const cleanNum = requestNumber.trim().toUpperCase();
        if (!cleanNum || !verificationVal) return;

        setLoading(true);
        setRequest(null);
        setSearched(true);

        try {
            const { data, error: err } = await supabase
                .from("requests")
                .select("*, authority:authorities(*)")
                .eq("request_number", cleanNum)
                .or(`phone.eq.${verificationVal},national_id.eq.${verificationVal}`)
                .single();

            if (err || !data) {
                toast.error("عذراً، لم يتم العثور على أي طلب بهذه البيانات. يرجى التأكد من رقم الطلب وبيانات التحقق.");
                setRequest(null);
            } else {
                setRequest(data as unknown as Request);
                toast.success("تم العثور على بيانات الطلب بنجاح.");
            }
        } catch (e) {
            toast.error("حدث خطأ تقني غير متوقع. يرجى المحاولة لاحقاً.");
        } finally {
            setLoading(false);
        }
    }

    const currentIdx = request ? STATUS_ORDER.indexOf(request.status as RequestStatus) : -1;

    return (
        <div className="min-h-screen flex flex-col items-center bg-slate-50 text-brand-navy-950 selection:bg-brand-blue-100 selection:text-brand-navy-900 overflow-x-hidden">
            {/* Ambient Background Elements */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-navy-100/30 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-5%] right-[-5%] w-[30%] h-[35%] bg-brand-blue-50/40 blur-[100px] rounded-full" />
            </div>

            {/* Refined Responsive Header */}
            <header className="w-full h-20 bg-white/70 backdrop-blur-xl border-b border-brand-navy-100/50 sticky top-0 z-50 px-4 md:px-12 flex items-center shadow-sm">
                <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3 md:gap-4 group cursor-pointer"
                    >
                        <Link href="/" className="flex items-center gap-3 md:gap-4 group">
                            <div className="w-10 h-10 md:w-12 md:h-12 bg-brand-navy-500 rounded-xl md:rounded-2xl flex items-center justify-center border border-brand-navy-500/20 shadow-lg group-hover:scale-105 transition-all">
                                <img src="/FON.jpg" alt="Logo" className="w-6 h-6 md:w-8 md:h-8 object-contain rounded-full" />
                            </div>
                            <div className="space-y-0.5">
                                <h1 className="text-brand-navy-900 font-black text-base md:text-xl tracking-tight leading-none text-right">مكتب النائب محمود الشامي</h1>
                                <p className="text-brand-blue-500 text-[8px] md:text-[10px] font-black uppercase tracking-widest italic opacity-80 text-right">منصة خدمة المواطنين المتطورة</p>
                            </div>
                        </Link>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <Link href="/login" className="flex items-center gap-2 md:gap-3 px-4 py-2 md:px-6 md:py-3 rounded-xl md:rounded-2xl bg-white border border-brand-navy-100 hover:border-brand-navy-500 hover:bg-brand-navy-500 hover:text-white transition-all group shadow-sm">
                            <Lock className="w-3.5 h-3.5 md:w-4 md:h-4 text-brand-navy-300 group-hover:text-white transition-colors" />
                            <span className="text-[10px] md:text-[11px] font-black uppercase tracking-widest">بوابة الموظفين</span>
                            <ChevronLeft className="w-3.5 h-3.5 md:w-4 md:h-4 hidden md:block transition-transform group-hover:-translate-x-1" />
                        </Link>
                    </motion.div>
                </div>
            </header>

            <main className="w-full max-w-5xl px-6 pt-16 pb-32 flex flex-col items-center relative z-10">
                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="text-center mb-16"
                >
                    <h2 className="text-5xl md:text-7xl font-black text-brand-navy-500 mb-8 tracking-tighter leading-[1.05]">
                        صوتكم <span className="text-brand-blue-500">مسموع</span> وطلباتكم <br className="hidden md:block" /> محط اهتمامنا الأول
                    </h2>
                    <p className="text-brand-navy-400 font-bold max-w-2xl mx-auto text-lg md:text-xl leading-relaxed opacity-80">
                        المركز الموحد لمتابعة طلبات المواطنين بمكتب النائب المهندس محمود الشامي <br className="hidden md:block" /> عضو مجلس النواب - دائرة المحلة الكبرى.
                    </p>
                </motion.div>

                {/* Integrated Search Suite */}
                <motion.section
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-2xl mb-20"
                >
                    <form onSubmit={handleSearch} className="group relative">
                        {/* Glow effect on hover/focus */}
                        <div className="absolute -inset-1 bg-gradient-to-r from-brand-navy-100 via-brand-blue-50 to-brand-navy-100 rounded-[36px] blur-xl opacity-25 group-hover:opacity-50 transition duration-1000 group-focus-within:duration-200" />

                        <div className="relative bg-white/80 backdrop-blur-2xl p-4 rounded-[40px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border border-white/50 space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="relative">
                                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-navy-300 pointer-events-none group-focus-within:text-brand-blue-500 transition-colors">
                                        <Hash className="w-5 h-5" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        value={requestNumber}
                                        onChange={(e) => setRequestNumber(e.target.value)}
                                        placeholder="رقم الطلب (REQ-...)"
                                        className="w-full bg-brand-navy-50/30 rounded-[28px] text-brand-navy-950 placeholder-brand-navy-300 text-lg font-black pl-14 pr-6 py-5 focus:bg-white focus:ring-0 transition-all border border-transparent focus:border-brand-navy-200/50 shadow-inner"
                                        dir="ltr"
                                    />
                                </div>
                                <div className="relative">
                                    <div className="absolute right-6 top-1/2 -translate-y-1/2 text-brand-navy-300 pointer-events-none group-focus-within:text-brand-blue-500 transition-colors">
                                        <Fingerprint className="w-5 h-5" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        value={verificationVal}
                                        onChange={(e) => setVerificationVal(e.target.value)}
                                        placeholder="بيانات التحقق (الهاتف/الهوية)"
                                        className="w-full bg-brand-navy-50/30 rounded-[28px] text-brand-navy-950 placeholder-brand-navy-300 text-lg font-black pr-14 pl-6 py-5 focus:bg-white focus:ring-0 transition-all border border-transparent focus:border-brand-navy-200/50 shadow-inner text-right"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary w-full !h-[72px] !rounded-[28px] !text-xl !font-black relative overflow-hidden group/btn shadow-xl hover:shadow-2xl active:scale-[0.98] transition-all"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-brand-blue-600 to-brand-navy-950 transition-transform group-hover/btn:scale-105 duration-500" />
                                <div className="relative flex items-center justify-center gap-3">
                                    {loading ? (
                                        <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <Search className="w-6 h-6" />
                                            <span>استخراج ملف المعاملة</span>
                                        </>
                                    )}
                                </div>
                            </button>
                        </div>
                    </form>
                </motion.section>

                {/* Result Section (The Official Case File) */}
                <AnimatePresence mode="wait">
                    {searched && !loading && request && (
                        <motion.div
                            key="result"
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.8, type: "spring", bounce: 0.2 }}
                            className="w-full space-y-10"
                        >
                            {/* 1. Official Header & Status */}
                            <div className="w-full flex flex-col md:flex-row items-center justify-between gap-6 px-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-inner border border-emerald-100">
                                        <CheckCircle className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <h4 className="text-2xl font-black text-brand-navy-900 tracking-tight">تم التحقق من الوثيقة</h4>
                                        <p className="text-emerald-600 text-[10px] font-black uppercase tracking-widest mt-0.5">Verified & Secured Official Document Case</p>
                                    </div>
                                </div>
                                <div className={`px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-[0.2em] shadow-sm border ${request.status === 'delivered' ? 'bg-emerald-500 text-white border-emerald-400' :
                                    request.status === 'response_received' ? 'bg-amber-500 text-white border-amber-400' :
                                        'bg-brand-navy-500 text-white border-brand-navy-400'
                                    }`}>
                                    الحالة النهائية: {STATUS_LABELS[request.status as RequestStatus]}
                                </div>
                            </div>

                            {/* 2. Horizontal Roadmap 2.0 */}
                            <div className="w-full bg-white/60 backdrop-blur-xl border border-white p-10 rounded-[48px] shadow-[0_10px_40px_-10px_rgba(0,0,0,0.03)] overflow-hidden relative group">
                                <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none">
                                    <Clock className="w-32 h-32 text-brand-navy-50 -rotate-12" />
                                </div>
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-12 relative z-10">
                                    {STATUS_ORDER.map((step, idx) => {
                                        const isDone = idx <= currentIdx;
                                        const isCurrent = idx === currentIdx;
                                        const isLast = idx === STATUS_ORDER.length - 1;

                                        return (
                                            <div key={idx} className={`relative flex flex-col items-center flex-1 transition-all duration-700 ${isDone ? 'opacity-100' : 'opacity-20'}`}>
                                                {/* Connecting Line */}
                                                {!isLast && (
                                                    <div className="hidden md:block absolute top-5 left-[50%] w-full h-[3px] bg-brand-navy-100">
                                                        <motion.div
                                                            initial={{ scaleX: 0 }}
                                                            animate={{ scaleX: idx < currentIdx ? 1 : 0 }}
                                                            transition={{ duration: 1, delay: 0.5 }}
                                                            className="h-full bg-emerald-500 origin-right"
                                                        />
                                                    </div>
                                                )}

                                                {/* Indicator Node */}
                                                <div className={`relative z-20 w-10 h-10 rounded-full border-[5px] bg-white flex items-center justify-center transition-all duration-700 mb-5 ${isCurrent ? 'border-brand-blue-500 scale-[1.3] shadow-[0_0_30px_rgba(41,171,226,0.3)]' :
                                                    isDone ? 'border-emerald-500 bg-emerald-500' : 'border-brand-navy-100'
                                                    }`}>
                                                    {isDone && !isCurrent && <CheckCircle2 className="w-5 h-5 text-white animate-in zoom-in duration-500" />}
                                                    {isCurrent && <div className="w-2 h-2 rounded-full bg-brand-blue-500 animate-pulse" />}
                                                </div>

                                                <div className="text-center group-hover:translate-y-[-2px] transition-transform duration-500">
                                                    <h5 className={`text-[13px] font-black tracking-tight mb-2 ${isCurrent ? 'text-brand-navy-950' : 'text-brand-navy-400'}`}>
                                                        {STATUS_LABELS[step as RequestStatus]}
                                                    </h5>
                                                    <div className="hidden lg:block h-10 overflow-hidden">
                                                        <p className="text-[9px] text-brand-navy-300 font-bold uppercase tracking-widest leading-relaxed max-w-[100px] mx-auto">
                                                            {STATUS_DESCRIPTIONS[step as RequestStatus]}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* 3. The Case File Card */}
                            <div className="relative">
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 px-6 py-2 bg-brand-navy-950 text-white rounded-full text-[9px] font-black uppercase tracking-[0.4em] z-20 shadow-xl">
                                    سجلات المعاملات الرسمية
                                </div>
                                <div className="bg-white rounded-[56px] border border-brand-navy-100 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.08)] overflow-hidden">
                                    <div className="grid grid-cols-1 lg:grid-cols-12">
                                        {/* Result Summary (Left Side) */}
                                        <div className="lg:col-span-8 p-10 md:p-14 space-y-12">
                                            <div className="space-y-6">
                                                <div className="flex items-center gap-3 text-brand-blue-600 bg-brand-blue-50/50 w-fit px-4 py-1.5 rounded-full border border-brand-blue-100">
                                                    <Building2 className="w-4 h-4" />
                                                    <span className="text-[10px] font-black uppercase tracking-widest">{request.authority?.name || "الجهة المختصة"}</span>
                                                </div>
                                                <h3 className="text-4xl md:text-5xl font-black text-brand-navy-900 tracking-tight leading-tight">{request.title}</h3>
                                                <div className="flex flex-wrap items-center gap-8 py-2">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-brand-navy-50 flex items-center justify-center text-brand-navy-400">
                                                            <User className="w-5 h-5" />
                                                        </div>
                                                        <div>
                                                            <span className="text-[9px] text-brand-navy-400 font-black uppercase block">المتقدم بالطلب</span>
                                                            <span className="text-brand-navy-900 font-bold">{request.applicant_name}</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-brand-navy-50 flex items-center justify-center text-brand-navy-400">
                                                            <Calendar className="w-5 h-5" />
                                                        </div>
                                                        <div>
                                                            <span className="text-[9px] text-brand-navy-400 font-black uppercase block">تاريخ التسجيل</span>
                                                            <span className="text-brand-navy-900 font-bold">{formatDateTime(request.created_at)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Request Description (Notes) */}
                                            {request.notes && (
                                                <div className="space-y-4">
                                                    <div className="flex items-center gap-2 text-brand-navy-300">
                                                        <Info className="w-4 h-4" />
                                                        <span className="text-[10px] font-black uppercase tracking-widest">تفاصيل الموضوع</span>
                                                    </div>
                                                    <p className="text-lg text-brand-navy-700 leading-relaxed">
                                                        {request.notes}
                                                    </p>
                                                </div>
                                            )}

                                            {/* Final Response Content */}
                                            {(request.status === 'delivered' || request.status === 'response_received') && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="p-8 md:p-10 rounded-[40px] bg-brand-blue-50/20 border-2 border-brand-blue-100/50 relative overflow-hidden"
                                                >
                                                    <div className="absolute top-0 left-0 p-8 opacity-[0.03] pointer-events-none">
                                                        <FileCheck className="w-48 h-48 -rotate-12" />
                                                    </div>
                                                    <div className="relative z-10 space-y-6">
                                                        <div className="flex items-center gap-3">
                                                            <FileCheck className="w-5 h-5 text-brand-blue-600" />
                                                            <span className="text-xs font-black text-brand-blue-950 uppercase tracking-widest">منطوق الرد الرسمي المعتمد</span>
                                                        </div>
                                                        <div className="text-xl md:text-2xl font-bold text-brand-navy-900 leading-[1.6] whitespace-pre-wrap border-r-4 border-brand-blue-200 pr-6">
                                                            {request.response_text || "يرجى الاطلاع على المرفق الرسمي المرفق أدناه للحصول على تفاصيل الرد الكاملة."}
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </div>

                                        {/* Action Hub (Right Side) */}
                                        <div className="lg:col-span-4 bg-slate-50 border-r lg:border-r border-t lg:border-t-0 border-brand-navy-100 p-10 flex flex-col gap-6">
                                            <div className="flex flex-col gap-2 mb-4">
                                                <span className="text-[10px] font-black text-brand-navy-300 uppercase tracking-widest">وثائق الملف المرجعي</span>
                                                <div className="h-1 w-12 bg-brand-navy-100 rounded-full" />
                                            </div>

                                            {/* Download Case Response */}
                                            {(request.status === 'delivered' || request.status === 'response_received') && request.response_pdf_url && (
                                                <a
                                                    href={request.response_pdf_url}
                                                    target="_blank"
                                                    className="group/dl flex flex-col gap-4 p-6 rounded-[32px] bg-brand-blue-600 hover:bg-brand-blue-700 text-white shadow-2xl shadow-brand-blue-200 transition-all active:scale-[0.98]"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                                                            <UploadCloud className="w-6 h-6" />
                                                        </div>
                                                        <ExternalLink className="w-4 h-4 opacity-40 group-hover/dl:opacity-100 transition-opacity" />
                                                    </div>
                                                    <div>
                                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70 block mb-1">Official Response</span>
                                                        <span className="text-lg font-black block leading-none tracking-tight">تحميل الرد المعتمد</span>
                                                    </div>
                                                </a>
                                            )}

                                            {/* Download Original Submission */}
                                            <a
                                                href={request.pdf_url || "#"}
                                                target="_blank"
                                                className="group/dl flex flex-col gap-4 p-6 rounded-[32px] bg-white border border-brand-navy-200 hover:border-brand-navy-500 text-brand-navy-900 shadow-sm transition-all active:scale-[0.98]"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="w-12 h-12 bg-brand-navy-50 rounded-2xl flex items-center justify-center text-brand-navy-300 group-hover/dl:bg-brand-navy-500 group-hover/dl:text-white transition-all">
                                                        <FileText className="w-6 h-6" />
                                                    </div>
                                                    <ExternalLink className="w-4 h-4 opacity-20 group-hover/dl:opacity-100 transition-opacity" />
                                                </div>
                                                <div>
                                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-navy-300 block mb-1">Source Document</span>
                                                    <span className="text-lg font-black block leading-none tracking-tight">مستند الطلب الأصلي</span>
                                                </div>
                                            </a>

                                            <div className="mt-auto p-5 rounded-2xl bg-brand-navy-50 border border-brand-navy-100">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <div className="w-6 h-6 bg-white rounded-lg flex items-center justify-center text-brand-navy-300 border border-brand-navy-100">
                                                        <Info className="w-3.5 h-3.5" />
                                                    </div>
                                                    <span className="text-[9px] font-black text-brand-navy-400 uppercase tracking-widest">الرقم المرجعي الموحد</span>
                                                </div>
                                                <span className="text-sm font-black text-brand-navy-950 tracking-tighter" dir="ltr">{request.request_number}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Empty State / Guidance / No Results */}
                <AnimatePresence>
                    {(!searched || (searched && !loading && !request)) && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="mt-12 flex flex-col items-center gap-6"
                        >
                            {searched && !request && (
                                <div className="px-6 py-3 rounded-full bg-red-50 border border-red-100 text-red-600 text-[10px] font-black uppercase tracking-[0.2em] mb-4">
                                    عذراً، لم يتم العثور على نتائج
                                </div>
                            )}
                            <div className="flex items-center gap-4 p-6 rounded-[32px] bg-white border border-brand-navy-100 shadow-sm max-w-xl text-right">
                                <div className="w-12 h-12 shrink-0 bg-brand-navy-50 rounded-2xl flex items-center justify-center text-brand-navy-400">
                                    <ShieldCheck className="w-6 h-6" />
                                </div>
                                <p className="text-sm font-bold text-brand-navy-500 leading-relaxed">
                                    تحتاج إلى الرقم المرجعي للطلب المسلم لك، بالإضافة إلى رقم الهاتف أو البطاقة الوطنية للتحقق من هويتك كصاحب المعاملة الأصلي.
                                </p>
                            </div>
                            <div className="flex items-center gap-6 text-[10px] font-black text-brand-navy-300 uppercase tracking-[0.3em]">
                                <span>Secured by Elshaamii Office</span>
                                <div className="w-1.5 h-1.5 rounded-full bg-brand-navy-100" />
                                <span>SSL Encrypted</span>
                                <div className="w-1.5 h-1.5 rounded-full bg-brand-navy-100" />
                                <span>Official Records</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>

            {/* Ultra-Minimalist Footer */}
            <footer className="w-full mt-auto py-12 px-6 border-t border-brand-navy-100 bg-white">
                <div className="max-w-7xl mx-auto flex flex-col items-center gap-8 text-center">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 relative overflow-hidden rounded-2xl shadow-md border border-brand-navy-100 bg-white p-1">
                            <img src="/FON.jpg" alt="Shaamy Logo" className="w-full h-full object-contain" />
                        </div>
                        <p className="text-[10px] font-black text-brand-navy-500 uppercase tracking-[0.4em]">مكتب النائب محمود الشامي</p>
                    </div>

                    <CompanyBranding />

                    <div className="w-full pt-8 border-t border-brand-navy-50">
                        <p className="text-[9px] font-black text-brand-navy-300 uppercase tracking-[0.3em]">
                            &copy; {new Date().getFullYear()} مكتب النائب المهندس محمود الشامي &mdash; لخدمة مواطني المحلة الكبرى
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
