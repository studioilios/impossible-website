"use client";

import { motion } from "framer-motion";

type Props = {
    tag: string;
    title: string;
    highlight: string;
    body: string;
    children?: React.ReactNode;
};

const PageIntro = ({ tag, title, highlight, body, children }: Props) => {
    return (
        <section className="relative overflow-hidden bg-black px-6 pb-16 pt-16 sm:px-8 sm:pb-20 sm:pt-24 lg:px-12 xl:px-16">
            <div className="pointer-events-none absolute -right-40 top-10 aspect-square w-[520px] rounded-full border-2 border-primary/25" />
            <div className="relative mx-auto max-w-7xl">
                <motion.span
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="inline-block bg-white px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-black"
                >
                    {tag}
                </motion.span>
                <motion.h1
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.05 }}
                    className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl"
                >
                    {title} <span className="font-serif italic font-normal text-primary">{highlight}</span>
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.1 }}
                    className="mt-5 max-w-2xl font-sans text-sm leading-7 text-white/60 sm:text-base"
                >
                    {body}
                </motion.p>
                {children}
            </div>
        </section>
    );
};

export default PageIntro;
