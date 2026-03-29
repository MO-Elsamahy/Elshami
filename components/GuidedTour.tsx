"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight, X, Sparkles, MapPin } from "lucide-react";
import type { Profile } from "@/lib/types";

interface Step {
    target: string;
    title: string;
    content: string;
}

const ADMIN_STEPS: Step[] = [
    {
        target: "brand-section",
        title: "مرحباً بك في منظومة الخدمة",
        content: "هنا تجد معلوماتك الشخصية وصلاحياتك الحالية في النظام."
    },
    {
        target: "stats-grid",
        title: "مركز المؤشرات",
        content: "هنا تظهر إحصائيات فورية عن حالة جميع الطلبات في النظام بشكل كلي."
    },
    {
        target: "nav-requests",
        title: "إدارة الطلبات",
        content: "من هنا يمكنك الوصول لكافة الطلبات، البحث عنها وفلترتها بكل سهولة."
    },
    {
        target: "nav-admin",
        title: "إدارة الموظفين",
        content: "بصفتك مديراً، يمكنك إدارة حسابات الموظفين وتعديل صلاحياتهم من هذا القسم."
    },
    {
        target: "recent-activity",
        title: "النشاط الأخير",
        content: "تابع آخر التحركات والطلبات التي تم التعامل معها مؤخراً."
    }
];

const EMPLOYEE_STEPS: Step[] = [
    {
        target: "brand-section",
        title: "مرحباً بك يا بطل",
        content: "هذا هو ملفك الشخصي. يمكنك متابعة مهامك من هنا."
    },
    {
        target: "stats-grid",
        title: "مؤشرات الأداء",
        content: "تابع تقدم العمل وحالة الطلبات التي تقع تحت مسؤوليتك."
    },
    {
        target: "nav-requests",
        title: "قائمة المهام",
        content: "استخدم هذا الرابط للوصول للطلبات المسندة إليك والبدء في معالجتها."
    },
    {
        target: "recent-activity",
        title: "آخر التحديثات",
        content: "هنا تظهر آخر الإجراءات التي قمت بها أو زملائك."
    }
];

const MOBILE_ADMIN_STEPS: Step[] = [
    {
        target: "mobile-menu-btn",
        title: "القائمة الرئيسية",
        content: "من هنا يمكنك الوصول لكافة الأقسام والبحث وإدارة الموظفين من الموبايل."
    },
    {
        target: "command-center-header",
        title: "مركز القيادة",
        content: "مرحباً بك في لوحة تحكم المنظومة، هنا تتابع كل شيء بلمحة بصر."
    },
    {
        target: "stats-grid",
        title: "إحصائيات سريعة",
        content: "أرقام فورية عن حالة الطلبات الكلية في النظام."
    },
    {
        target: "recent-activity",
        title: "التحركات الأخيرة",
        content: "آخر الإجراءات اللي تمت، اضغط على أي طلب لمتابعة تفاصيله."
    }
];

const MOBILE_EMPLOYEE_STEPS: Step[] = [
    {
        target: "mobile-menu-btn",
        title: "قائمة المهام",
        content: "افتح القائمة لتصل لطلباتك بسرعة أو لإضافة طلب مواطن جديد."
    },
    {
        target: "stats-grid",
        title: "أداؤك اليوم",
        content: "مؤشرات سريعة عن عدد طلباتك وحالاتها المختلفة."
    },
    {
        target: "recent-activity",
        title: "آخر تحديثاتك",
        content: "هنا تجد آخر الطلبات التي قمت بالتعامل معها مؤخراً."
    }
];

