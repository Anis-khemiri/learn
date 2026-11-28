import { Card, CardContent } from '@/components/ui/card';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({
    title,
    description,
    icon: Icon,
    action,
}: {
    title: string;
    description?: string;
    icon?: LucideIcon;
    action?: ReactNode;
}) {
    return (
        <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                {Icon && (
                    <span className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
                        <Icon className="size-7" aria-hidden="true" />
                    </span>
                )}
                <p className="text-base font-bold">{title}</p>
                {description && (
                    <p className="max-w-md text-sm text-muted-foreground">{description}</p>
                )}
                {action}
            </CardContent>
        </Card>
    );
}
