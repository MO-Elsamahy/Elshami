"use client";

import { createClient } from "@/lib/supabase/client";
import { ShieldAlert } from "lucide-react";

export default function ProfileErrorFallback() {
    const handleSignOut = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        window.location.href = "/login";
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50 text-brand-navy-950 p-10 text-center">
            <div className="space-y-6 slide-up">
                <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto border border-brand-navy-100 shadow-xl">
                    <ShieldAlert className="w-10 h-10 text-brand-navy-700" />
                </div>
                <div className="space-y-2">
                    <h1 className="text-2xl font-black tracking-tight">عذراً، بيانات الحساب غير مكتملة</h1>
                    <p className="text-brand-navy-500 font-medium max-w-md mx-auto">تم التحقق من هويتك، ولكن لم يتم العثور على ملف الموظف المختص في قاعدة البيانات.</p>
                </div>
                <div className="flex flex-col gap-3">
                    <p className="text-xs font-bold text-brand-navy-400 uppercase tracking-widest">يرجى التواصل مع مدير النظام للمساعدة</p>
                    <button
                        onClick={handleSignOut}
                        className="text-brand-blue-500 hover:text-brand-blue-400 font-bold text-sm underline underline-offset-4"
                    >
                        تسجيل الخروج والمحاولة مرة أخرى
                    </button>
                </div>
            </div>
        </div>
    );
}
