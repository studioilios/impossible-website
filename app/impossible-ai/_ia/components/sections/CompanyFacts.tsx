import Link from "next/link";
import StoreBadges, { LinkedInIcon } from "@ia/components/StoreBadges";
import { partnerMailto, site } from "@ia/lib/site";

const facts = [
    { label: "Company", value: site.company },
    { label: "Based in", value: `${site.city}, ${site.country}` },
    { label: "Product", value: "AI fitness app for Android, with iOS coming soon" },
    { label: "Built for", value: "Everyday people, athletes, coaches and colleges" },
];

const CompanyFacts = () => {
    return (
        <section className="border-t border-black/10 bg-white px-6 py-14 sm:px-8 sm:py-20 lg:px-12 xl:px-16">
            <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:gap-16">
                <div>
                    <span className="inline-block bg-black px-2 py-1 font-mono text-[11px] font-semibold tracking-widest text-white">
                        THE COMPANY
                    </span>
                    <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-neutral-950 sm:text-5xl">
                        Built in <span className="font-serif italic font-normal text-primary">Bengaluru</span>
                    </h2>
                    <p className="mt-4 max-w-md font-sans text-sm leading-6 text-neutral-600 sm:text-base sm:leading-7">
                        Impossible AI is a small team building an AI coach that understands Indian bodies, food and
                        lifestyles. Most of our AI runs right on your phone, so it is fast
                        and private.
                    </p>
                    <div className="mt-8">
                        <StoreBadges />
                    </div>
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                        <a
                            href={site.links.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-full border-2 border-black/15 bg-white px-5 py-2.5 font-display text-xs font-bold uppercase tracking-widest text-neutral-800 transition-all hover:border-primary hover:text-primary"
                        >
                            <LinkedInIcon /> LinkedIn
                        </a>
                        <Link
                            href={site.routes.careers}
                            className="inline-flex items-center gap-2 rounded-full border-2 border-black/15 bg-white px-5 py-2.5 font-display text-xs font-bold uppercase tracking-widest text-neutral-800 transition-all hover:border-primary hover:text-primary"
                        >
                            Careers
                        </Link>
                        <a
                            href={partnerMailto}
                            className="inline-flex items-center gap-2 rounded-full border-2 border-black/15 bg-white px-5 py-2.5 font-display text-xs font-bold uppercase tracking-widest text-neutral-800 transition-all hover:border-primary hover:text-primary"
                        >
                            Partner With Us
                        </a>
                    </div>
                </div>
                <dl className="space-y-3">
                    {facts.map((f) => (
                        <div key={f.label} className="rounded-2xl border border-black/10 bg-neutral-50 p-5 shadow-sm">
                            <dt className="font-display text-xs font-semibold uppercase tracking-widest text-neutral-400">{f.label}</dt>
                            <dd className="mt-1.5 font-display text-lg font-bold text-neutral-950">{f.value}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
};

export default CompanyFacts;
