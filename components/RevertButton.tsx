"use client";

import { useState } from "react";
import { RotateCcw, Loader2 } from "lucide-react";
import { revertStatus } from "@/lib/actions";
import toast from "react-hot-toast";

export default function RevertButton({ requestId }: { requestId: string }) {
    const [isReverting, setIsReverting] = useState(false);

    async function handleRevert() {
        if (!confirm("هل أنت متأكد من إعادة الطلب للحالة السابقة؟")) return;

        setIsReverting(true);
        try {
            const result = await revertStatus(requestId);
            if (result.error) {
                toast.error(result.error);
            } else {
                toast.success("تمت العودة للحالة السابقة بنجاح");
            }
        } catch (error) {
            toast.error("فشل تغيير الحالة");
        } finally {
            setIsReverting(false);
        }
    }

    return (
        <button
            onClick={handleRevert}
            disabled={isReverting}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-50 text-orange-600 border border-orange-100 hover:bg-orange-100 transition-all font-black text-[10px] uppercase tracking-widest disabled:opacity-50"
        >
            {isReverting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
                <RotateCcw className="w-3.5 h-3.5" />
            )}
            العودة للحالة السابقة
        </button>
    );
}
