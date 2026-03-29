import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet: any[]) {
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value)
                    );
                    supabaseResponse = NextResponse.next({ request });
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    );
                },
            },
        }
    );

    const {
        data: { user },
    } = await supabase.auth.getUser();

    const { pathname } = request.nextUrl;

    // إذا لم يكن مسجل دخول وحاول الوصول للـ dashboard
    if (!user && pathname.startsWith("/dashboard")) {
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        url.search = "";
        const redirectResponse = NextResponse.redirect(url);
        // نقل الكوكيز المحدثة للاستجابة الجديدة
        supabaseResponse.cookies.getAll().forEach((c) => {
            redirectResponse.cookies.set(c.name, c.value, {
                path: c.path,
                domain: c.domain,
                expires: c.expires,
                maxAge: c.maxAge,
                httpOnly: c.httpOnly,
                secure: c.secure,
                sameSite: c.sameSite,
                priority: c.priority,
            });
        });
        return redirectResponse;
    }

    // إذا كان مسجل دخول وحاول الوصول لصفحة تسجيل الدخول
    if (user && pathname === "/login") {
        const url = request.nextUrl.clone();
        url.pathname = "/dashboard";
        const redirectResponse = NextResponse.redirect(url);
        // نقل الكوكيز المحدثة للاستجابة الجديدة
        supabaseResponse.cookies.getAll().forEach((c) => {
            redirectResponse.cookies.set(c.name, c.value, {
                path: c.path,
                domain: c.domain,
                expires: c.expires,
                maxAge: c.maxAge,
                httpOnly: c.httpOnly,
                secure: c.secure,
                sameSite: c.sameSite,
                priority: c.priority,
            });
        });
        return redirectResponse;
    }

    return supabaseResponse;
}

export const config = {
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico|public).*)",
    ],
};
