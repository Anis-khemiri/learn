import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function StatCard({
    label,
    value,
    icon: Icon,
    hint,
    tone = 'teal',
}: {
    label: string;
    value: string | number;
    icon?: LucideIcon;
    hint?: string;
    tone?: 'teal' | 'gold' | 'sky' | 'rose';
}) {
    const tones = {
        teal: 'bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-200',
        gold: 'bg-gold-50 text-gold-700 dark:bg-gold-900/40 dark:text-gold-200',
        sky: 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-200',
        rose: 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-200',
    } as const;

    return (
        <div className="flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm">
            {Icon && (
                <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl', tones[tone])}>
                    <Icon className="size-5" aria-hidden="true" />
                </span>
            )}
            <div className="min-w-0">
                <p className="truncate text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {label}
                </p>
                <p className="font-display text-2xl font-extrabold leading-tight">{value}</p>
                {hint && <p className="truncate text-xs text-muted-foreground">{hint}</p>}
            </div>
        </div>
    );
}
