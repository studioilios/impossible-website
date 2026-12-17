import { site } from "@ia/lib/site";

const PlayIcon = () => (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M3.6 1.8c-.3.3-.5.8-.5 1.4v17.6c0 .6.2 1.1.5 1.4l.1.1 9.9-9.9v-.2L3.7 1.7l-.1.1z" />
        <path d="m16.9 15.7-3.3-3.3v-.2l3.3-3.3.1.1 3.9 2.2c1.1.6 1.1 1.7 0 2.3l-3.9 2.2h-.1z" />
        <path d="M17 15.6 13.6 12 3.6 22.2c.4.4 1 .4 1.7.1L17 15.6" />
        <path d="M17 8.4 5.3 1.7c-.7-.4-1.3-.3-1.7.1l10 10L17 8.4z" />
    </svg>
);

const AppleIcon = () => (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.8-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.3 1.2 9.7.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.5-1-2.5-3.8zM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4z" />
    </svg>
);

const StoreBadges = ({ dark = false }: { dark?: boolean }) => {
    const base =
        "inline-flex items-center gap-2.5 rounded-xl px-4 py-2.5 font-display text-left leading-none transition-colors";
    const live = dark ? "bg-white text-black hover:bg-neutral-200" : "bg-black text-white hover:bg-neutral-800";
    const soon = dark ? "border border-white/15 text-white/45" : "border border-black/15 text-neutral-400";

    return (
        <div className="flex flex-wrap items-center gap-3">
            <a href={site.links.playStore} target="_blank" rel="noopener noreferrer" className={`${base} ${live}`}>
                <PlayIcon />
                <span className="flex flex-col">
                    <span className="text-[9px] font-semibold uppercase tracking-widest opacity-70">Get it on</span>
                    <span className="mt-1 text-sm font-bold tracking-wide">Google Play</span>
                </span>
            </a>
            {site.links.appStore ? (
                <a href={site.links.appStore} target="_blank" rel="noopener noreferrer" className={`${base} ${live}`}>
                    <AppleIcon />
                    <span className="flex flex-col">
                        <span className="text-[9px] font-semibold uppercase tracking-widest opacity-70">Download on the</span>
                        <span className="mt-1 text-sm font-bold tracking-wide">App Store</span>
                    </span>
                </a>
            ) : (
                <span aria-disabled="true" className={`${base} ${soon} cursor-default`}>
                    <AppleIcon />
                    <span className="flex flex-col">
                        <span className="text-[9px] font-semibold uppercase tracking-widest">Coming soon</span>
                        <span className="mt-1 text-sm font-bold tracking-wide">App Store</span>
                    </span>
                </span>
            )}
        </div>
    );
};

export const LinkedInIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.5H3.6V9h3.5v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z" />
    </svg>
);

export default StoreBadges;
