"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { Search, ChevronDown, Check, MapPin } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { flexibleMatch } from "@/lib/search-utils";

interface GovernorateSelectProps {
    value: string;
    onChange: (value: string) => void;
    error?: boolean;
}

const EGYPT_GOVERNORATES = [
    "القاهرة", "الجيزة", "الإسكندرية", "الدقهلية", "البحر الأحمر", "البحيرة", "الفيوم", "الغربية", "الإسماعيلية", "المنوفية", "المنيا", "القليوبية", "الأقصر", "الوادي الجديد", "السويس", "الشرقية", "أسوان", "أسيوط", "بني سويف", "بورسعيد", "دمياط", "جنوب سيناء", "كفر الشيخ", "مطروح", "قنا", "شمال سيناء", "سوهاج"
].sort();

export default function GovernorateSelect({ value, onChange, error }: GovernorateSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const containerRef = useRef<HTMLDivElement>(null);

    const filteredGovernorates = useMemo(() => {
        return EGYPT_GOVERNORATES.filter(gov => flexibleMatch(gov, search));
    }, [search]);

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
                    <MapPin className={`w-4 h-4 shrink-0 ${value ? 'text-brand-blue-600' : 'text-brand-navy-400'}`} />
                    <span className={`truncate font-bold ${value ? 'text-brand-navy-950' : 'text-brand-navy-400'}`}>
                        {value || "-- ابحث واختر المحافظة --"}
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
                                    placeholder="اكتب اسم المحافظة..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full bg-white border border-brand-navy-200 rounded-xl py-2.5 pr-10 pl-4 text-sm font-bold text-brand-navy-950 placeholder:text-brand-navy-400 focus:outline-none focus:ring-2 focus:ring-brand-navy-950/20 focus:border-brand-navy-950 transition-all text-right"
                                />
                            </div>
                        </div>

                        <div className="max-h-[280px] overflow-y-auto custom-scrollbar p-1">
                            {filteredGovernorates.length === 0 ? (
                                <div className="p-8 text-center">
                                    <p className="text-brand-navy-400 text-xs font-black uppercase tracking-widest">لا توجد نتائج</p>
                                </div>
                            ) : (
                                filteredGovernorates.map((gov) => (
                                    <button
                                        key={gov}
                                        type="button"
                                        onClick={() => {
                                            onChange(gov);
                                            setIsOpen(false);
                                            setSearch("");
                                        }}
                                        className={`w-full text-right px-4 py-3 rounded-xl flex items-center justify-between group transition-all ${
                                            value === gov ? 'bg-brand-navy-950 text-white shadow-lg shadow-brand-navy-950/20' : 'hover:bg-brand-navy-50 text-brand-navy-900'
                                        }`}
                                    >
                                        <span className="text-sm font-black">{gov}</span>
                                        {value === gov && <Check className="w-4 h-4 text-white animate-in zoom-in" />}
                                    </button>
                                ))
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
