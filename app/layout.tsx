import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
    title: "منصة خدمة مواطني مكتب النائب محمود الشامي",
    description: "المنصة الرسمية لخدمة مواطنين مكتب النائب المهندس محمود الشامي عضو مجلس النواب",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="ar" dir="rtl">
            <body className="selection:bg-latte-200 selection:text-latte-950">
                {/* Global Ambient Background */}
                <div className="bg-glow bg-glow-latte" />
                <div className="bg-glow bg-glow-coffee" />

                <div className="relative z-10">
                    {children}
                </div>

                <Toaster
                    position="top-center"
                    toastOptions={{
                        style: {
                            background: 'white',
                            color: '#433422',
                            border: '1px solid #e7dfd5',
                            borderRadius: '16px',
                            padding: '12px 24px',
                            fontWeight: 600,
                        },
                    }}
                />
            </body>
        </html>
    );
}
