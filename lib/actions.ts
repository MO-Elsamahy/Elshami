"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function revertStatus(requestId: string) {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    // 1. Get history entries
    const { data: history } = await supabase
        .from("status_history")
        .select("*")
        .eq("request_id", requestId)
        .order("created_at", { ascending: false });

    if (!history || history.length === 0) {
        return { error: "لا يوجد سجل للتراجع عنه" };
    }

    const latest = history[0];
    const previous = history[1];

    // 2. Determine previous status (default to 'new' if only one entry exists)
    const previousStatus = previous ? previous.status : 'new';

    // Check if we are already at that status (edge case)
    const { data: currentRequest } = await supabase
        .from("requests")
        .select("status")
        .eq("id", requestId)
        .single();

    if (currentRequest?.status === previousStatus && history.length === 1) {
        return { error: "الطلب بالفعل في الحالة الابتدائية" };
    }

    // 3. Insert NEW history entry for the "Return" action (Audit Trail)
    const { error: logError } = await supabase
        .from("status_history")
        .insert([{
            request_id: requestId,
            status: previousStatus,
            changed_by: user.id,
            note: `إعادة الطلب للحالة السابقة (${previousStatus}) بناءً على طلب المستخدم.`
        }]);

    if (logError) return { error: logError.message };

    // 4. Update request current status
    const { error: updateError } = await supabase
        .from("requests")
        .update({
            status: previousStatus,
            last_modified_by: user.id
        })
        .eq("id", requestId);

    if (updateError) return { error: updateError.message };

    revalidatePath(`/dashboard/requests/${requestId}`);
    revalidatePath("/dashboard");
    return { success: true };
}

export async function searchApplicantByNationalId(nationalId: string) {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    if (nationalId.length !== 14) return { error: "رقم قومي غير صالح" };

    const { data, error } = await supabase
        .from("requests")
        .select("applicant_name, phone, email")
        .eq("national_id", nationalId)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

    if (error && error.code !== "PGRST116") {
        return { error: error.message };
    }

    return { data: data || null };
}

export async function searchApplicantsByName(nameQuery: string) {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    if (nameQuery.length < 3) return { data: [] };

    // Grouping by national_id to avoid duplicates of the same person
    const { data, error } = await supabase
        .from("requests")
        .select("applicant_name, national_id, phone, email")
        .ilike("applicant_name", `%${nameQuery}%`)
        .order("created_at", { ascending: false })
        .limit(20);

    if (error) return { error: error.message };

    // De-duplicate in memory (basic approach)
    const uniqueMap = new Map();
    data?.forEach(item => {
        if (!uniqueMap.has(item.national_id)) {
            uniqueMap.set(item.national_id, item);
        }
    });

    return { data: Array.from(uniqueMap.values()) };
}
