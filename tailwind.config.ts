import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ["Cairo", "Inter", "system-ui", "sans-serif"],
                mono: ["Inter", "monospace"],
            },
            colors: {
                slate: {
                    950: "#0b0f1a",
                },
                brand: {
                    navy: {
                        50: "#f0f2fb",
                        100: "#e0e5f7",
                        200: "#c1cbed",
                        300: "#93a5df",
                        400: "#5f78ce",
                        500: "#1B3078", // Base
                        600: "#162762",
                        700: "#12204f",
                        800: "#0e183d",
                        900: "#0b122f",
                        950: "#070b1e",
                    },
                    blue: {
                        50: "#f1faff",
                        100: "#e2f2ff",
                        200: "#bee6ff",
                        300: "#84d3ff",
                        400: "#41bdff",
                        500: "#29ABE2", // Base
                        600: "#008ac7",
                        700: "#006e9f",
                        800: "#005c86",
                        900: "#004c6f",
                        950: "#00324d",
                    },
                    red: {
                        50: "#fdf3f3",
                        100: "#fbe6e7",
                        200: "#f7d0d1",
                        300: "#f1abb0",
                        400: "#e87a81",
                        500: "#C1272D", // Base
                        600: "#9b1e24",
                        700: "#81191e",
                        800: "#6b1519",
                        900: "#591115",
                        950: "#32080a",
                    },
                },
                latte: {
                    50: "#fdfaf7",
                    100: "#f7f0e8",
                    200: "#eddcc8",
                    300: "#dfc1a4",
                    400: "#cf9f7a",
                    500: "#bf7f56",
                    600: "#ab6644",
                    700: "#8e523a",
                    800: "#754534",
                    900: "#613b2e",
                    950: "#341e18",
                },
                coffee: {
                    50: "#f8f5f2",
                    100: "#eee6de",
                    200: "#d9ccbf",
                    300: "#bfa995",
                    400: "#a68265",
                    500: "#8c6246",
                    600: "#734b36",
                    700: "#5c3a2b",
                    800: "#452a21",
                    900: "#331f19",
                    950: "#1a0f0c",
                }
            },
            boxShadow: {
                'premium': '0 0 50px -12px rgba(0, 0, 0, 0.5)',
            },
            animation: {
                "pulse-glow": "pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                "fade-in": "fadeIn 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards",
                "slide-up": "slideUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards",
            },
            keyframes: {
                fadeIn: {
                    from: { opacity: "0" },
                    to: { opacity: "1" },
                },
                slideUp: {
                    from: { opacity: "0", transform: "translateY(20px)" },
                    to: { opacity: "1", transform: "translateY(0)" },
                },
                "pulse-glow": {
                    "0%, 100%": { opacity: "1" },
                    "50%": { opacity: "0.5" },
                },
            },
        },
    },
    plugins: [require("tailwindcss-animate")],
};
export default config;
