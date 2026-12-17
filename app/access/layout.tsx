import type { Metadata } from "next";
import { Rajdhani } from "next/font/google";

const rajdhani = Rajdhani({
    variable: "--font-display",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
    title: "Access",
    robots: { index: false, follow: false },
};

export default function AccessLayout({ children }: { children: React.ReactNode }) {
    return <div className={`${rajdhani.variable} min-h-screen bg-black text-white`}>{children}</div>;
}
