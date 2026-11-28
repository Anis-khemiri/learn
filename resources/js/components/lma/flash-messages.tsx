import { usePage } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { SharedProps } from '@/types/shared';

export function FlashMessages({ className }: { className?: string }) {
    const { flash } = usePage<SharedProps>().props;

    if (!flash?.success && !flash?.error) {
        return null;
    }

    return (
        <div className={className}>
            {flash.success && (
                <div
                    role="status"
                    className="flex items-start gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-100"
                >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span>{flash.success}</span>
                </div>
            )}
            {flash.error && (
                <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100"
                >
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span>{flash.error}</span>
                </div>
            )}
        </div>
    );
}
