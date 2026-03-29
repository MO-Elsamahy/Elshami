// ============================================================
// أنواع البيانات الأساسية للمشروع
// ============================================================

export type UserRole = "admin" | "employee";

export type RequestStatus =
    | "new"
    | "sent_to_authority"
    | "response_received"
    | "delivered";

export type AuthorityCategory =
    | "وزارة"
    | "هيئة"
    | "محافظة"
    | "جهاز"
    | "مجلس"
    | "أخرى";

export interface Profile {
    id: string;
    email: string;
    full_name: string;
    role: UserRole;
    is_disabled: boolean;
    created_at: string;
    updated_at: string;
}

export interface Authority {
    id: string;
    name: string;
    category: AuthorityCategory;
    governorate: string | null;
    created_at: string;
}

export interface Request {
    id: string;
    request_number: string;
    title: string;
    authority_id: string | null;
    authority?: Authority;
    applicant_name: string;
    national_id: string;
    phone: string;
    email: string | null;
    governorate: string | null;
    pdf_url: string | null;
    response_text: string | null;
    response_pdf_url: string | null;
    status: RequestStatus;
    notes: string | null;
    created_by: string | null;
    creator?: Profile;
    last_modified_by: string | null;
    last_modifier?: Profile;
    archived_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface StatusHistory {
    id: string;
    request_id: string;
    status: RequestStatus;
    note: string | null;
    changed_by: string | null;
    changer?: Profile;
    created_at: string;
}

// تسميات الحالات بالعربية
export const STATUS_LABELS: Record<RequestStatus, string> = {
    new: "طلب جديد",
    sent_to_authority: "صدر للجهة المختصة",
    response_received: "تم ورود الرد",
    delivered: "تم التسليم للمواطن",
};

export const STATUS_DESCRIPTIONS: Record<RequestStatus, string> = {
    new: "تم استلام الطلب وقيد الدراسة",
    sent_to_authority: "تم إرسال الطلب للجهة المختصة وفي انتظار الرد",
    response_received: "تم استلام الرد من الجهة المختصة",
    delivered: "تم تسليم الطلب للمواطن وإنهاء الإجراءات",
};

export const STATUS_ORDER: RequestStatus[] = [
    "new",
    "sent_to_authority",
    "response_received",
    "delivered",
];

export const ROLE_LABELS: Record<UserRole, string> = {
    admin: "مدير النظام",
    employee: "موظف",
};
