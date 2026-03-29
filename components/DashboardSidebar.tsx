"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter, usePathname } from "next/navigation";
import {
    LayoutDashboard,
    PlusCircle,
    FileText,
    Archive,
    Users,
    ShieldAlert,
    Menu,
    X,
    LogOut as LogOutIcon,
} from "lucide-react";
import type { Profile } from "@/lib/types";
import { useState } from "react";
import Link from "next/link";

export default function DashboardSidebar({ profile }: { profile: Profile }) {
    const router = useRouter();
    const pathname = usePathname();
    const supabase = createClient();
    const [isOpen, setIsOpen] = useState(false);

    async function handleLogout() {
        await supabase.auth.signOut();
        router.push("/login");
        router.refresh();
    }

    const navItems = [
        {
            title: "لوحة التحكم",
            href: "/dashboard",
            icon: <LayoutDashboard className="w-5 h-5" />,
            adminOnly: false,
        },
        {
            title: "قائمة الطلبات",
            href: "/dashboard/requests",
            icon: <FileText className="w-5 h-5" />,
            adminOnly: false,
        },
        {
            title: "إضافة طلب",
            href: "/dashboard/requests/new",
            icon: <PlusCircle className="w-5 h-5" />,
            adminOnly: false,
        },
        {
            title: "الأرشيف",
            href: "/dashboard/archive",
            icon: <Archive className="w-5 h-5" />,
            adminOnly: false,
        },
        {
            title: "إدارة النظام",
            href: "/dashboard/admin/employees",
            icon: <Users className="w-5 h-5" />,
            adminOnly: true,
        },
    ];

    const toggleSidebar = () => setIsOpen(!isOpen);

    return (
        <>
            {/* Mobile Header: Ultra Minimal Glass */}
            <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-xl border-b border-brand-navy-100 z-50 flex items-center justify-between px-6">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-navy-500 flex items-center justify-center text-white shadow-lg">
                        <img src="/FON.jpg" alt="Logo" className="w-5 h-5 object-contain rounded-full" />
                    </div>
                    <span className="text-brand-navy-900 font-black text-sm tracking-tight text-right">مكتب النائب محمود الشامي</span>
                </div>
                <button
                    onClick={toggleSidebar}
                    data-tour="mobile-menu-btn"
                    className="p-2 rounded-xl hover:bg-slate-50 transition-colors"
                >
                    {isOpen ? <X className="w-5 h-5 text-brand-navy-900" /> : <Menu className="w-5 h-5 text-brand-navy-900" />}
                </button>
            </div>

            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-brand-navy-950/20 backdrop-blur-sm z-[55] lg:hidden transition-opacity"
                    onClick={toggleSidebar}
                />
            )}

            {/* Sidebar Root: Premium Minimalist Fixed */}
            <aside
                data-tour="sidebar-root"
                className={`fixed top-0 right-0 h-screen w-72 bg-white border-l border-brand-navy-100 flex flex-col z-[60] transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) ${isOpen ? "translate-x-0 shadow-[0_0_50px_rgba(0,0,0,0.1)]" : "translate-x-full lg:translate-x-0"
                    }`}
            >
                {/* Brand & Profile Section */}
                <div className="p-8 space-y-8" data-tour="brand-section">
                    <div className="flex items-center gap-3 ps-1">
                        <div className="w-10 h-10 rounded-[14px] bg-brand-navy-500 flex items-center justify-center text-white shadow-xl shadow-brand-navy-500/20">
                            <img src="/FON.jpg" alt="Logo" className="w-7 h-7 object-contain rounded-full" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-brand-navy-900 font-black text-base tracking-tighter leading-none text-right">منصة خدمة المواطنين</span>
                            <span className="text-brand-blue-500 text-[9px] font-black uppercase tracking-[0.2em] mt-1 text-right">النائب محمود الشامي</span>
                        </div>
                    </div>

                    <div className="p-1 rounded-[24px] bg-gradient-to-br from-brand-navy-50 to-white border border-brand-navy-100 shadow-sm transition-all duration-500 hover:shadow-md">
                        <div className="flex items-center gap-4 p-4 text-right">
                            <div className="w-11 h-11 rounded-[12px] bg-brand-navy-500 border border-brand-navy-600 shadow-inner flex items-center justify-center relative overflow-hidden shrink-0">
                                <span className="text-base font-black text-white relative z-10">
                                    {profile.full_name.charAt(0).toUpperCase()}
                                </span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-brand-navy-950 font-black text-sm truncate tracking-tight">{profile.full_name}</p>
                                <p className="text-[9px] font-black text-brand-navy-400 uppercase tracking-widest mt-0.5 opacity-70">
                                    {profile.role === 'admin' ? 'الإدارة العليا' : 'مراجعة فنية'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navigation: Enhanced Spacing & Interaction */}
                <nav className="flex-1 overflow-y-auto px-6 py-2 text-right">
                    <div className="mb-10 text-right">
                        <p className="px-4 text-[9px] font-black tracking-[0.3em] text-brand-navy-300 uppercase mb-5 ps-4 border-r-2 border-brand-navy-100">المركز الرئيسي</p>
                        <div className="space-y-1.5">
                            {navItems.slice(0, 3).map((item, idx) => (
                                <NavItem
                                    key={item.href}
                                    item={item}
                                    isActive={pathname === item.href}
                                    onClick={() => setIsOpen(false)}
                                    dataTour={item.href === '/dashboard/requests' ? "nav-requests" : undefined}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="text-right">
                        <p className="px-4 text-[9px] font-black tracking-[0.3em] text-brand-navy-300 uppercase mb-5 ps-4 border-r-2 border-brand-navy-100">إدارة الأرشيف</p>
                        <div className="space-y-1.5">
                            {navItems.slice(3).map((item) => {
                                if (item.adminOnly && profile.role !== "admin") return null;
                                return (
                                    <NavItem
                                        key={item.href}
                                        item={item}
                                        isActive={pathname === item.href}
                                        onClick={() => setIsOpen(false)}
                                        dataTour={item.href === '/dashboard/admin/employees' ? "nav-admin" : undefined}
                                    />
                                );
                            })}
                        </div>
                    </div>
                </nav>

                {/* Action Section: Minimalist */}
                <div className="p-8 border-t border-brand-navy-50">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-between p-4 rounded-xl text-brand-navy-400 hover:text-red-600 hover:bg-red-50 transition-all duration-500 group"
                    >
                        <div className="flex items-center gap-4 font-black text-[11px] uppercase tracking-[0.15em]">
                            <div className="w-8 h-8 rounded-lg bg-brand-navy-50 flex items-center justify-center group-hover:bg-red-100 transition-colors">
                                <LogOutIcon className="w-4 h-4 transition-transform group-hover:rotate-6" />
                            </div>
                            <span>خروج آمن</span>
                        </div>
                    </button>
                </div>
            </aside>
        </>
    );
}

function NavItem({ item, isActive, onClick, dataTour }: { item: any, isActive: boolean, onClick: () => void, dataTour?: string }) {
    return (
        <Link
            href={item.href}
            onClick={onClick}
            data-tour={dataTour}
            className={`
                flex items-center justify-between px-5 py-4 rounded-[18px] transition-all duration-500 group relative overflow-hidden
                ${isActive
                    ? 'bg-brand-navy-500 text-white shadow-xl shadow-brand-navy-500/20'
                    : 'text-brand-navy-400 hover:text-brand-navy-700 hover:bg-brand-navy-50'
                }
            `}
        >
            <div className="flex items-center gap-4 relative z-10 text-right">
                <span className={`transition-all duration-700 ${isActive ? 'scale-110' : 'opacity-30 group-hover:opacity-100'}`}>
                    {item.icon}
                </span>
                <span className={`text-[13px] tracking-tight transition-colors ${isActive ? 'font-black' : 'font-bold'}`}>
                    {item.title}
                </span>
            </div>

            {isActive && (
                <div className="absolute inset-0 bg-gradient-to-l from-white/10 to-transparent pointer-events-none" />
            )}

            {isActive && (
                <div className="w-1.5 h-1.5 rounded-full bg-white/30 animate-pulse" />
            )}
        </Link>
    );
}
