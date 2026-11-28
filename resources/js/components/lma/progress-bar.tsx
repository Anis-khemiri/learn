import { cn } from '@/lib/utils';

export function ProgressBar({
    value,
    className,
    tone = 'teal',
}: {
    value: number;
    className?: string;
    tone?: 'teal' | 'gold' | 'rose';
}) {
    const safe = Math.max(0, Math.min(100, Math.round(value)));
    const tones = {
        teal: 'bg-teal-500',
        gold: 'bg-gold-400',
        rose: 'bg-rose-400',
    } as const;

    return (
        <div
            className={cn('h-2.5 w-full overflow-hidden rounded-full bg-muted', className)}
            role="progressbar"
            aria-valuenow={safe}
            aria-valuemin={0}
            aria-valuemax={100}
        >
            <div
                className={cn('h-full rounded-full transition-[width] duration-500', tones[tone])}
                style={{ width: `${safe}%` }}
            />
        </div>
    );
}
