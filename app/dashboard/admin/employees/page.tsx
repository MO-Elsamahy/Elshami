"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import {
    Users,
    UserPlus,
    ShieldCheck,
    Mail,
    User,
    X,
    Plus,
    ShieldAlert,
    Calendar,
    Layers,
    Search,
    CheckCircle2,
    MoreHorizontal,
    Trash2,
    UserX,
    UserCheck,
    KeyRound
} from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import toast from "react-hot-toast";
import type { Profile } from "@/lib/types";

export default function EmployeesPage() {
    const [employees, setEmployees] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const supabase = createClient();

    // New Employee Form State
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [role, setRole] = useState<"admin" | "employee">("employee");
    const [creating, setCreating] = useState(false);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    // Action modals state
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [resetPassId, setResetPassId] = useState<string | null>(null);
    const [newPass, setNewPass] = useState("");

    useEffect(() => {
        fetchEmployees();
    }, []);

    async function fetchEmployees() {
        const { data, error } = await supabase
            .from("profiles")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Error fetching employees:", error);
            toast.error("فشل تحميل قائمة الموظفين: " + error.message);
        }

        if (data) setEmployees(data as Profile[]);
        setLoading(false);
    }

    async function handleUserAction(userId: string, action: string, value?: any) {
        setActionLoading(userId + action);
        try {
            const response = await fetch("/api/admin/users/action", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, action, value }),
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "فشل تنفيذ الإجراء");

            toast.success(result.message);
            setConfirmDeleteId(null);
            setResetPassId(null);
            setNewPass("");
            fetchEmployees();
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setActionLoading(null);
        }
    }

    async function handleAddEmployee(e: React.FormEvent) {
        e.preventDefault();
        setCreating(true);

        try {
            const response = await fetch("/api/admin/create-employee", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, full_name: fullName, role }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "فشل إنشاء حساب الموظف.");
            }

            toast.success("تم عتماد حساب الموظف الجديد ومنح الصلاحيات.");
            setShowModal(false);
            setEmail("");
            setPassword("");
            setFullName("");
            setRole("employee");
            fetchEmployees();
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setCreating(false);
        }
    }

    return (
        <div className="space-y-12 slide-up">

            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-latte-200 pb-10">
                <div className="space-y-3">
                    <div className="flex items-center gap-3 text-latte-700 font-black text-xs uppercase tracking-[0.3em] mb-1">
                        <ShieldAlert className="w-5 h-5" />
                        الإدارة المركزية للكوادر
                    </div>
                    <h1 className="text-4xl font-black text-latte-950 tracking-tight leading-tight">إدارة صلاحيات النظام</h1>
                    <p className="text-latte-500 text-lg font-medium">التحكم في حسابات الموظفين، مستويات النفاذ، ومراقبة النشاط الإداري.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="btn-primary !rounded-2xl !px-10 !py-4 shadow-xl"
                >
                    <UserPlus className="w-5 h-5" />
                    إضافة كادر جديد
                </button>
            </div>

            {/* Statistics Recap */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="glass-card !rounded-[28px] p-6 flex items-center gap-5">
                    <div className="w-12 h-12 rounded-xl bg-latte-100 flex items-center justify-center text-latte-700">
                        <Users className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-latte-500 uppercase tracking-widest">إجمالي الكوادر</p>
                        <p className="text-xl font-black text-latte-950">{employees.length}</p>
                    </div>
                </div>
                <div className="glass-card !rounded-[28px] p-6 flex items-center gap-5">
                    <div className="w-12 h-12 rounded-xl bg-latte-200 flex items-center justify-center text-latte-800">
                        <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-latte-500 uppercase tracking-widest">مديري النظام</p>
                        <p className="text-xl font-black text-latte-950">{employees.filter(e => e.role === 'admin').length}</p>
                    </div>
                </div>
            </div>

            {/* Main Employee Table */}
            <div className="glass-card !rounded-[32px] overflow-hidden">
                <div className="bg-latte-100 p-6 border-b border-latte-200 flex items-center justify-between">
                    <h3 className="text-lg font-black text-latte-900 px-2 uppercase tracking-wide">قائمة المستخدمين الحاليين</h3>
                    <div className="relative group">
                        <input
                            type="text"
                            placeholder="بحث سريع..."
                            className="bg-white border border-latte-200 rounded-xl px-10 py-2.5 text-xs text-latte-900 focus:outline-none focus:ring-1 focus:ring-latte-500"
                        />
                        <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-latte-400" />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-right">
                        <thead>
                            <tr className="bg-latte-50 text-[10px] font-black text-latte-600 uppercase tracking-[0.2em] border-b border-latte-100">
                                <th className="px-8 py-5">الموظف</th>
                                <th className="px-8 py-5">البريد الإلكتروني</th>
                                <th className="px-8 py-5">مستوى الصلاحية</th>
                                <th className="px-8 py-5">تاريخ الانضمام</th>
                                <th className="px-8 py-5 text-center">الإجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-latte-100">
                            {loading ? (
                                <tr><td colSpan={4} className="px-8 py-20 text-center text-latte-400 font-bold">جاري تحميل البيانات...</td></tr>
                            ) : (
                                employees.map((emp) => (
                                    <tr key={emp.id} className="group hover:bg-latte-50 transition-all">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-11 h-11 rounded-2xl bg-latte-100 border border-latte-200 flex items-center justify-center font-black text-latte-700 group-hover:bg-latte-700 group-hover:text-white transition-all">
                                                    {emp.full_name.charAt(0)}
                                                </div>
                                                <p className="font-bold text-latte-950 text-base">{emp.full_name}</p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-latte-500 font-mono text-sm" dir="ltr">{emp.email}</td>
                                        <td className="px-8 py-5">
                                            <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-[0.1em] border ${emp.role === 'admin' ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' : 'bg-blue-600/10 border-blue-600/20 text-blue-500'
                                                }`}>
                                                {emp.role === 'admin' ? 'مدير نظام' : 'موظف مراجعة'}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-latte-400 font-medium text-xs">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-3.5 h-3.5" />
                                                {formatDateTime(emp.created_at)}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center justify-center gap-3">
                                                <button
                                                    onClick={() => handleUserAction(emp.id, "toggle-status")}
                                                    disabled={actionLoading === emp.id + "toggle-status"}
                                                    title={emp.is_disabled ? "تفعيل الحساب" : "تعطيل الحساب"}
                                                    className={`p-2 rounded-lg transition-colors ${emp.is_disabled ? 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200' : 'bg-amber-100 text-amber-600 hover:bg-amber-200'}`}
                                                >
                                                    {emp.is_disabled ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                                                </button>
                                                <button
                                                    onClick={() => setResetPassId(emp.id)}
                                                    title="تغيير كلمة المرور"
                                                    className="p-2 rounded-lg bg-latte-200 text-latte-700 hover:bg-latte-300 transition-colors"
                                                >
                                                    <KeyRound className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => setConfirmDeleteId(emp.id)}
                                                    title="حذف المستخدم"
                                                    className="p-2 rounded-lg bg-rose-100 text-rose-600 hover:bg-rose-200 transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Employee Modal */}
            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12">
                    <div className="absolute inset-0 bg-latte-900/60 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setShowModal(false)} />

                    <div className="w-full max-w-xl glass-card !rounded-[36px] overflow-hidden relative z-10 animate-in zoom-in-95 fade-in duration-300 shadow-2xl">
                        <div className="bg-latte-100 p-8 border-b border-latte-200 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <UserPlus className="w-6 h-6 text-latte-700" />
                                <h2 className="text-2xl font-black text-latte-950 tracking-tight">إضافة كادر إداري جديد</h2>
                            </div>
                            <button onClick={() => setShowModal(false)} className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-latte-200 hover:bg-latte-50 transition-colors">
                                <X className="w-5 h-5 text-latte-500" />
                            </button>
                        </div>

                        <form onSubmit={handleAddEmployee} className="p-8 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2.5">
                                    <label className="text-[10px] font-black text-latte-500 uppercase tracking-widest ps-1">الاسم الرباعي</label>
                                    <div className="relative group">
                                        <input
                                            required
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            className="input-base ps-12"
                                            placeholder="الاسم الكامل للموظف"
                                        />
                                        <User className="absolute start-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-latte-400" />
                                    </div>
                                </div>
                                <div className="space-y-2.5">
                                    <label className="text-[10px] font-black text-latte-500 uppercase tracking-widest ps-1">البريد الرسمي</label>
                                    <div className="relative group">
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="input-base ps-12"
                                            placeholder="email@example.com"
                                            dir="ltr"
                                        />
                                        <Mail className="absolute start-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-latte-400" />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2.5">
                                    <label className="text-[10px] font-black text-latte-500 uppercase tracking-widest ps-1">كلمة المرور المؤقتة</label>
                                    <input
                                        type="password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="input-base"
                                        placeholder="••••••••"
                                        dir="ltr"
                                    />
                                </div>
                                <div className="space-y-2.5">
                                    <label className="text-[10px] font-black text-latte-500 uppercase tracking-widest ps-1">صلاحية النظام</label>
                                    <select
                                        value={role}
                                        onChange={(e) => setRole(e.target.value as any)}
                                        className="input-base"
                                    >
                                        <option value="employee">موظف مراجعة وإدخال</option>
                                        <option value="admin">مدير نظام كامل الصلاحيات</option>
                                    </select>
                                </div>
                            </div>

                            <div className="pt-6">
                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="btn-primary w-full !py-5 !text-lg !rounded-2xl shadow-xl space-x-3"
                                >
                                    {creating ? (
                                        <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto" />
                                    ) : (
                                        <div className="flex items-center justify-center gap-3">
                                            <CheckCircle2 className="w-5 h-5" />
                                            <span>تفعيل ملف المستخدم</span>
                                        </div>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {confirmDeleteId && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-latte-900/60 backdrop-blur-sm" onClick={() => setConfirmDeleteId(null)} />
                    <div className="bg-white rounded-[24px] p-8 max-w-md w-full relative z-10 shadow-2xl space-y-6">
                        <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                            <Trash2 className="w-8 h-8" />
                        </div>
                        <div className="text-center space-y-2">
                            <h3 className="text-xl font-black text-latte-950">هل أنت متأكد من الحذف؟</h3>
                            <p className="text-latte-500 font-medium">سيتم حذف هذا الموظف نهائياً من النظام ولا يمكن التراجع عن هذا الإجراء.</p>
                        </div>
                        <div className="flex gap-4">
                            <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="flex-1 btn-ghost !py-4"
                            >إلغاء</button>
                            <button
                                onClick={() => handleUserAction(confirmDeleteId, "delete")}
                                disabled={actionLoading === confirmDeleteId + "delete"}
                                className="flex-1 bg-rose-600 text-white font-bold rounded-xl hover:bg-rose-700 transition-colors"
                            >
                                {actionLoading === confirmDeleteId + "delete" ? "جاري الحذف..." : "تأكيد الحذف"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Password Reset Modal */}
            {resetPassId && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-latte-900/60 backdrop-blur-sm" onClick={() => setResetPassId(null)} />
                    <div className="bg-white rounded-[24px] p-8 max-w-md w-full relative z-10 shadow-2xl space-y-6">
                        <div className="flex items-center gap-4 text-latte-950">
                            <KeyRound className="w-6 h-6" />
                            <h3 className="text-xl font-black">تغيير كلمة المرور</h3>
                        </div>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-latte-500 uppercase">كلمة المرور الجديدة</label>
                                <input
                                    type="password"
                                    value={newPass}
                                    onChange={(e) => setNewPass(e.target.value)}
                                    placeholder="••••••••"
                                    className="input-base"
                                    dir="ltr"
                                />
                            </div>
                            <div className="flex gap-4 pt-2">
                                <button
                                    onClick={() => setResetPassId(null)}
                                    className="flex-1 btn-ghost !py-4"
                                >إلغاء</button>
                                <button
                                    onClick={() => handleUserAction(resetPassId, "reset-password", newPass)}
                                    disabled={!newPass || actionLoading === resetPassId + "reset-password"}
                                    className="flex-1 btn-primary !py-4"
                                >
                                    {actionLoading === resetPassId + "reset-password" ? "جاري التحديث..." : "تحديث كلمة المرور"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
