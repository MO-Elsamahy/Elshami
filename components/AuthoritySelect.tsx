"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { Search, ChevronDown, Check, Building2, Layers } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Authority } from "@/lib/types";
import { flexibleMatch } from "@/lib/search-utils";

interface AuthoritySelectProps {
    authorities: Authority[];
    value: string;
    onChange: (value: string) => void;
    selectedGovernorate?: string | null;
    error?: boolean;
}

export default function AuthoritySelect({ authorities, value, onChange, selectedGovernorate, error }: AuthoritySelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedAuthority = authorities.find(a => a.id === value);

    // Grouping logic for the searchable list
    const filteredAndGrouped = useMemo(() => {
        const filtered = authorities.filter(a => {
            // Flexible search matching
            const matchesSearch = flexibleMatch(a.name, search) || flexibleMatch(a.category, search);
            
            if (!matchesSearch) return false;

            // Global authorities (Ministries/General Authorities) are always shown
            if (!a.governorate) return true;

            // Regional departments only shown if they match the selected governorate
            return a.governorate === selectedGovernorate;
        });

        return filtered.reduce((acc, auth) => {
            if (!acc[auth.category]) acc[auth.category] = [];
            acc[auth.category].push(auth);
            return acc;
        }, {} as Record<string, Authority[]>);
    }, [authorities, search, selectedGovernorate]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={containerRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`input-base flex items-center justify-between gap-4 text-right transition-all ${
                    isOpen ? 'ring-2 ring-brand-navy-950 border-brand-navy-950 bg-white' : 
                    error ? 'border-red-500 bg-red-50/50' : 'bg-white'
                }`}
            >
                <div className="flex items-center gap-3 overflow-hidden">
                    <Building2 className={`w-4 h-4 shrink-0 ${selectedAuthority ? 'text-brand-blue-600' : 'text-brand-navy-400'}`} />
                    <span className={`truncate font-bold ${selectedAuthority ? 'text-brand-navy-950' : 'text-brand-navy-400'}`}>
                        {selectedAuthority ? selectedAuthority.name : 
                         !selectedGovernorate ? "-- اختر المحافظة أولاً --" :
                         "-- ابحث واختر الجهة المختصة --"}
                    </span>
                </div>
                <ChevronDown className={`w-4 h-4 text-brand-navy-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute z-[100] top-full mt-2 w-full bg-white rounded-2xl shadow-2xl border border-brand-navy-100 overflow-hidden"
                    >
                        <div className="p-3 border-b border-brand-navy-50 bg-brand-navy-50/50">
                            <div className="relative group">
                                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-navy-400 group-focus-within:text-brand-navy-950 transition-colors" />
                                <input
                                    autoFocus
                                    type="text"
                                    placeholder="اكتب اسم الجهة للبحث..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full bg-white border border-brand-navy-200 rounded-xl py-2.5 pr-10 pl-4 text-sm font-bold text-brand-navy-950 placeholder:text-brand-navy-400 focus:outline-none focus:ring-2 focus:ring-brand-navy-950/20 focus:border-brand-navy-950 transition-all text-right"
                                />
                            </div>
                        </div>

                        <div className="max-h-[320px] overflow-y-auto custom-scrollbar">
                            {Object.entries(filteredAndGrouped).length === 0 ? (
                                <div className="p-8 text-center">
                                    <p className="text-brand-navy-400 text-xs font-black uppercase tracking-widest">لا توجد جهات مطابقة</p>
                                </div>
                            ) : (
                                Object.entries(filteredAndGrouped).map(([category, auths]) => (
                                    <div key={category} className="space-y-1">
                                        <div className="sticky top-0 bg-white/95 backdrop-blur px-4 py-2 flex items-center gap-2 border-b border-brand-navy-50/50 justify-end">
                                            <span className="text-[10px] font-black text-brand-blue-600 uppercase tracking-widest leading-none">{category}</span>
                                            <Layers className="w-3 h-3 text-brand-blue-500" />
                                        </div>
                                        <div className="p-1">
                                            {auths.map((auth) => (
                                                <button
                                                    key={auth.id}
                                                    type="button"
                                                    onClick={() => {
                                                        onChange(auth.id);
                                                        setIsOpen(false);
                                                        setSearch("");
                                                    }}
                                                    className={`w-full text-right px-4 py-3 rounded-xl flex items-center justify-between group transition-all ${
                                                        value === auth.id ? 'bg-brand-navy-950 text-white shadow-lg shadow-brand-navy-950/20' : 'hover:bg-brand-navy-50 text-brand-navy-900'
                                                    }`}
                                                >
                                                    <span className="text-sm font-black">{auth.name}</span>
                                                    {value === auth.id && <Check className="w-4 h-4 text-white animate-in zoom-in" />}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
