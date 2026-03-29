import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
    return format(new Date(date), "d MMMM yyyy", { locale: ar });
}

export function formatDateTime(date: string | Date) {
    return format(new Date(date), "d MMMM yyyy - hh:mm a", { locale: ar });
}
