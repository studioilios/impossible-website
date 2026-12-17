import type { Metadata } from "next";
import SiteHeader from "@ia/components/SiteHeader";
import PageIntro from "@ia/components/sections/PageIntro";
import CareersForm from "@ia/components/sections/CareersForm";
import Footer from "@ia/components/Footer";

export const metadata: Metadata = {
    title: "Careers",
    description: "Work with Impossible AI. Share your profile and we will reach out when a role fits.",
};

export default function CareersPage() {
    return (
        <main className="bg-black">
            <SiteHeader />
            <PageIntro
                tag="Careers"
                title="Build the"
                highlight="Impossible"
                body="We have no open roles right now. We still want to hear from builders who love AI, mobile, design or sport. Share your profile and we will reach out when something fits."
            />
            <section className="border-t border-black/10 bg-white px-6 py-14 sm:px-8 sm:py-20 lg:px-12 xl:px-16">
                <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
                    <div className="lg:sticky lg:top-24 lg:self-start">
                        <span className="inline-block bg-black px-2 py-1 font-mono text-[11px] font-semibold tracking-widest text-white">
                            OPEN ROLES
                        </span>
                        <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-neutral-950 sm:text-5xl">
                            None <span className="font-serif italic font-normal text-primary">Right Now</span>
                        </h2>
                        <p className="mt-4 max-w-sm font-sans text-sm leading-6 text-neutral-600 sm:text-base sm:leading-7">
                            New roles show up here first. Until then, send us your profile. We read every one.
                        </p>
                    </div>
                    <CareersForm />
                </div>
            </section>
            <Footer />
        </main>
    );
}
