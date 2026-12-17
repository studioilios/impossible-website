export const site = {
    appName: "Impossible AI",
    company: "Impossible AI",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    supportEmail: "test.impossibleai@gmail.com",
    privacyEmail: "test.impossibleai@gmail.com",
    partnerEmail: "design@studioilios.org",
    country: "India",
    city: "Bengaluru",
    responseTime: "within 48 hours",
    effectiveDate: "November 8, 2026",
    links: {
        linkedin: "https://www.linkedin.com/company/impossible-ai/",
        playStore: "https://play.google.com/store/apps/details?id=com.ilios.fitdash",
        appStore: "",
    },
    routes: {
        home: "/impossible-ai",
        about: "/impossible-ai/about",
        careers: "/impossible-ai/careers",
        contact: "/impossible-ai/contact",
        support: "/impossible-ai/support",
        privacy: "/impossible-ai/privacy",
        terms: "/impossible-ai/terms",
        deleteAccount: "/impossible-ai/support#delete-account",
    },
};

export const partnerMailto = `mailto:${site.partnerEmail}?subject=${encodeURIComponent("Partnership with Impossible AI")}`;
