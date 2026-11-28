import { router, usePage } from '@inertiajs/react';
import { Check, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types/shared';

const LABELS: Record<string, string> = {
    en: 'English',
    ar: 'العربية',
    fr: 'Français',
};

export function LocaleSwitcher({ className }: { className?: string }) {
    const { locale, locales } = usePage<SharedProps>().props;

    return (
        <div
            className={cn(
                'flex items-center gap-1 rounded-full border bg-card/80 p-1 text-xs font-semibold',
                className,
            )}
        >
            <Globe className="mx-1.5 size-3.5 text-muted-foreground" aria-hidden="true" />
            {locales.map((code) => (
                <button
                    key={code}
                    type="button"
                    onClick={() => router.get(`/locale/${code}`, {}, { preserveScroll: true })}
                    className={cn(
                        'flex items-center gap-1 rounded-full px-2.5 py-1 transition-colors',
                        code === locale
                            ? 'bg-teal-600 text-white'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                    aria-current={code === locale ? 'true' : undefined}
                >
                    {code === locale && <Check className="size-3" aria-hidden="true" />}
                    {LABELS[code] ?? code.toUpperCase()}
                </button>
            ))}
        </div>
    );
}
