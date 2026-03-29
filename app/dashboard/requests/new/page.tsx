"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
    UploadCloud,
    CheckCircle2,
    ChevronRight,
    PenTool,
    User,
    FileText,
    Building2,
    Info,
    Layers,
    Phone,
    Hash,
    Plus,
    ArrowRight
} from "lucide-react";
import type { Authority } from "@/lib/types";
import Link from "next/link";
import { searchApplicantByNationalId, searchApplicantsByName } from "@/lib/actions";
import { MapPin } from "lucide-react";
import AuthoritySelect from "@/components/AuthoritySelect";
import GovernorateSelect from "@/components/GovernorateSelect";

const EGYPT_GOVERNORATES = [
    "القاهرة", "الجيزة", "الإسكندرية", "الدقهلية", "البحر الأحمر", "البحيرة", "الفيوم", "الغربية", "الإسكندرية", "الإسماعيلية", "الجيزة", "المنوفية", "المنيا", "القاهرة", "القليوبية", "الأقصر", "الوادي الجديد", "السويس", "الشرقية", "أسوان", "أسيوط", "بني سويف", "بورسعيد", "دمياط", "جنوب سيناء", "كفر الشيخ", "مطروح", "قنا", "شمال سيناء", "سوهاج"
].filter((v, i, a) => a.indexOf(v) === i).sort(); // Unique and sorted

