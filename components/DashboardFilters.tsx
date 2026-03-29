"use client";

import { Search, Filter, X, Building2, CheckCircle2, MapPin } from "lucide-react";
import { RequestStatus, STATUS_LABELS } from "@/lib/types";

interface DashboardFiltersProps {
    search: string;
    setSearch: (val: string) => void;
    statusFilter: string;
    setStatusFilter: (val: string) => void;
    authorityFilter: string;
    setAuthorityFilter: (val: string) => void;
    governorateFilter: string;
    setGovernorateFilter: (val: string) => void;
    authorities: string[];
    governorates: string[];
}

export default function DashboardFilters({
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    authorityFilter,
    setAuthorityFilter,
    governorateFilter,
    setGovernorateFilter,
    authorities,
    governorates
}: DashboardFiltersProps) {
    const hasActiveFilters = search || statusFilter || authorityFilter || governorateFilter;

    const clearFilters = () => {
        setSearch("");
        setStatusFilter("");
        setAuthorityFilter("");
        setGovernorateFilter("");
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col lg:flex-row gap-4 text-right">
                {/* Search Bar */}
                <div className="relative flex-1 group">
                    <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-brand-navy-400 group-focus-within:text-brand-navy-600 transition-colors" />
                    <input
                        type="text"
                        placeholder="ابحث برقم الطلب، اسم المواطن، أو محتوى العنوان..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="input-base ps-12 !py-4 text-sm shadow-sm border-brand-navy-200 focus:border-brand-navy-500 w-full text-right"
                    />
                    {search && (
                        <button
                            onClick={() => setSearch("")}
                            className="absolute end-4 top-1/2 -translate-y-1/2 p-1 hover:bg-brand-navy-100 rounded-full text-brand-navy-400"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>

                {/* Filters Row */}
                <div className="flex flex-wrap gap-4 items-center justify-end">
                    {/* Status Filter */}
                    <div className="relative min-w-[160px]">
                        <Filter className="absolute start-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-brand-navy-400" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="input-base ps-10 !py-2.5 !text-xs font-bold text-brand-navy-700 w-full appearance-none bg-white shadow-sm border-brand-navy-200 text-right"
                        >
                            <option value="">كل الحالات</option>
                            {Object.entries(STATUS_LABELS).map(([key, label]) => (
                                <option key={key} value={key}>{label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Authority Filter */}
                    <div className="relative min-w-[180px]">
                        <Building2 className="absolute start-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-brand-navy-400" />
                        <select
                            value={authorityFilter}
                            onChange={(e) => setAuthorityFilter(e.target.value)}
                            className="input-base ps-10 !py-2.5 !text-xs font-bold text-brand-navy-700 w-full appearance-none bg-white shadow-sm border-brand-navy-200 text-right"
                        >
                            <option value="">كل الجهات</option>
                            {authorities.map((auth) => (
                                <option key={auth} value={auth}>{auth}</option>
                            ))}
                        </select>
                    </div>

                    {/* Governorate Filter */}
                    <div className="relative min-w-[160px]">
                        <MapPin className="absolute start-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-brand-navy-400" />
                        <select
                            value={governorateFilter}
                            onChange={(e) => setGovernorateFilter(e.target.value)}
                            className="input-base ps-10 !py-2.5 !text-xs font-bold text-brand-navy-700 w-full appearance-none bg-white shadow-sm border-brand-navy-200 text-right"
                        >
                            <option value="">كل المحافظات</option>
                            {governorates.map((gov) => (
                                <option key={gov} value={gov}>{gov}</option>
                            ))}
                        </select>
                    </div>

                    {hasActiveFilters && (
                        <button
                            onClick={clearFilters}
                            className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-600 flex items-center gap-1.5 px-2 transition-colors"
                        >
                            <X className="w-3.5 h-3.5" />
                            مسح الفلاتر
                        </button>
                    )}
                </div>
            </div>

            {/* Quick Status Tags */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-brand-navy-100 justify-end">
                <span className="text-[9px] font-black text-brand-navy-400 uppercase tracking-widest py-1 ps-1 order-last">:الرصد الفوري</span>
                {Object.entries(STATUS_LABELS).map(([key, label]) => (
                    <button
                        key={key}
                        onClick={() => setStatusFilter(statusFilter === key ? "" : key)}
                        className={`px-3 py-1 rounded-full text-[9px] font-black uppercase transition-all border ${statusFilter === key
                                ? 'bg-brand-navy-800 text-white border-brand-navy-800 shadow-lg shadow-brand-navy-900/20'
                                : 'bg-white text-brand-navy-600 border-brand-navy-200 hover:border-brand-navy-400'
                            }`}
                    >
                        {label}
                    </button>
                ))}
            </div>
        </div>
    );
}