export default function GuidedTour({ profile }: { profile: Profile }) {
    const [isActive, setIsActive] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [coords, setCoords] = useState({ top: 0, left: 0, width: 0, height: 0 });
    const [placement, setPlacement] = useState<"top" | "bottom" | "left" | "right" | "mobile">("bottom");
    const [isMobile, setIsMobile] = useState(false);
    const popupRef = useRef<HTMLDivElement>(null);

    // Initial check for mobile
    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 1024);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Body Scroll Lock
    useEffect(() => {
        if (isActive) {
            document.body.style.overflow = 'hidden';
            document.body.style.touchAction = 'none';
        } else {
            document.body.style.overflow = '';
            document.body.style.touchAction = '';
        }
        return () => {
            document.body.style.overflow = '';
            document.body.style.touchAction = '';
        };
    }, [isActive]);

    const getSteps = useCallback(() => {
        const mobile = window.innerWidth < 1024;
        if (profile.role === "admin") {
            return mobile ? MOBILE_ADMIN_STEPS : ADMIN_STEPS;
        }
        return mobile ? MOBILE_EMPLOYEE_STEPS : EMPLOYEE_STEPS;
    }, [profile.role]);

    const [steps, setSteps] = useState<Step[]>([]);

    useEffect(() => {
        setSteps(getSteps());
    }, [getSteps, isActive]);

    const updateCoords = useCallback(() => {
        const currentSteps = getSteps();
        const step = currentSteps[currentStep];
        if (!step) return;

        const element = document.querySelector(`[data-tour="${step.target}"]`);
        const mobile = window.innerWidth < 1024;

        setIsMobile(prev => prev !== mobile ? mobile : prev);

        if (element) {
            const rect = element.getBoundingClientRect();
            const newTop = rect.top + window.scrollY;
            const newLeft = rect.left + window.scrollX;

            setCoords(prev => {
                const hasChanged = prev.top !== newTop || prev.left !== newLeft || prev.width !== rect.width || prev.height !== rect.height;
                if (!hasChanged) return prev;
                return { top: newTop, left: newLeft, width: rect.width, height: rect.height };
            });

            // Advanced Precise Positioning Engine
            if (mobile) {
                setPlacement("mobile");
                // Special Mobile Scroll: Ensure element is in top 30% of screen to avoid bottom sheet
                const viewHeight = window.innerHeight;
                const offset = viewHeight * 0.2; // 20% from top
                window.scrollTo({
                    top: newTop - offset,
                    behavior: 'smooth'
                });
            } else {
                const bubble = popupRef.current;
                const bW = bubble?.offsetWidth || 360;
                const bH = bubble?.offsetHeight || 250;

                const space = {
                    bottom: window.innerHeight - rect.bottom,
                    top: rect.top,
                    right: window.innerWidth - rect.right,
                    left: rect.left
                };

                // Priority Logic: Bottom -> Top -> Side (Left/Right)
                if (space.bottom > bH + 30) {
                    setPlacement("bottom");
                } else if (space.top > bH + 30) {
                    setPlacement("top");
                } else if (space.left > bW + 30) {
                    setPlacement("left");
                } else if (space.right > bW + 30) {
                    setPlacement("right");
                } else {
                    // Fail-safe: whichever has more vertical space
                    setPlacement(space.bottom > space.top ? "bottom" : "top");
                }
            }

            if (!mobile) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }, [currentStep, getSteps]);

    useEffect(() => {
        const startTour = () => {
            setIsActive(true);
            setCurrentStep(0);
        };
        window.addEventListener('start-tour', startTour);
        return () => window.removeEventListener('start-tour', startTour);
    }, []);

    useEffect(() => {
        if (isActive) {
            const timer = setTimeout(updateCoords, 50);
            const observer = new ResizeObserver(() => updateCoords());
            if (popupRef.current) observer.observe(popupRef.current);
            window.addEventListener('resize', updateCoords);
            window.addEventListener('scroll', updateCoords, { passive: true });
            return () => {
                clearTimeout(timer);
                observer.disconnect();
                window.removeEventListener('resize', updateCoords);
                window.removeEventListener('scroll', updateCoords);
            };
        }
    }, [isActive, updateCoords]);

    if (!isActive) return null;

    const nextStep = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            setIsActive(false);
        }
    };

    const prevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
    };

    // Calculate dynamic styles based on placement
    const getPopupStyle = (): React.CSSProperties => {
        if (isMobile) return {};

        const bW = 360; // Forced strict width
        const bH = popupRef.current?.offsetHeight || 250;
        const margin = 20;

        let top = 0;
        let left = 0;
        let transform = '';

        const vCenter = coords.top - window.scrollY + (coords.height / 2);
        const hCenter = coords.left + (coords.width / 2);

        switch (placement) {
            case "top":
                top = coords.top - window.scrollY - 20;
                left = hCenter - (bW / 2);
                transform = 'translateY(-100%)';
                break;
            case "bottom":
                top = coords.top - window.scrollY + coords.height + 20;
                left = hCenter - (bW / 2);
                break;
            case "left":
                top = vCenter - (bH / 2);
                left = coords.left - 20;
                transform = 'translateX(-100%)';
                break;
            case "right":
                top = vCenter - (bH / 2);
                left = coords.left + coords.width + 20;
                break;
        }

        // Viewport Clamping (Strict Safe Zones)
        return {
            top: Math.max(margin, Math.min(window.innerHeight - bH - margin, top)),
            left: Math.max(margin, Math.min(window.innerWidth - bW - margin, left)),
            transform,
            width: bW,
            maxWidth: bW
        };
    };

    // Calculate dynamic arrow position
    const getArrowStyle = (): React.CSSProperties => {
        if (placement === "mobile") return { display: 'none' };

        const bW = 360;
        const bH = popupRef.current?.offsetHeight || 250;
        const pStyle = getPopupStyle();
        const pLeft = typeof pStyle.left === 'number' ? pStyle.left : 0;
        const pTop = typeof pStyle.top === 'number' ? pStyle.top : 0;

        const hCenter = coords.left + (coords.width / 2);
        const vCenter = coords.top - window.scrollY + (coords.height / 2);

        // Arrow should point to element center relative to bubble
        let arrowTop: string | number = '50%';
        let arrowLeft: string | number = '50%';

        if (placement === "top" || placement === "bottom") {
            arrowLeft = Math.max(20, Math.min(bW - 20, hCenter - pLeft));
            if (placement === "top") arrowTop = '100%';
            else arrowTop = 0;
        } else {
            arrowTop = Math.max(20, Math.min(bH - 20, vCenter - pTop));
            if (placement === "left") arrowLeft = '100%';
            else arrowLeft = 0;
        }

        return {
            top: arrowTop,
            left: arrowLeft,
            transform: `translate(-50%, -50%) rotate(45deg)`,
            position: 'absolute'
        };
    };

    return (
        <div className="fixed inset-0 z-[100] pointer-events-none overflow-hidden h-[100dvh]">
            {/* Masked Overlay */}
            <svg
                className="absolute inset-0 w-full h-full pointer-events-auto cursor-pointer"
                onClick={() => setIsActive(false)}
            >
                <defs>
                    <mask id="tour-spotlight-mask">
                        <rect x="0" y="0" width="100%" height="100%" fill="white" />
                        <rect
                            x={coords.left - 8}
                            y={coords.top - 8 - window.scrollY}
                            width={coords.width + 16}
                            height={coords.height + 16}
                            rx="12"
                            fill="black"
                            className={`transition-all duration-500 ease-out ${isMobile ? 'animate-pulse' : ''}`}
                        />
                    </mask>
                </defs>
                <rect
                    x="0"
                    y="0"
                    width="100%"
                    height="100%"
                    fill="rgba(0, 0, 0, 0.7)"
                    mask="url(#tour-spotlight-mask)"
                    style={{ backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
                />
            </svg>

            {/* Smart Guided Bubble (Multi-Directional) */}
            <div
                ref={popupRef}
                className={`fixed pointer-events-auto transition-all duration-500 ease-out z-[102]
                    ${isMobile ? 'bottom-0 left-0 right-0 p-0' : ''}`}
                style={getPopupStyle()}
            >
                {/* Ultra Compact Glass Container */}
                <div className={`
                    bg-white/95 backdrop-blur-3xl p-5 border border-brand-navy-100 relative overflow-hidden group
                    ${isMobile ? 'rounded-t-[32px] pb-10 shadow-[0_-15px_40px_rgba(0,0,0,0.2)]' : 'rounded-[32px] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.2)]'}
                `}>
                    {/* Progress Indicator (Super Thin) */}
                    <div className="absolute top-0 right-0 left-0 h-0.5 bg-brand-navy-50/50">
                        <div
                            className="h-full bg-brand-navy-950 transition-all duration-700"
                            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                        />
                    </div>

                    <div className="relative space-y-5 text-right">
                        {/* Header Section */}
                        <div className="flex items-center justify-between">
                            <button
                                onClick={() => setIsActive(false)}
                                className="w-8 h-8 flex items-center justify-center hover:bg-brand-navy-50 rounded-lg transition-colors"
                            >
                                <X className="w-4 h-4 text-brand-navy-300" />
                            </button>
                            <div className="flex items-center gap-3">
                                <div className="text-left">
                                    <p className="text-[8px] font-black text-brand-navy-400 uppercase tracking-widest leading-none mb-0.5">خطوة</p>
                                    <p className="text-[11px] font-black text-brand-navy-950 leading-none">{currentStep + 1} / {steps.length}</p>
                                </div>
                                <div className="w-9 h-9 rounded-xl bg-brand-navy-950 flex items-center justify-center text-white shadow-lg rotate-2">
                                    <Sparkles className="w-4 h-4" />
                                </div>
                            </div>
                        </div>

                        {/* Content Area with Internal Scroll Fallback */}
                        <div className="space-y-2.5 max-h-[25vh] overflow-y-auto custom-scrollbar pe-1">
                            <div className="flex items-center justify-end gap-1.5 text-brand-navy-400">
                                <span className="text-[8px] font-black uppercase tracking-widest opacity-50">{steps[currentStep].target.replace('-', ' ')}</span>
                                <MapPin className="w-2.5 h-2.5" />
                            </div>
                            <h4 className="text-lg font-black text-brand-navy-950 tracking-tight leading-tight">
                                {steps[currentStep].title}
                            </h4>
                            <p className="text-brand-navy-600 text-[13px] leading-relaxed font-bold">
                                {steps[currentStep].content}
                            </p>
                        </div>

                        {/* Control Buttons (Mobile Optimized) */}
                        <div className="flex items-center justify-between pt-4 border-t border-brand-navy-100/60">
                            <div className="flex gap-3">
                                <button
                                    onClick={prevStep}
                                    disabled={currentStep === 0}
                                    className={`rounded-xl border border-brand-navy-100 flex items-center justify-center text-brand-navy-950 hover:bg-brand-navy-50 disabled:opacity-5 transition-all
                                        ${isMobile ? 'w-12 h-12' : 'w-9 h-9'}`}
                                >
                                    <ChevronRight className={isMobile ? "w-6 h-6" : "w-5 h-5"} />
                                </button>
                                <button
                                    onClick={nextStep}
                                    className={`rounded-xl bg-brand-navy-950 flex items-center justify-center text-white shadow-md hover:translate-y-[-1px] active:scale-95 transition-all flex items-center gap-2
                                        ${isMobile ? 'px-8 h-12' : 'px-5 h-9'}`}
                                >
                                    <span className={`font-black ${isMobile ? 'text-[14px]' : 'text-[12px]'}`}>
                                        {currentStep === steps.length - 1 ? "فهمت" : "التالي"}
                                    </span>
                                    <ChevronLeft className={isMobile ? "w-5 h-5" : "w-4 h-4"} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Intelligent Dynamic Indicator (Arrow) */}
                {!isMobile && (
                    <div
                        style={getArrowStyle()}
                        className={`w-4 h-4 border-white bg-white/95 transition-all duration-500 shadow-sm
                            ${placement === "top" ? 'border-r border-b' : ''}
                            ${placement === "bottom" ? 'border-l border-t' : ''}
                            ${placement === "left" ? 'border-t border-r' : ''}
                            ${placement === "right" ? 'border-b border-l' : ''}
                        `}
                    />
                )}
            </div>
        </div>
    );
}
