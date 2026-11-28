import { useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

export function ConfirmAction({
    action,
    method = 'delete',
    message,
    children,
    variant = 'destructive',
    size = 'sm',
    className,
}: {
    action: string;
    method?: 'delete' | 'post' | 'patch';
    message: string;
    children: ReactNode;
    variant?: 'destructive' | 'outline' | 'ghost';
    size?: 'sm' | 'default' | 'lg';
    className?: string;
}) {
    const form = useForm({});

    return (
        <Button
            type="button"
            variant={variant}
            size={size}
            className={className}
            onClick={() => {
                if (window.confirm(message)) {
                    if (method === 'delete') {
                        form.delete(action, { preserveScroll: true });
                    } else {
                        form[method](action, { preserveScroll: true });
                    }
                }
            }}
        >
            {children}
        </Button>
    );
}
