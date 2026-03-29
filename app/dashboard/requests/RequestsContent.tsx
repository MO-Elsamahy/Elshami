"use client";

import { useState, useMemo } from "react";
import { formatDateTime } from "@/lib/utils";
import { STATUS_LABELS } from "@/lib/types";
import Link from "next/link";
import {
    Plus,
    Eye,
    SearchX,
    FileText,
    ChevronRight
} from "lucide-react";
import type { Request, RequestStatus } from "@/lib/types";
import DashboardFilters from "@/components/DashboardFilters";

interface RequestsContentProps {
    initialRequests: Request[];
    isAdmin: boolean;
}

export default function RequestsContent({ initialRequests, isAdmin }: RequestsContentProps) {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [authorityFilter, setAuthorityFilter] = useState("");
    const [governorateFilter, setGovernorateFilter] = useState("");

    // Get unique lists
    const authorities = useMemo(() => {
        const set = new Set(initialRequests.map(r => r.authority?.name).filter(Boolean));
        return Array.from(set) as string[];
    }, [initialRequests]);

    const governorates = useMemo(() => {
        const set = new Set(initialRequests.map(r => r.governorate).filter(Boolean));
        return Array.from(set) as string[];
    }, [initialRequests]);

    // Apply Client-side Filtering
    const filteredRequests = useMemo(() => {
        return initialRequests.filter(req => {
            const matchesSearch =
                req.request_number.toLowerCase().includes(search.toLowerCase()) ||
                req.title.toLowerCase().includes(search.toLowerCase()) ||
                req.applicant_name.toLowerCase().includes(search.toLowerCase());

            const matchesStatus = statusFilter === "" || req.status === statusFilter;
            const matchesAuthority = authorityFilter === "" || req.authority?.name === authorityFilter;
            const matchesGovernorate = governorateFilter === "" || req.governorate === governorateFilter;

            return matchesSearch && matchesStatus && matchesAuthority && matchesGovernorate;
        });
    }, [initialRequests, search, statusFilter, authorityFilter, governorateFilter]);

    return (
        <div className="space-y-10 slide-up">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-latte-200 pb-10">
                <div className="space-y-3">
                    <div className="flex items-center gap-2 text-latte-500 font-bold text-[10px] uppercase tracking-widest">
                        <Link href="/dashboard" className="hover:text-latte-900 transition-colors">لوحة التحكم</Link>
                        <ChevronRight className="w-3 h-3" />
                        <span className="text-latte-900">سجل المعاملات</span>
                    </div>
                    <h1 className="text-4xl font-black text-latte-950 tracking-tight leading-tight">إدارة كافة الطلبات</h1>
                    <p className="text-latte-600 text-lg font-medium">استعرض وابحث في جميع الطلبات المسجلة بفاعلية وسرعة.</p>
                </div>
                <Link href="/dashboard/requests/new" className="btn-primary !rounded-2xl !px-10 !py-5 shadow-2xl hover:translate-y-[-2px] transition-transform">
                    <Plus className="w-5 h-5" />
                    إضافة طلب جديد
                </Link>
            </div>

            {/* Advanced Filters Section */}
            <section className="glass-card !rounded-[32px] p-8 bg-latte-50/50 border-latte-200">
                <DashboardFilters
                    search={search}
                    setSearch={setSearch}
                    statusFilter={statusFilter}
                    setStatusFilter={setStatusFilter}
                    authorityFilter={authorityFilter}
                    setAuthorityFilter={setAuthorityFilter}
                    governorateFilter={governorateFilter}
                    setGovernorateFilter={setGovernorateFilter}
                    authorities={authorities}
                    governorates={governorates}
                />
            </section>

            {/* Table View */}
            <div className="glass-card !rounded-[32px] overflow-hidden border-latte-100">
                <div className="overflow-x-auto">
                    <table className="w-full text-right">
                        <thead>
                            <tr className="bg-latte-50 text-[10px] font-black text-latte-500 uppercase tracking-[0.2em] border-b border-latte-100">
                                <th className="px-8 py-6">رقم الطلب</th>
                                <th className="px-8 py-6">الموضوع / مقدم الطلب</th>
                                <th className="px-8 py-6">الجهة والمسؤول</th>
                                <th className="px-8 py-6">الموقف التنفيذي</th>
                                <th className="px-8 py-6 text-center">الإجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-latte-100/60">
                            {filteredRequests.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-8 py-24 text-center">
                                        <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-500">
                                            <div className="w-16 h-16 rounded-full bg-latte-100 flex items-center justify-center text-latte-300">
                                                <SearchX className="w-8 h-8" />
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-latte-900 font-black text-lg">لم يتم العثور على نتائج</p>
                                                <p className="text-latte-400 text-sm font-medium">جرب البحث بكلمات أخرى أو تغيير الفلاتر المحددة.</p>
                                            </div>
                                            <button onClick={() => { setSearch(""); setStatusFilter(""); setAuthorityFilter(""); setGovernorateFilter(""); }} className="text-latte-600 font-black text-[10px] uppercase tracking-widest hover:text-latte-900 transition-colors">إعادة ضبط البحث</button>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredRequests.map((req) => (
                                    <tr key={req.id} className="group hover:bg-latte-50/50 transition-all duration-300">
                                        <td className="px-8 py-6">
                                            <div className="px-3 py-1.5 rounded-xl bg-latte-100/80 border border-latte-200 text-latte-800 font-black text-sm tracking-tighter inline-block" dir="ltr">
                                                {req.request_number}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="space-y-1">
                                                <p className="font-black text-latte-950 text-base group-hover:text-latte-700 transition-colors">{req.title}</p>
                                                <div className="flex items-center gap-2 text-latte-500 text-xs font-bold">
                                                    <span>مقدم الطلب:</span>
                                                    <span className="text-latte-800">{req.applicant_name}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-latte-400" />
                                                    <span className="text-latte-900 font-black text-xs uppercase tracking-wide">{req.authority?.name || "جهة عامة"}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-5 h-5 rounded-full bg-latte-200 flex items-center justify-center text-[9px] font-black text-latte-700">
                                                        {(req.creator?.full_name || "م").charAt(0)}
                                                    </div>
                                                    <span className="text-[10px] font-bold text-latte-400">بواسطة: {req.creator?.full_name || "النظام"}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="space-y-2">
                                                <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border transition-shadow group-hover:shadow-sm ${req.status === 'response_received' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                                        req.status === 'sent_to_authority' ? 'bg-latte-100 text-latte-700 border-latte-200' :
                                                            'bg-latte-50 text-latte-500 border-latte-100'
                                                    }`}>
                                                    {STATUS_LABELS[req.status as RequestStatus]}
                                                </span>
                                                <p className="text-[9px] font-bold text-latte-400 pe-1">{formatDateTime(req.created_at)}</p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <Link href={`/dashboard/requests/${req.id}`} className="w-10 h-10 rounded-2xl bg-latte-100 border border-latte-200 flex items-center justify-center text-latte-400 hover:text-latte-950 hover:bg-latte-200 hover:border-latte-400 transition-all mx-auto shadow-sm">
                                                <Eye className="w-5 h-5" />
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
    );
}
