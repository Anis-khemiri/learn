import { Link, usePage } from '@inertiajs/react';
import {
    BookOpenCheck,
    GraduationCap,
    LayoutDashboard,
    LogOut,
    Menu,
    ReceiptText,
    Settings,
    ShoppingBag,
    Users,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { FlashMessages } from '@/components/lma/flash-messages';
import { LocaleSwitcher } from '@/components/lma/locale-switcher';
import { Logo } from '@/components/lma/logo';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types/shared';

export default function ParentLayout({ children }: { children: React.ReactNode }) {
    const { t } = useI18n();
    const { auth, cartCount, activeChild } = usePage<SharedProps>().props;
    const [open, setOpen] = useState(false);
    const url = usePage().url;

    const nav = [
        { href: '/parent', label: t('parent.dashboard'), icon: LayoutDashboard },
        { href: '/parent/children', label: t('parent.childrenTitle'), icon: Users },
        { href: '/parent/courses', label: t('parent.coursesTitle'), icon: BookOpenCheck },
        { href: '/parent/orders', label: t('parent.ordersTitle'), icon: ReceiptText },
        { href: '/parent/certificates', label: t('parent.certificatesTitle'), icon: GraduationCap },
        { href: '/parent/settings', label: t('parent.settingsTitle'), icon: Settings },
    ];

    const isActive = (href: string) => url === href || (href !== '/parent' && url.startsWith(href));

    return (
        <div className="flex min-h-screen flex-col bg-muted/30">
            <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
                <div className="lma-container flex h-16 items-center gap-4">
                    <Logo />
                    <nav className="ms-4 hidden flex-1 items-center gap-1 md:flex" aria-label="Parent">
                        {nav.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                                    isActive(item.href)
                                        ? 'bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                )}
                            >
                                <item.icon className="size-4" aria-hidden="true" />
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="ms-auto flex items-center gap-2">
                        {activeChild && (
                            <Button asChild variant="outline" size="sm">
                                <Link href="/learn">{t('nav.kidMode')}</Link>
                            </Button>
                        )}
                        {cartCount > 0 && (
                            <Button asChild variant="outline" size="sm">
                                <Link href="/cart">
                                    <ShoppingBag className="size-4" />
                                    <span>{cartCount}</span>
                                </Link>
                            </Button>
                        )}
                        <LocaleSwitcher className="hidden lg:flex" />
                        <div className="hidden items-center gap-2 border-s ps-2 sm:flex">
                            <div className="text-end">
                                <p className="text-xs font-bold leading-tight">{auth.user?.name}</p>
                                <p className="text-[11px] text-muted-foreground">{auth.user?.email}</p>
                            </div>
                            <Button asChild variant="ghost" size="icon" aria-label={t('nav.logout')}>
                                <Link href="/logout" method="post" as="button">
                                    <LogOut className="size-4" />
                                </Link>
                            </Button>
                        </div>
                        <button
                            type="button"
                            className="grid size-9 place-items-center rounded-lg border md:hidden"
                            onClick={() => setOpen((value) => !value)}
                            aria-label="Toggle navigation"
                            aria-expanded={open}
                        >
                            {open ? <X className="size-4" /> : <Menu className="size-4" />}
                        </button>
                    </div>
                </div>

                {open && (
                    <nav className="lma-container grid gap-1 border-t py-3 md:hidden" aria-label="Parent mobile">
                        {nav.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setOpen(false)}
                                className={cn(
                                    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold',
                                    isActive(item.href) ? 'bg-teal-50 text-teal-800' : 'hover:bg-muted',
                                )}
                            >
                                <item.icon className="size-4" aria-hidden="true" />
                                {item.label}
                            </Link>
                        ))}
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-start text-sm font-semibold text-red-600 hover:bg-red-50"
                        >
                            <LogOut className="size-4" aria-hidden="true" />
                            {t('nav.logout')}
                        </Link>
                        <LocaleSwitcher className="mt-2 self-start" />
                    </nav>
                )}
            </header>

            <main className="flex-1">
                <div className="lma-container py-6 sm:py-8">
                    <FlashMessages className="mb-5" />
                    {children}
                </div>
            </main>
        </div>
    );
}
