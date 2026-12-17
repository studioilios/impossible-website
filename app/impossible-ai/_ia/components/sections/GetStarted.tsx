"use client";

import { motion } from "framer-motion";
import { partnerMailto, site } from "@ia/lib/site";

const ctas = [
    { label: "Download on Android", href: site.links.playStore, primary: true, external: true },
    { label: "Become a Partner", href: partnerMailto, primary: false, external: false },
    { label: "Contact Us", href: site.routes.contact, primary: false, external: false },
];

const GetStarted = () => {
    return (
        <section className="relative overflow-hidden border-t border-black/10 bg-[#e9e9e6] px-6 py-16 sm:px-8 sm:py-20 lg:px-12 xl:px-16">
            <div className="pointer-events-none absolute inset-0 bg-grid-light opacity-50" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[60vw] min-w-[420px] max-w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary/40" />

            <div className="relative mx-auto max-w-4xl text-center">
                <motion.span
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="inline-block bg-black px-2 py-1 font-mono text-[11px] font-semibold tracking-widest text-white"
                >
                    Get Started
                </motion.span>

                <motion.h2
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55, delay: 0.05 }}
                    className="mt-4 font-display text-4xl font-bold tracking-tight text-neutral-950 sm:text-6xl"
                >
                    Ready to Transform
                    <br />
                    Your <span className="font-serif italic font-normal text-primary">Fitness Journey?</span>
                </motion.h2>

                <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55, delay: 0.1 }}
                    className="mx-auto mt-5 max-w-xl font-sans text-sm leading-6 text-neutral-600 sm:text-base"
                >
                    Experience AI-powered coaching, nutrition, rewards, community, and athlete opportunities — all in one
                    app built for India.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55, delay: 0.15 }}
                    className="mt-9 flex flex-wrap items-center justify-center gap-3 sm:mt-10"
                >
                    {ctas.map((c) =>
                        c.primary ? (
                            <a
                                key={c.label}
                                href={c.href}
                                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                                className="inline-flex items-center justify-center rounded-full border-2 border-transparent bg-black px-6 py-3 font-display text-xs font-bold uppercase tracking-widest text-white shadow-sm transition-all hover:bg-neutral-800"
                            >
                                {c.label}
                            </a>
                        ) : (
                            <a
                                key={c.label}
                                href={c.href}
                                className="inline-flex items-center justify-center rounded-full border-2 border-black/15 bg-white px-6 py-3 font-display text-xs font-bold uppercase tracking-widest text-neutral-800 transition-all hover:border-primary hover:text-primary"
                            >
                                {c.label}
                            </a>
                        )
                    )}
                    {site.links.appStore ? (
                        <a
                            href={site.links.appStore}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center rounded-full border-2 border-black/15 bg-white px-6 py-3 font-display text-xs font-bold uppercase tracking-widest text-neutral-800 transition-all hover:border-primary hover:text-primary"
                        >
                            Download on iOS
                        </a>
                    ) : (
                        <span
                            aria-disabled="true"
                            className="inline-flex cursor-default items-center justify-center rounded-full border-2 border-dashed border-black/15 bg-white/60 px-6 py-3 font-display text-xs font-bold uppercase tracking-widest text-neutral-400"
                        >
                            iOS Coming Soon
                        </span>
                    )}
                </motion.div>
            </div>
        </section>
    );
};

export default GetStarted;
