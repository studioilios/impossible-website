import type { Metadata } from "next";
import SiteHeader from "@ia/components/SiteHeader";
import PageIntro from "@ia/components/sections/PageIntro";
import ContactChannels from "@ia/components/sections/ContactChannels";
import ContactForm from "@ia/components/ContactForm";
import Footer from "@ia/components/Footer";
import { site } from "@ia/lib/site";

export const metadata: Metadata = {
    title: "Contact",
    description: "Contact Impossible AI for support, partnerships and careers.",
};

export default function ContactPage() {
    return (
        <main className="bg-black">
            <SiteHeader />
            <PageIntro
                tag="Contact"
                title="Talk to"
                highlight="Us"
                body={`Questions, partnerships or feedback. Our team is based in ${site.city} and replies ${site.responseTime}.`}
            >
                <ContactChannels />
            </PageIntro>
            <section id="message" className="scroll-mt-24 border-t border-black/10 bg-white px-6 py-14 sm:px-8 sm:py-20 lg:px-12 xl:px-16">
                <div className="mx-auto max-w-3xl">
                    <div className="text-center">
                        <span className="inline-block bg-black px-2 py-1 font-mono text-[11px] font-semibold tracking-widest text-white">
                            MESSAGE
                        </span>
                        <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-neutral-950 sm:text-5xl">
                            Send a <span className="font-serif italic font-normal text-primary">Message</span>
                        </h2>
                    </div>
                    <ContactForm />
                </div>
            </section>
            <Footer />
        </main>
    );
}
