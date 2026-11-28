import { cn } from '@/lib/utils';

const TONES: Record<string, string> = {
    published: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-100',
    paid: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-100',
    approved: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-100',
    active: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-100',
    graded: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-100',
    passed: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-100',
    draft: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
    pending: 'bg-gold-100 text-gold-800 dark:bg-gold-900/60 dark:text-gold-100',
    in_review: 'bg-gold-100 text-gold-800 dark:bg-gold-900/60 dark:text-gold-100',
    in_progress: 'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-100',
    submitted: 'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-100',
    changes_requested: 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-100',
    failed: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-100',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-100',
    cancelled: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-100',
    refunded: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-100',
    partially_refunded: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-100',
    archived: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
    paused: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize',
                TONES[status] ?? 'bg-muted text-muted-foreground',
            )}
        >
            {label ?? status.replaceAll('_', ' ')}
        </span>
    );
}
