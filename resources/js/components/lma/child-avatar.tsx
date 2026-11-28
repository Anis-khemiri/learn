import { cn } from '@/lib/utils';

const AVATARS: Record<string, { emoji: string; tone: string }> = {
    adam: { emoji: '🧒', tone: 'bg-sky-100 text-sky-900 dark:bg-sky-950' },
    maryam: { emoji: '👧', tone: 'bg-rose-100 text-rose-900 dark:bg-rose-950' },
    teacher: { emoji: '🧕', tone: 'bg-teal-100 text-teal-900 dark:bg-teal-950' },
    cat: { emoji: '🐱', tone: 'bg-amber-100 text-amber-900 dark:bg-amber-950' },
    star: { emoji: '⭐', tone: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-950' },
};

export function ChildAvatar({
    avatarKey,
    size = 'md',
    className,
}: {
    avatarKey?: string | null;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}) {
    const avatar = AVATARS[avatarKey ?? 'adam'] ?? AVATARS.adam;
    const sizes = {
        sm: 'size-8 text-lg',
        md: 'size-11 text-2xl',
        lg: 'size-16 text-4xl',
    } as const;

    return (
        <span
            className={cn(
                'grid shrink-0 place-items-center rounded-full ring-2 ring-white/70 dark:ring-white/10',
                avatar.tone,
                sizes[size],
                className,
            )}
            aria-hidden="true"
        >
            {avatar.emoji}
        </span>
    );
}
