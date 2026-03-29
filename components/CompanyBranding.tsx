"use client";

import { useState, useEffect } from "react";

interface GistConfig {
    name: string;
    url: string;
}

export default function CompanyBranding() {
    const [config, setConfig] = useState<GistConfig>({
        name: "MZ for Tech Solutions",
        url: "https://mz.ezzio.me/"
    });

    useEffect(() => {
        async function fetchConfig() {
            try {
                // Fetching from the raw gist URL to get the JSON directly
                const gistRawUrl = "https://gist.githubusercontent.com/MO-Elsamahy/635085ad6b6be9a65a5a64a05e6bee74/raw";
                const response = await fetch(gistRawUrl);
                if (response.ok) {
                    const data = await response.json();
                    if (data.name && data.url) {
                        setConfig(data);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch company branding config:", error);
            }
        }
        fetchConfig();
    }, []);

    return (
        <div className="flex flex-col md:flex-row items-center gap-2 text-right md:text-left">
            <p className="text-[10px] font-black text-brand-navy-400 uppercase tracking-widest leading-none mb-1 md:mb-0">تم التطوير بواسطة</p>
            <a
                href={config.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-black text-brand-navy-600 bg-brand-navy-50 px-3 py-1 rounded-lg border border-brand-navy-100 hover:bg-brand-navy-100 transition-colors"
            >
                {config.name}
            </a>
        </div>
    );
}
