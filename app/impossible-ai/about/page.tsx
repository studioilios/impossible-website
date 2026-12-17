import type { Metadata } from "next";
import SiteHeader from "@ia/components/SiteHeader";
import PageIntro from "@ia/components/sections/PageIntro";
import About from "@ia/components/sections/About";
import Vision from "@ia/components/sections/Vision";
import CompanyFacts from "@ia/components/sections/CompanyFacts";
import Footer from "@ia/components/Footer";

export const metadata: Metadata = {
    title: "About",
    description: "Impossible AI is building an AI fitness coach for India, from Bengaluru.",
};

export default function AboutPage() {
    return (
        <main className="bg-black">
            <SiteHeader />
            <PageIntro
                tag="About"
                title="Fitness That Fits"
                highlight="Real Life"
                body="We build an AI coach, nutrition guide and rewards system made for Indian bodies, Indian food and Indian schedules. One app, for everyone from first workout to competition day."
            />
            <About />
            <CompanyFacts />
            <Vision />
            <Footer />
        </main>
    );
}
