"use client";

import { Request, RequestStatus, STATUS_LABELS } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";
import Link from "next/link";
import {
    Plus,
    FileText,
    ArrowRight,
    TrendingUp,
    Clock,
    CheckCircle2,
    ShieldAlert,
    ChevronRight,
    History
} from "lucide-react";

interface DashboardContentProps {
    stats: {
        total: number;
        new: number;
        processing: number;
        completed: number;
    };
    recentRequests: Request[];
    isAdmin: boolean;
}

export default function DashboardContent({ stats, recentRequests, isAdmin }: DashboardContentProps) {
    return (
        <div className="space-y-12 slide-up pb-12">

            {/* Command Center Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-latte-200 pb-12" data-tour="command-center-header">
                <div className="space-y-3">
                    <span className="text-latte-400 font-black text-[10px] uppercase tracking-[0.3em]">Command Center</span>
                    <h1 className="text-5xl font-black text-latte-950 tracking-tighter leading-tight">مركز المتابعة والتحليل</h1>
                    <p className="text-latte-600 text-lg font-medium">نظرة عامة على مؤشرات الأداء وحالة المعاملات الجارية في النظام.</p>
                </div>
                <div className="flex items-center gap-4">
                    <Link href="/dashboard/requests/new" className="btn-primary !rounded-2xl !px-10 !py-5 shadow-2xl hover:translate-y-[-2px] transition-transform">
                        <Plus className="w-5 h-5" />
                        إضافة إدخال جديد
                    </Link>
                </div>
            </div>

            {/* Premium Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-tour="stats-grid">
                <StatCard
                    label="إجمالي المعاملات"
                    value={stats.total}
                    icon={<FileText className="w-6 h-6" />}
                    color="bg-latte-100 text-latte-700"
                />
                <StatCard
                    label="طلبات جديدة"
                    value={stats.new}
                    icon={<TrendingUp className="w-6 h-6" />}
                    color="bg-blue-50 text-blue-600"
                />
                <StatCard
                    label="قيد المعالجة"
                    value={stats.processing}
                    icon={<Clock className="w-6 h-6" />}
                    color="bg-amber-50 text-amber-600"
                />
                <StatCard
                    label="معاملات مكتملة"
                    value={stats.completed}
                    icon={<CheckCircle2 className="w-6 h-6" />}
                    color="bg-emerald-50 text-emerald-600"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                {/* Main Content: Recent Activity */}
                <div className="lg:col-span-2 space-y-8" data-tour="recent-activity">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <History className="w-6 h-6 text-latte-400" />
                            <h2 className="text-2xl font-black text-latte-900 tracking-tight">آخر التحركات والطلبات</h2>
                        </div>
                        <Link href="/dashboard/requests" className="text-[10px] font-black uppercase tracking-widest text-latte-400 hover:text-latte-950 transition-colors flex items-center gap-2">
                            جميع الطلبات
                            <ChevronRight className="w-3 h-3" />
                        </Link>
                    </div>

                    <div className="glass-card !rounded-[32px] overflow-hidden border-latte-100 divide-y divide-latte-50">
                        {recentRequests.length === 0 ? (
                            <div className="p-20 text-center space-y-4">
                                <div className="w-16 h-16 rounded-full bg-latte-50 border border-latte-100 flex items-center justify-center text-latte-200 mx-auto">
                                    <ShieldAlert className="w-8 h-8" />
                                </div>
                                <p className="text-latte-400 font-bold">لا توجد سجلات حديثة متاحة حالياً.</p>
                            </div>
                        ) : (
                            recentRequests.map((req) => (
                                <Link
                                    key={req.id}
                                    href={`/dashboard/requests/${req.id}`}
                                    className="block p-7 hover:bg-latte-50 transition-all group"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex gap-5">
                                            <div className="w-12 h-12 rounded-[18px] bg-latte-100 border border-latte-200 flex items-center justify-center text-latte-400 font-black tracking-tighter text-xs group-hover:scale-110 transition-transform">
                                                {req.request_number.slice(-3)}
                                            </div>
                                            <div className="space-y-1">
                                                <h3 className="text-latte-950 font-black group-hover:text-latte-700 transition-colors">{req.title}</h3>
                                                <div className="flex items-center gap-3 text-[10px] font-bold text-latte-400 uppercase tracking-widest">
                                                    <span>{req.authority?.name || "جهة عامة"}</span>
                                                    <span>•</span>
                                                    <span>{formatDateTime(req.created_at)}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${req.status === 'delivered' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                                req.status === 'sent_to_authority' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                    'bg-latte-50 text-latte-400 border-latte-200'
                                                }`}>
                                                {STATUS_LABELS[req.status as RequestStatus]}
                                            </span>
                                            <ArrowRight className="w-4 h-4 text-latte-200 group-hover:text-latte-900 group-hover:translate-x-[-4px] transition-all" />
                                        </div>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>

                {/* Sidebar Cards */}
                <div className="space-y-8">
                    <div className="glass-card !rounded-[32px] p-8 bg-latte-900 text-white border-transparent relative overflow-hidden group" data-tour="tour-trigger">
                        <div className="absolute top-[-20px] left-[-20px] w-40 h-40 bg-white opacity-[0.03] rounded-full blur-3xl group-hover:opacity-[0.05] transition-opacity" />
                        <div className="relative z-10 space-y-6">
                            <div className="space-y-2">
                                <span className="text-[10px] font-black text-latte-400 uppercase tracking-widest">مساعدة سريعة</span>
                                <h3 className="text-xl font-black">تحتاج مساعدة؟</h3>
                                <p className="text-latte-300 text-sm leading-relaxed font-medium">يمكنك دائماً مراجعة دليل الاستخدام أو التفاعل مع الجولة الإرشادية لمعرفة كيفية استخدام النظام.</p>
                            </div>
                            <button
                                onClick={() => window.dispatchEvent(new CustomEvent('start-tour'))}
                                className="w-full py-4 rounded-2xl bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-latte-100 transition-colors shadow-xl"
                            >
                                راجع الإرشادات
                            </button>
                        </div>
                    </div>

                    <div className="glass-card !rounded-[32px] p-8 space-y-6 border-latte-200">
                        <div className="flex items-center gap-3">
                            <ShieldAlert className="w-5 h-5 text-amber-500" />
                            <h4 className="text-sm font-black text-latte-900 uppercase tracking-wider">تنبيهات الأمان</h4>
                        </div>
                        <ul className="space-y-5">
                            <SecurityItem text="تأكد من إغلاق الجلسة عند الابتعاد." />
                            <SecurityItem text="لا تشارك كلمة مرورك مع أي طرف آخر." />
                            <SecurityItem text="جميع العمليات تتم أرشفتها لأغراض التدقيق." />
                        </ul>
                    </div>
                </div>

            </div>

        </div>
    );
}

function StatCard({ label, value, icon, color, trend }: any) {
    return (
        <div className="glass-card !rounded-[28px] p-7 border-latte-100/60 hover:border-latte-200 transition-all group">
            <div className="flex items-start justify-between mb-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform ${color}`}>
                    {icon}
                </div>
                <div className="text-right">
                    <p className="text-[10px] font-black text-latte-400 uppercase tracking-widest mb-1">{label}</p>
                    <p className="text-3xl font-black text-latte-950 tracking-tighter">{value}</p>
                </div>
            </div>
            {trend && (
                <div className="pt-4 border-t border-latte-50">
                    <p className="text-[10px] font-bold text-latte-400">{trend}</p>
                </div>
            )}
        </div>
    );
}

function SecurityItem({ text }: { text: string }) {
    return (
        <li className="flex items-start gap-4">
            <div className="w-1.5 h-1.5 rounded-full bg-latte-200 mt-1.5 shrink-0" />
            <p className="text-xs font-semibold text-latte-500 leading-relaxed">{text}</p>
        </li>
    );
}