export default function NewRequestPage() {
    const [authorities, setAuthorities] = useState<Authority[]>([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    // Form State
    const [title, setTitle] = useState("");
    const [authorityId, setAuthorityId] = useState("");
    const [applicantName, setApplicantName] = useState("");
    const [nationalId, setNationalId] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [governorate, setGovernorate] = useState("");
    const [notes, setNotes] = useState("");
    const [pdfFile, setPdfFile] = useState<File | null>(null);
    const [isSearchingApplicant, setIsSearchingApplicant] = useState(false);
    const [isSearchingName, setIsSearchingName] = useState(false);
    const [foundMatch, setFoundMatch] = useState(false);
    const [nameSuggestions, setNameSuggestions] = useState<any[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    useEffect(() => {
        async function fetchAuthorities() {
            const { data } = await supabase
                .from("authorities")
                .select("*")
                .order("category")
                .order("name");
            if (data) setAuthorities(data as Authority[]);
        }
        fetchAuthorities();
    }, [supabase]);

    // Auto-fill logic
    useEffect(() => {
        if (nationalId.length === 14) {
            const fetchApplicantData = async () => {
                setIsSearchingApplicant(true);
                setFoundMatch(false);
                try {
                    const { data, error } = await searchApplicantByNationalId(nationalId);
                    if (data) {
                        setApplicantName(data.applicant_name);
                        setPhone(data.phone);
                        if (data.email) setEmail(data.email);
                        setFoundMatch(true);
                        toast.success("تم العثور على بيانات سابقة للمواطن وتم سحبها تلقائياً.");
                    }
                } catch (err) {
                    console.error("Error searching applicant:", err);
                } finally {
                    setIsSearchingApplicant(false);
                }
            };
            fetchApplicantData();
        } else {
            setFoundMatch(false);
        }
    }, [nationalId]);

    // Name Autocomplete logic
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (applicantName.length >= 3 && !foundMatch) {
                setIsSearchingName(true);
                try {
                    const { data } = await searchApplicantsByName(applicantName);
                    if (data && data.length > 0) {
                        setNameSuggestions(data);
                        setShowSuggestions(true);
                    } else {
                        setNameSuggestions([]);
                        setShowSuggestions(false);
                    }
                } catch (err) {
                    console.error("Error searching names:", err);
                } finally {
                    setIsSearchingName(false);
                }
            } else {
                setShowSuggestions(false);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [applicantName, foundMatch]);

    const handleSelectSuggestion = (suggestion: any) => {
        setApplicantName(suggestion.applicant_name);
        setNationalId(suggestion.national_id);
        setPhone(suggestion.phone);
        if (suggestion.email) setEmail(suggestion.email);
        setFoundMatch(true);
        setShowSuggestions(false);
        toast.success("تم استيراد بيانات المواطن بنجاح.");
    };

    const groupedAuthorities = authorities.reduce((acc, auth) => {
        if (!acc[auth.category]) acc[auth.category] = [];
        acc[auth.category].push(auth);
        return acc;
    }, {} as Record<string, Authority[]>);

    const [submittedData, setSubmittedData] = useState<{ id: string, number: string } | null>(null);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("جلسة العمل انتهت، يرجى إعادة الدخول.");

            let pdf_url = null;

            if (pdfFile) {
                setUploading(true);
                const fileExt = pdfFile.name.split('.').pop();
                const fileName = `${Math.random()}.${fileExt}`;
                const filePath = `${user.id}/${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from("request-pdfs")
                    .upload(filePath, pdfFile);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from("request-pdfs")
                    .getPublicUrl(filePath);

                pdf_url = publicUrl;
                setUploading(false);
            }

            const { data: requestData, error: insertError } = await supabase
                .from("requests")
                .insert([{
                    title,
                    authority_id: authorityId || null,
                    applicant_name: applicantName,
                    national_id: nationalId,
                    phone,
                    email: email || null,
                    governorate: governorate || null,
                    notes: notes || null,
                    pdf_url,
                    created_by: user.id,
                    status: "new"
                }])
                .select()
                .single();

            if (insertError) throw insertError;

            if (requestData) {
                await supabase.from("status_history").insert([{
                    request_id: requestData.id,
                    status: "new",
                    changed_by: user.id,
                    note: "تم افتتاح ملف المعاملة بنجاح وتكويد الطلب في النظام."
                }]);

                setSubmittedData({ id: requestData.id, number: requestData.request_number });
                toast.success("تم تسجيل الطلب وتوليد الرقم المرجعي بنجاح.");
            }

        } catch (error: any) {
            toast.error(error.message || "عذراً، تعذر إكمال الطلب حالياً.");
        } finally {
            setLoading(false);
        }
    }

    if (submittedData) {
        return (
            <div className="max-w-2xl mx-auto py-20 slide-up text-center space-y-10">
                <div className="flex flex-col items-center gap-6">
                    <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 animate-bounce">
                        <CheckCircle2 className="w-12 h-12" />
                    </div>
                    <div className="space-y-4">
                        <h1 className="text-4xl font-black text-latte-950">تم تسجيل الطلب بنجاح!</h1>
                        <p className="text-latte-600 font-medium text-lg px-4">
                            تم إصدار الرقم المرجعي الرسمي للمعاملة. يرجى تزويد المواطن بهذا الرقم ليتمكن من متابعة حالة الطلب لاحقاً.
                        </p>
                    </div>
                </div>

                <div className="glass-card !rounded-[32px] p-10 bg-latte-50 border-latte-200 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4">
                        <span className="text-[10px] font-black text-latte-300 uppercase tracking-[0.3em]">Official Receipt</span>
                    </div>
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <span className="text-[10px] font-black text-latte-400 uppercase tracking-widest">كود المتابعة الموحد</span>
                            <div className="text-5xl font-black text-latte-900 tracking-tighter" dir="ltr">
                                {submittedData.number}
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center pt-4">
                            <button
                                onClick={() => {
                                    navigator.clipboard.writeText(submittedData.number);
                                    toast.success("تم نسخ الكود للمحافظة");
                                }}
                                className="btn-primary !rounded-2xl !py-4 !px-8 w-full sm:w-auto"
                            >
                                <FileText className="w-5 h-5" />
                                نسخ كود المتابعة
                            </button>
                            <Link href="/dashboard" className="text-latte-600 font-black text-xs uppercase tracking-widest hover:text-latte-950 transition-colors">
                                العودة للوحة التحكم
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="flex items-start gap-4 p-6 rounded-2xl bg-blue-50 border border-blue-100 text-right">
                    <Info className="w-6 h-6 text-blue-500 shrink-0 mt-1" />
                    <div className="space-y-2">
                        <p className="text-sm font-black text-blue-900">تعليمات هامة للموظف المختص:</p>
                        <ul className="text-xs font-semibold text-blue-700 space-y-2 list-disc ps-4">
                            <li>تأكد من كتابة الرقم في سجلاتك الورقية إن وجدت.</li>
                            <li>أخبر المواطن أن المتابعة ستكون متاحة من خلال الصفحة الرئيسية للنظام.</li>
                            <li>يمكنك مراجعة تفاصيل هذا الطلب في أي وقت من لوحة التحكم.</li>
                        </ul>
                    </div>
                </div>

                <div className="pt-8">
                    <button
                        onClick={() => window.location.reload()}
                        className="text-latte-400 hover:text-latte-900 text-sm font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-2 mx-auto"
                    >
                        <Plus className="w-4 h-4" />
                        إصدار طلب جديد آخر
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-12 slide-up pb-24">

            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-latte-500 font-bold text-xs uppercase tracking-widest">
                        <Link href="/dashboard" className="hover:text-latte-900 transition-colors">لوحة التحكم</Link>
                        <ChevronRight className="w-3 h-3" />
                        <span className="text-latte-900">تكويد طلب جديد</span>
                    </div>
                    <h1 className="text-4xl font-black text-latte-950 tracking-tight">إصدار طلب مواطن جديد</h1>
                    <p className="text-latte-500 font-medium">يرجى ملء البيانات التالية بدقة لضمان معالجة الطلب بشكل صحيح.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">

                {/* Section 1: Core Details */}
                <section className="glass-card !rounded-[32px] overflow-hidden">
                    <div className="bg-latte-100 px-8 py-5 border-b border-latte-200 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-latte-200 flex items-center justify-center text-latte-700">
                            <Layers className="w-5 h-5" />
                        </div>
                        <h2 className="text-lg font-black text-latte-900">بيانات الطلب الفنية</h2>
                    </div>

                    <div className="p-8 space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-latte-500 uppercase tracking-widest ps-1">موضوع الطلب / العنوان <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="مثال: تظلم بخصوص مخالفة بناء، طلب تكافل وكرامة..."
                                className="input-base"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-latte-500 uppercase tracking-widest ps-1">المحافظة التابع لها الطلب <span className="text-red-500">*</span></label>
                                <GovernorateSelect
                                    value={governorate}
                                    onChange={(val) => {
                                        setGovernorate(val);
                                        setAuthorityId(""); // Reset authority on gov change
                                    }}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-black text-latte-500 uppercase tracking-widest ps-1">الجهة الحكومية المختصة <span className="text-red-500">*</span></label>
                                <AuthoritySelect 
                                    authorities={authorities}
                                    value={authorityId}
                                    onChange={setAuthorityId}
                                    selectedGovernorate={governorate}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black text-latte-500 uppercase tracking-widest ps-1">شرح موجز للطلب (اختياري)</label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="أضف أي تفاصيل أو خلفيات تسهل فهم الطلب..."
                                className="input-base min-h-[140px] resize-none"
                            />
                        </div>
                    </div>
                </section>

                {/* Section 2: Applicant Data */}
                <section className="glass-card !rounded-[32px] overflow-hidden">
                    <div className="bg-latte-100 px-8 py-5 border-b border-latte-200 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-latte-200 flex items-center justify-center text-latte-700">
                            <User className="w-5 h-5" />
                        </div>
                        <h2 className="text-lg font-black text-latte-900">هوية صاحب الطلب</h2>
                    </div>

                    <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2 relative">
                            <label className="text-xs font-black text-latte-500 uppercase tracking-widest ps-1">الاسم الرباعي <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                required
                                value={applicantName}
                                onChange={(e) => {
                                    setApplicantName(e.target.value);
                                    if (foundMatch) setFoundMatch(false);
                                }}
                                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                placeholder="كما هو موضح في بطاقة الهوية"
                                className="input-base"
                            />
                            {isSearchingName && (
                                <div className="absolute top-10 end-4 flex items-center">
                                    <div className="w-4 h-4 border-2 border-latte-200 border-t-latte-600 rounded-full animate-spin" />
                                </div>
                            )}

                            {/* Suggestions Dropdown */}
                            {showSuggestions && nameSuggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 z-50 mt-2 bg-white rounded-2xl shadow-2xl border border-latte-100 overflow-hidden slide-up">
                                    <div className="bg-latte-50 px-4 py-2 border-b border-latte-100 flex items-center justify-between">
                                        <span className="text-[10px] font-black text-latte-400 uppercase tracking-widest">مقترحات من سجلات سابقة</span>
                                        <Plus className="w-3 h-3 text-latte-400" />
                                    </div>
                                    <div className="max-h-[240px] overflow-y-auto">
                                        {nameSuggestions.map((s, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => handleSelectSuggestion(s)}
                                                className="w-full px-5 py-4 text-right hover:bg-latte-50 transition-colors border-b border-latte-50 last:border-0 flex flex-col gap-1"
                                            >
                                                <span className="font-black text-latte-900 text-sm">{s.applicant_name}</span>
                                                <div className="flex items-center gap-3 text-[10px] font-bold text-latte-400">
                                                    <span className="flex items-center gap-1"><Hash className="w-3 h-3" /> {s.national_id}</span>
                                                    <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {s.phone}</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black text-latte-500 uppercase tracking-widest ps-1">الرقم القومي (14 رقم) <span className="text-red-500">*</span></label>
                            <div className="relative group">
                                <input
                                    type="text"
                                    required
                                    pattern="[0-9]{14}"
                                    value={nationalId}
                                    onChange={(e) => setNationalId(e.target.value)}
                                    placeholder="2900XXXXXXXXXX"
                                    className={`input-base ps-14 transition-all ${foundMatch ? 'border-emerald-500 bg-emerald-50/10' : ''}`}
                                    dir="ltr"
                                />
                                <div className="absolute inset-y-0 start-5 flex items-center pointer-events-none border-e border-latte-100 pe-4">
                                    <Hash className={`w-4 h-4 transition-colors ${foundMatch ? 'text-emerald-500' : 'text-latte-400'}`} />
                                </div>
                                {isSearchingApplicant && (
                                    <div className="absolute inset-y-0 end-4 flex items-center">
                                        <div className="w-5 h-5 border-2 border-latte-200 border-t-latte-800 rounded-full animate-spin" />
                                    </div>
                                )}
                                {foundMatch && (
                                    <div className="absolute inset-y-0 end-4 flex items-center">
                                        <CheckCircle2 className="w-5 h-5 text-emerald-500 animate-in zoom-in" />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black text-latte-500 uppercase tracking-widest ps-1">رقم الهاتف <span className="text-red-500">*</span></label>
                            <div className="relative group">
                                <input
                                    type="text"
                                    required
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="01xxxxxxxxx"
                                    className="input-base ps-14"
                                    dir="ltr"
                                />
                                <div className="absolute inset-y-0 start-5 flex items-center pointer-events-none border-e border-latte-100 pe-4">
                                    <Phone className="w-4 h-4 text-latte-400" />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black text-latte-500 uppercase tracking-widest ps-1">البريد الإلكتروني</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="example@mail.com"
                                className="input-base"
                                dir="ltr"
                            />
                        </div>
                    </div>
                </section>

                {/* Section 3: Document Uploads */}
                <section className="glass-card !rounded-[32px] overflow-hidden border-dashed border-2 border-latte-200 bg-white">
                    <label className="flex flex-col items-center justify-center p-12 cursor-pointer group transition-all">
                        <div className="w-20 h-20 rounded-full bg-latte-100 flex items-center justify-center mb-6 group-hover:scale-110 duration-500 group-hover:bg-latte-200">
                            {pdfFile ? <CheckCircle2 className="w-10 h-10 text-emerald-600" /> : <UploadCloud className="w-10 h-10 text-latte-600" />}
                        </div>

                        <div className="text-center space-y-2">
                            <h3 className="text-xl font-black text-latte-900">إرفاق المستندات الرسمية</h3>
                            <p className="text-latte-500 text-sm font-medium">
                                {pdfFile ? `تم اختيار: ${pdfFile.name}` : "يرجى اختيار ملف PDF للطلب أو المرفقات (حد أقصى 5 ميجا)"}
                            </p>
                        </div>

                        <input
                            type="file"
                            accept=".pdf"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    if (file.size > 5 * 1024 * 1024) return toast.error("حجم الملف كبير جداً.");
                                    setPdfFile(file);
                                }
                            }}
                        />
                    </label>
                </section>

                {/* Submit Actions */}
                <div className="flex flex-col sm:flex-row items-center justify-end gap-6 pt-10">
                    <Link href="/dashboard" className="text-latte-500 hover:text-latte-900 transition-colors text-sm font-black uppercase tracking-widest flex items-center gap-2">
                        <ArrowRight className="w-4 h-4" />
                        إلغاء العملية
                    </Link>
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary !px-12 !py-5 shadow-2xl w-full sm:w-auto"
                    >
                        {loading ? (
                            <div className="flex items-center gap-3">
                                <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                <span>{uploading ? "جاري رفع المستندات..." : "جاري المعالجة..."}</span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 text-lg font-black">
                                تأكيد وإصدار الطلب
                            </div>
                        )}
                    </button>
                </div>

            </form>
        </div>
    );
}
