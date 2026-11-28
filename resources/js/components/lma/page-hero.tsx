import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function PageHero({
    eyebrow,
    title,
    subtitle,
    children,
    className,
}: {
    eyebrow?: string;
    title: string;
    subtitle?: string;
    children?: ReactNode;
    className?: string;
}) {
    return (
        <header
            className={cn(
                'relative overflow-hidden border-b bg-gradient-to-b from-teal-50/80 via-background to-background dark:from-teal-950/40',
                className,
            )}
        >
            <div className="pattern-dots pointer-events-none absolute inset-0 text-teal-600/10" aria-hidden="true" />
            <div className="lma-container relative py-12 sm:py-16">
                {eyebrow && (
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-teal-700 dark:text-teal-300">
                        {eyebrow}
                    </p>
                )}
                <h1 className="max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                    {title}
                </h1>
                {subtitle && (
                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                        {subtitle}
                    </p>
                )}
                {children && <div className="mt-6">{children}</div>}
            </div>
        </header>
    );
}
