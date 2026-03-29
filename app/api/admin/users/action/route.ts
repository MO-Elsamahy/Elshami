import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const { userId, action, value } = await request.json();

        if (!userId || !action) {
            return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });
        }

        const supabaseAdmin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!,
            { auth: { autoRefreshToken: false, persistSession: false } }
        );

        switch (action) {
            case "delete":
                const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(userId);
                if (deleteError) throw deleteError;
                return NextResponse.json({ message: "تم حذف المستخدم بنجاح" });

            case "toggle-status":
                const { data: profile } = await supabaseAdmin
                    .from("profiles")
                    .select("is_disabled")
                    .eq("id", userId)
                    .single();

                const { error: updateError } = await supabaseAdmin
                    .from("profiles")
                    .update({ is_disabled: !profile?.is_disabled })
                    .eq("id", userId);

                if (updateError) throw updateError;
                return NextResponse.json({ message: "تم تحديث حالة الحساب" });

            case "reset-password":
                if (!value) throw new Error("كلمة المرور الجديدة مطلوبة");
                const { error: resetError } = await supabaseAdmin.auth.admin.updateUserById(userId, {
                    password: value
                });
                if (resetError) throw resetError;
                return NextResponse.json({ message: "تم تغيير كلمة المرور بنجاح" });

            default:
                return NextResponse.json({ error: "إجراء غير صالح" }, { status: 400 });
        }
    } catch (error: any) {
        console.error("Admin Action Error:", error);
        return NextResponse.json({ error: error.message || "حدث خطأ داخلي" }, { status: 500 });
    }
}
