import Link from "next/link";
import StoreBadges, { LinkedInIcon } from "@ia/components/StoreBadges";
import { partnerMailto, site } from "@ia/lib/site";

const productLinks = [
    { label: "AI Coach", href: "/impossible-ai/features" },
    { label: "Nutrition AI", href: "/impossible-ai/features" },
    { label: "Rewards", href: "/impossible-ai/rewards" },
    { label: "Athletes", href: "/impossible-ai/athletes" },
    { label: "Compare", href: "/impossible-ai/compare" },
    { label: "Pricing", href: "/impossible-ai/pricing" },
];

const companyLinks = [
    { label: "About", href: site.routes.about },
    { label: "Careers", href: site.routes.careers },
    { label: "Contact", href: site.routes.contact },
    { label: "Partner With Us", href: partnerMailto },
];

const helpLinks = [
    { label: "Support", href: site.routes.support },
    { label: "Privacy Policy", href: site.routes.privacy },
    { label: "Terms of Use", href: site.routes.terms },
    { label: "Delete Account", href: site.routes.deleteAccount },
];

const linkClass = "font-sans text-sm text-neutral-600 transition-colors hover:text-primary";

const Column = ({ title, links }: { title: string; links: { label: string; href: string }[] }) => (
    <div>
        <h4 className="font-display text-xs font-semibold uppercase tracking-widest text-neutral-400">{title}</h4>
        <ul className="mt-4 space-y-2.5">
            {links.map((l) => (
                <li key={l.label}>
                    {l.href.startsWith("/") ? (
                        <Link href={l.href} className={linkClass}>
                            {l.label}
                        </Link>
                    ) : (
                        <a href={l.href} className={linkClass}>
                            {l.label}
                        </a>
                    )}
                </li>
            ))}
        </ul>
    </div>
);

const Footer = () => {
    return (
        <footer className="relative overflow-hidden border-t border-black/10 bg-white px-6 pt-14 sm:px-8 lg:px-12 xl:px-16">
            <div className="mx-auto max-w-7xl">
                <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:grid-cols-5">
                    <div className="col-span-2 sm:col-span-3 lg:col-span-2">
                        <Link href="/impossible-ai" className="inline-flex items-center gap-2">
                            <svg className="h-4 w-4 text-primary" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M13 2 3 14h7l-1 8 11-14h-7l1-6z" />
                            </svg>
                            <span className="font-display text-xl font-bold tracking-widest text-neutral-950">Impossible AI</span>
                        </Link>
                        <p className="mt-3 max-w-sm font-sans text-sm leading-6 text-neutral-500">
                            India&apos;s first AI Multi-Agent Fitness Platform. Built for Indian lifestyles, powered by
                            world-class AI.
                        </p>
                        <div className="mt-5">
                            <StoreBadges />
                        </div>
                        <a
                            href={site.links.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Impossible AI on LinkedIn"
                            className="mt-5 inline-flex items-center gap-2 font-sans text-sm text-neutral-600 transition-colors hover:text-primary"
                        >
                            <LinkedInIcon /> LinkedIn
                        </a>
                    </div>

                    <Column title="Product" links={productLinks} />
                    <Column title="Company" links={companyLinks} />
                    <Column title="Help" links={helpLinks} />
                </div>

                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-black/10 pt-6 sm:flex-row">
                    <p className="font-sans text-xs text-neutral-400">
                        © {new Date().getFullYear()} {site.company.toUpperCase()} · MADE FOR INDIA
                    </p>
                    <div className="flex items-center gap-5 font-sans text-xs text-neutral-400">
                        <Link href={site.routes.privacy} className="transition-colors hover:text-primary">Privacy</Link>
                        <Link href={site.routes.terms} className="transition-colors hover:text-primary">Terms</Link>
                        <Link href={site.routes.support} className="transition-colors hover:text-primary">Support</Link>
                    </div>
                </div>
            </div>

            <p
                aria-hidden="true"
                className="mt-8 select-none overflow-hidden whitespace-nowrap text-center font-display text-[16vw] font-bold leading-[0.78] tracking-tighter text-neutral-100 sm:text-[11vw]"
            >
                IMPOSSIBLE AI
            </p>
        </footer>
    );
};

export default Footer;
