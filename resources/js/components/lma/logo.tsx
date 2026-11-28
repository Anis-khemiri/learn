import { Link } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types/shared';

export function Logo({
    className,
    compact = false,
}: {
    className?: string;
    compact?: boolean;
}) {
    const { brand, locale } = usePage<SharedProps>().props;
    const arabic = locale === 'ar';

    return (
        <Link
            href="/"
            className={cn('group flex items-center gap-3', className)}
            aria-label={brand.name}
        >
            <span className="relative grid size-11 shrink-0 place-items-center rounded-2xl bg-teal-600 text-white shadow-sm transition-transform group-hover:-rotate-3">
                <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
                    <path
                        d="M16 4.5c-4.4 0-7.6 3.2-7.6 7.4 0 2.6 1.2 4.6 3 5.9-1.8 1.2-3 3-3 5.2 0 1.4.5 2.7 1.4 3.8h12.4c.9-1.1 1.4-2.4 1.4-3.8 0-2.2-1.2-4-3-5.2 1.8-1.3 3-3.3 3-5.9 0-4.2-3.2-7.4-7.6-7.4Z"
                        fill="currentColor"
                        opacity=".22"
                    />
                    <path
                        d="M20.9 11.2a5 5 0 1 0-1.5 7.6 4.1 4.1 0 1 1 1.5-7.6Z"
                        fill="currentColor"
                    />
                    <circle cx="22.4" cy="10" r="1.35" fill="#d4a72c" />
                </svg>
            </span>
            {!compact && (
                <span className="flex flex-col leading-tight">
                    <span className="font-display text-[15px] font-extrabold tracking-tight">
                        {arabic ? brand.name_ar : brand.name}
                    </span>
                    <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                        {arabic ? 'Arabic-first learning' : 'أكاديمية المسلم الصغير'}
                    </span>
                </span>
            )}
        </Link>
    );
}
