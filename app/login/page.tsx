"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
    LogIn,
    Eye,
    EyeOff,
    ShieldCheck,
    Mail,
    Lock,
    ArrowRight
} from "lucide-react";
import toast from "react-hot-toast";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            const { error } = await supabase.auth.signInWithPassword({ email, password });

            if (error) {
                toast.error("عذراً، بيانات الدخول غير صحيحة. يرجى التأكد من البريد وكلمة المرور.");
                return;
            }

            toast.success("تم تسجيل الدخول بنجاح! جاري تحويلك...");
            router.push("/dashboard");
            router.refresh();
        } catch (e) {
            toast.error("حدث خطأ تقني. يرجى المحاولة لاحقاً.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-slate-50">

            {/* Centered Focus Card */}
            <div className="w-full max-w-[440px] slide-up relative z-10">

                {/* Branding */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-24 h-24 rounded-[32px] bg-white border border-brand-navy-100 shadow-2xl mb-8 relative group overflow-hidden p-2">
                        <div className="absolute inset-0 bg-brand-navy-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <img src="/FON.jpg" alt="Logo" className="w-16 h-16 object-contain relative z-10" />
                    </div>
                    <h1 className="text-4xl font-black text-brand-navy-950 mb-3 tracking-tighter">بوابة النفاذ الآمن</h1>
                    <p className="text-brand-navy-400 text-sm font-bold uppercase tracking-[0.2em] px-8 leading-relaxed">
                        المنصة المركزية لإدارة طلبات ومعاملات المواطنين <br /> مكتب النائب محمود الشامي
                    </p>
                </div>

                {/* Login Form */}
                <div className="glass-card !rounded-[32px] p-1 shadow-brand-navy-900/5">
                    <div className="bg-white/40 backdrop-blur-3xl rounded-[30px] p-8 md:p-10 border border-brand-navy-100">
                        <form onSubmit={handleLogin} className="space-y-6">
                            <div className="space-y-2.5">
                                <label className="text-xs font-black text-brand-navy-500 uppercase tracking-widest ps-1">البريد الإلكتروني للإدارة</label>
                                <div className="relative group">
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="name@example.com"
                                        className="input-base ps-14"
                                        dir="ltr"
                                        autoComplete="email"
                                    />
                                    <div className="absolute inset-y-0 start-5 flex items-center pointer-events-none border-e border-brand-navy-100 pe-4">
                                        <Mail className="w-5 h-5 text-brand-navy-400 group-focus-within:text-brand-navy-800 transition-colors" />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2.5">
                                <div className="flex items-center justify-between px-1">
                                    <label className="text-xs font-black text-brand-navy-500 uppercase tracking-widest">كلمة المرور</label>
                                    <button type="button" className="text-[10px] font-black text-brand-blue-500/60 hover:text-brand-blue-500 uppercase tracking-widest transition-colors">
                                        نسيت كلمة السر؟
                                    </button>
                                </div>
                                <div className="relative group">
                                    <input
                                        type={showPass ? "text" : "password"}
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="input-base ps-14 pe-14"
                                        dir="ltr"
                                        autoComplete="current-password"
                                    />
                                    <div className="absolute inset-y-0 start-5 flex items-center pointer-events-none border-e border-brand-navy-100 pe-4">
                                        <Lock className="w-5 h-5 text-brand-navy-400 group-focus-within:text-brand-navy-800 transition-colors" />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setShowPass(!showPass)}
                                        className="absolute inset-y-0 end-5 flex items-center text-brand-navy-400 hover:text-brand-navy-950 transition-colors focus:outline-none"
                                    >
                                        {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary w-full py-4 !rounded-2xl text-lg font-black tracking-wide"
                            >
                                {loading ? (
                                    <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <div className="flex items-center gap-3">
                                        <LogIn className="w-5 h-5" />
                                        دخول المنصة
                                    </div>
                                )}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Back Link */}
                <div className="mt-12 text-center">
                    <Link
                        href="/"
                        className="group inline-flex items-center gap-3 text-brand-navy-500 hover:text-brand-navy-900 transition-all text-xs font-black uppercase tracking-widest"
                    >
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        العودة لصفحة الاستدلال العامة
                    </Link>
                </div>

                {/* Legal Disclaimer */}
                <div className="mt-20 text-center opacity-40 hover:opacity-60 transition-opacity">
                    <p className="text-[10px] font-black text-brand-navy-400 uppercase tracking-[0.3em] leading-relaxed">
                        Secure Access Protocol &mdash; Unauthorized access prohibited <br />
                        Citizen Service Portal Office of Mahmoud El-Shamy
                    </p>
                </div>
            </div>
        </div>
    );
}
