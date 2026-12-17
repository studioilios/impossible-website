"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { partnerMailto, site } from "@ia/lib/site";

const channels = [
    {
        title: "Support",
        body: `Help with your account, workouts, rewards or privacy. A real person replies ${site.responseTime}.`,
        cta: site.supportEmail,
        href: `mailto:${site.supportEmail}`,
        external: false,
    },
    {
        title: "Partner With Us",
        body: "Gyms, colleges, brands, coaches and clubs. Tell us what you have in mind.",
        cta: site.partnerEmail,
        href: partnerMailto,
        external: false,
    },
    {
        title: "Careers",
        body: "No open roles right now, but we would love to see your profile.",
        cta: "Share your profile",
        href: site.routes.careers,
        external: false,
    },
    {
        title: "LinkedIn",
        body: "Follow Impossible AI for product news and updates.",
        cta: "Follow us",
        href: site.links.linkedin,
        external: true,
    },
];

const ContactChannels = () => {
    return (
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {channels.map((c, i) => {
                const className =
                    "group block h-full rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent p-6 transition-colors hover:border-primary/40";
                const inner = (
                    <>
                        <h3 className="font-display text-lg font-bold text-white">{c.title}</h3>
                        <p className="mt-2 font-sans text-sm leading-6 text-white/55">{c.body}</p>
                        <p className="mt-5 break-all font-display text-xs font-bold uppercase tracking-widest text-primary">{c.cta}</p>
                    </>
                );
                return (
                    <motion.div
                        key={c.title}
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.15 + i * 0.08 }}
                    >
                        {c.href.startsWith("/") ? (
                            <Link href={c.href} className={className}>
                                {inner}
                            </Link>
                        ) : (
                            <a
                                href={c.href}
                                className={className}
                                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                            >
                                {inner}
                            </a>
                        )}
                    </motion.div>
                );
            })}
        </div>
    );
};

export default ContactChannels;
