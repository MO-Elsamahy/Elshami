export function normalizeArabic(text: string): string {
    if (!text) return "";
    return text
        .replace(/[أإآا]/g, "ا")
        .replace(/[ةه]/g, "ه")
        .replace(/[ىي]/g, "ي")
        .replace(/[ؤئ]/g, "ء")
        .replace(/[\u064B-\u0652]/g, "") // Remove harakat
        .toLowerCase()
        .trim();
}

/**
 * Checks if a name matches a search query using flexible keyword matching
 */
export function flexibleMatch(name: string, query: string): boolean {
    const normalizedName = normalizeArabic(name);
    const normalizedQuery = normalizeArabic(query);
    
    if (!normalizedQuery) return true;
    
    // Split query into keywords and check if all keywords exist in the name
    const keywords = normalizedQuery.split(/\s+/).filter(k => k.length > 0);
    return keywords.every(kw => normalizedName.includes(kw));
}
