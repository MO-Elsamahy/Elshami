"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { 
    Edit3, 
    X, 
    Check, 
    Type, 
    Building2, 
    MapPin, 
    FileText,
    Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import AuthoritySelect from "./AuthoritySelect";
import type { Authority } from "@/lib/types";
import GovernorateSelect from "./GovernorateSelect";

interface RequestMetadataEditorProps {
    request: {
        id: string;
        title: string;
        authority_id: string | null;
        governorate: string | null;
        notes: string | null;
    };
    authorities: Authority[];
}

// Governorates list moved to GovernorateSelect component

export default function RequestMetadataEditor({ request, authorities }: RequestMetadataEditorProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [title, setTitle] = useState(request.title);
    const [authorityId, setAuthorityId] = useState(request.authority_id || "");
    const [governorate, setGovernorate] = useState(request.governorate || "");
    const [notes, setNotes] = useState(request.notes || "");
    
    const router = useRouter();
    const supabase = createClient();

    async function handleSave() {
        setLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("يجب تسجيل الدخول");

            const { error } = await supabase
                .from("requests")
                .update({
                    title,
                    authority_id: authorityId || null,
                    governorate: governorate || null,
                    notes: notes || null,
                    last_modified_by: user.id,
                    updated_at: new Date().toISOString()
                })
                .eq("id", request.id);

            if (error) throw error;

            toast.success("تم تحديث بيانات المعاملة بنجاح");
            setIsEditing(false);
            router.refresh();
        } catch (error: any) {
            toast.error(error.message || "فشل التحديث");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="relative">
            {!isEditing ? (
                <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-navy-50 border border-brand-navy-200 text-brand-navy-500 hover:text-brand-navy-950 hover:bg-brand-navy-100 hover:border-brand-navy-300 transition-all text-[10px] font-black uppercase tracking-widest"
                >
                    <Edit3 className="w-3.5 h-3.5" />
                    تعديل البيانات الأساسية
                </button>
            ) : (
                <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-brand-navy-950/20 backdrop-blur-md animate-in fade-in duration-300">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="bg-white w-full max-w-2xl rounded-[32px] shadow-2xl border border-brand-navy-100 overflow-hidden"
                    >
                        <div className="bg-brand-navy-50 p-8 border-b border-brand-navy-100 flex items-center justify-between">
                            <div className="space-y-1 text-right">
                                <h3 className="text-2xl font-black text-brand-navy-950">تعديل بيانات المعاملة</h3>
                                <p className="text-brand-navy-500 text-sm font-bold">يمكنك تعديل العنوان، الجهة، والمحافظة.</p>
                            </div>
                            <button 
                                onClick={() => setIsEditing(false)}
                                className="w-10 h-10 rounded-full bg-white border border-brand-navy-200 flex items-center justify-center text-brand-navy-400 hover:text-brand-navy-950 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-8 space-y-6 text-right">
                            {/* Title */}
                            <div className="space-y-2">
                                <label className="text-xs font-black text-brand-navy-500 uppercase tracking-widest ps-1 flex items-center gap-2 justify-end">
                                    موضوع المعاملة
                                    <Type className="w-3.5 h-3.5" />
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="input-base font-bold text-right"
                                    placeholder="اكتب عنوان المعاملة هنا..."
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Governorate */}
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-brand-navy-500 uppercase tracking-widest ps-1 flex items-center gap-2 justify-end">
                                        المحافظة
                                        <MapPin className="w-3.5 h-3.5" />
                                    </label>
                                    <GovernorateSelect
                                        value={governorate}
                                        onChange={(val) => {
                                            setGovernorate(val);
                                            setAuthorityId(""); // Reset authority on gov change
                                        }}
                                    />
                                </div>

                                {/* Authority */}
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-brand-navy-500 uppercase tracking-widest ps-1 flex items-center gap-2 justify-end">
                                        الجهة المختصة
                                        <Building2 className="w-3.5 h-3.5" />
                                    </label>
                                    <AuthoritySelect
                                        authorities={authorities}
                                        value={authorityId}
                                        onChange={setAuthorityId}
                                        selectedGovernorate={governorate}
                                    />
                                </div>
                            </div>

                            {/* Notes */}
                            <div className="space-y-2">
                                <label className="text-xs font-black text-brand-navy-500 uppercase tracking-widest ps-1 flex items-center gap-2 justify-end">
                                    ملاحظات فنية
                                    <FileText className="w-3.5 h-3.5" />
                                </label>
                                <textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    className="input-base !min-h-[100px] py-4 font-medium text-right"
                                    placeholder="أضف أي ملاحظات أو تفاصيل إضافية..."
                                />
                            </div>
                        </div>

                        <div className="p-8 bg-brand-navy-50/50 border-t border-brand-navy-100 flex items-center gap-4">
                            <button
                                onClick={handleSave}
                                disabled={loading}
                                className="btn-primary !py-4 !rounded-2xl flex-1 flex items-center justify-center gap-3"
                            >
                                {loading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        <Check className="w-5 h-5" />
                                        <span className="font-black">حفظ التعديلات</span>
                                    </>
                                )}
                            </button>
                            <button
                                onClick={() => setIsEditing(false)}
                                disabled={loading}
                                className="px-8 py-4 rounded-2xl bg-white border border-brand-navy-200 text-brand-navy-600 font-bold hover:bg-brand-navy-100 hover:text-brand-navy-950 transition-all"
                            >
                                إلغاء
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
