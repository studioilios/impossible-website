import Link from "next/link";

export default function NotFound() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-center">
            <span className="inline-block bg-white px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-black">
                404
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-6xl">
                Page Not <span className="font-serif italic font-normal text-primary">Found</span>
            </h1>
            <p className="mt-4 max-w-md font-sans text-sm leading-6 text-white/60">
                This page does not exist or has moved.
            </p>
            <Link
                href="/impossible-ai"
                className="mt-8 inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-widest text-black transition-colors hover:bg-neutral-200"
            >
                Back to Home
            </Link>
        </main>
    );
}
