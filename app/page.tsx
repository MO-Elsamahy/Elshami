"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
    ChevronLeft,
    Sparkles,
    ShieldCheck,
    ArrowRight,
    MapPin,
    ScrollText,
    HeartHandshake,
    Phone
} from "lucide-react";
import CompanyBranding from "@/components/CompanyBranding";

export default function SplashPage() {
    return (
        <div className="min-h-screen flex flex-col items-center bg-slate-50 text-brand-navy-950 selection:bg-brand-blue-100 selection:text-brand-navy-900 overflow-x-hidden">
            {/* Ambient Background Elements */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-brand-navy-100/30 blur-[140px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[45%] bg-brand-blue-50/40 blur-[120px] rounded-full" />
                <div className="absolute top-[20%] right-[10%] w-[20%] h-[20%] bg-white/50 blur-[80px] rounded-full" />
            </div>

            {/* Premium Navigation Header */}
            <header className="w-full h-24 bg-white/60 backdrop-blur-2xl border-b border-brand-navy-100/40 sticky top-0 z-50 px-6 md:px-16 flex items-center shadow-sm">
                <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-4 group"
                    >
                        <div className="w-12 h-12 bg-brand-navy-500 rounded-2xl flex items-center justify-center border border-brand-navy-500/20 shadow-xl group-hover:scale-105 transition-all duration-500">
                            <img src="/FON.jpg" alt="Logo" className="w-9 h-9 object-contain rounded-full shadow-inner" />
                        </div>
                        <div className="space-y-0.5">
                            <h1 className="text-brand-navy-900 font-extrabold text-xl md:text-2xl tracking-tight leading-none text-right font-arabic">مكتب النائب محمود الشامي</h1>
                            <p className="text-brand-blue-500 text-[10px] md:text-[11px] font-black uppercase tracking-widest italic opacity-90 text-right">المحلة الكبرى - منصة المواطن</p>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Link 
                            href="/login" 
                            className="hidden md:flex items-center gap-3 px-6 py-3 rounded-2xl bg-white/80 border border-brand-navy-100/50 hover:bg-brand-navy-950 hover:text-white transition-all duration-500 group shadow-lg hover:shadow-brand-navy-900/10"
                        >
                            <span className="text-[11px] font-black uppercase tracking-widest">تسجيل الموظفين</span>
                        </Link>
                    </motion.div>
                </div>
            </header>

            <main className="w-full max-w-7xl px-6 pt-12 md:pt-20 pb-32 flex flex-col lg:flex-row items-center justify-center gap-16 relative z-10">
                {/* Visual Section: The Deputy's Portrait */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="relative order-2 lg:order-1 flex-1 max-w-[540px]"
                >
                    {/* Artistic Background Effects */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-brand-navy-200/10 via-transparent to-brand-blue-100/10 rounded-[64px] blur-3xl -z-10" />
                    
                    <div className="relative group">
                        {/* Soft Glow */}
                        <div className="absolute -inset-4 bg-gradient-to-tr from-brand-navy-500/5 via-brand-blue-500/5 to-transparent rounded-[80px] blur-3xl opacity-0 group-hover:opacity-100 transition duration-1000" />
                        
                        <div className="relative bg-white p-3 rounded-[64px] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.12)] border border-white/60 overflow-hidden transform group-hover:translate-y-[-8px] transition-all duration-700 ease-out">
                            <div className="relative aspect-[4/5] overflow-hidden rounded-[52px]">
                                <img 
                                    src="/shami.png" 
                                    alt="النائب المهندس محمود الشامي" 
                                    className="w-full h-full object-cover grayscale-[0.1] hover:grayscale-0 transition-all duration-1000 scale-105 group-hover:scale-100"
                                />
                                {/* Bottom Gradient Overlay to soften the image's own text if needed, or just for depth */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-40" />
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Content Section: Welcome & Call to Action */}
                <div className="flex-1 text-center lg:text-right space-y-16 order-1 lg:order-2">
                    <div className="space-y-10">
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2, duration: 0.8 }}
                            className="text-6xl md:text-8xl font-black text-brand-navy-900 tracking-tight leading-[1.1]"
                        >
                            النائب المهندس <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-l from-brand-navy-700 to-brand-blue-600">محمود الشامي</span>
                        </motion.h1>
                        
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="text-brand-navy-400/80 font-bold text-xl md:text-2xl leading-[1.8] max-w-2xl lg:ms-auto"
                        >
                            نعمل من أجلكم وبكم.. نسعد بخدمتكم وتلقي مقترحاتكم وطلباتكم لضمان وصول صوتكم ومتابعة قضاياكم بكل شفافية وإنجاز.
                        </motion.p>
                    </div>

                    {/* Action Hub */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-8 pt-4"
                    >
                        <Link 
                            href="/inquiry" 
                            className="group/btn relative w-full sm:w-auto overflow-hidden rounded-[28px] bg-brand-navy-950 text-white px-10 py-6 transition-all shadow-2xl hover:shadow-brand-navy-900/40 active:scale-[0.98]"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-brand-blue-600 via-brand-navy-800 to-brand-navy-950 group-hover/btn:scale-110 transition-transform duration-700" />
                            <div className="relative flex items-center justify-center gap-4">
                                <span className="text-lg font-black tracking-tight">الاستعلام عن طلبي</span>
                                <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                            </div>
                        </Link>
                        
                        <div className="flex flex-col items-center lg:items-end gap-1 px-4">
                            <span className="text-[10px] font-black text-brand-navy-300 uppercase tracking-widest">تواصل معنا</span>
                            <div className="flex items-center gap-2 text-brand-navy-600 font-black text-lg">
                                <span>محافظة الغربية - مدينة المحلة الكبرى</span>
                                <MapPin className="w-5 h-5 text-brand-blue-500" />
                            </div>
                        </div>
                    </motion.div>

                    {/* Trust Indicators */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.2 }}
                        className="grid grid-cols-2 lg:grid-cols-3 gap-6 pt-12 border-t border-brand-navy-100/50"
                    >
                        <div className="flex flex-col items-center lg:items-end gap-2">
                            <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-brand-navy-50 flex items-center justify-center text-brand-navy-400">
                                <HeartHandshake className="w-5 h-5" />
                            </div>
                            <span className="text-xs font-black text-brand-navy-900">خدمة المواطنين</span>
                        </div>
                        <div className="flex flex-col items-center lg:items-end gap-2">
                            <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-brand-navy-50 flex items-center justify-center text-brand-navy-400">
                                <ScrollText className="w-5 h-5" />
                            </div>
                            <span className="text-xs font-black text-brand-navy-900">متابعة دقيقة</span>
                        </div>
                        <div className="hidden lg:flex flex-col items-center lg:items-end gap-2">
                            <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-brand-navy-50 flex items-center justify-center text-brand-navy-400">
                                <ShieldCheck className="w-5 h-5" />
                            </div>
                            <span className="text-xs font-black text-brand-navy-900">خصوصية وأمان</span>
                        </div>
                    </motion.div>
                </div>
            </main>

            {/* Premium Branding Footer */}
            <footer className="w-full mt-auto py-16 px-6 border-t border-brand-navy-100 bg-white relative z-10">
                <div className="max-w-7xl mx-auto flex flex-col items-center gap-10 text-center">
                    <div className="flex flex-col items-center gap-6">
                        <div className="w-20 h-20 relative overflow-hidden rounded-[24px] shadow-2xl border border-brand-navy-100 bg-white p-2 group hover:rotate-3 transition-transform duration-500">
                            <img src="/FON.jpg" alt="Shaamy Logo" className="w-full h-full object-contain" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-[12px] font-black text-brand-navy-900 uppercase tracking-[0.4em]">مكتب النائب المهندس محمود الشامي</p>
                            <p className="text-[10px] font-bold text-brand-navy-400 tracking-widest opacity-70">عضو مجلس النواب - دائرة المحلة الكبرى</p>
                        </div>
                    </div>

                    <CompanyBranding />

                    <div className="w-full pt-10 border-t border-brand-navy-50/50">
                        <div className="flex flex-col md:flex-row items-center justify-center gap-4 text-[10px] font-black text-brand-navy-300 uppercase tracking-[0.2em]">
                            <span>جميع الحقوق محفوظة &copy; {new Date().getFullYear()}</span>
                            <div className="hidden md:block w-1.5 h-1.5 rounded-full bg-brand-navy-100" />
                            <span>الموقع الرسمي لخدمة المواطنين بمكتب النائب محمود الشامي</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
