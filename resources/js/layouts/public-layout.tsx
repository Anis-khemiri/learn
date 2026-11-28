import { Link, usePage } from '@inertiajs/react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { FlashMessages } from '@/components/lma/flash-messages';
import { LocaleSwitcher } from '@/components/lma/locale-switcher';
import { Logo } from '@/components/lma/logo';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types/shared';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
    const { t } = useI18n();
    const { auth, cartCount, brand } = usePage<SharedProps>().props;
    const [open, setOpen] = useState(false);

    const nav = [
        { href: '/courses', label: t('nav.courses') },
        { href: '/pricing', label: t('nav.pricing') },
        { href: '/free-lessons', label: t('nav.freeLessons') },
        { href: '/method', label: t('nav.method') },
        { href: '/about', label: t('nav.about') },
        { href: '/blog', label: t('nav.blog') },
        { href: '/faq', label: t('nav.faq') },
        { href: '/contact', label: t('nav.contact') },
    ];

    return (
        <div className="flex min-h-screen flex-col">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded-lg focus:bg-teal-600 focus:px-4 focus:py-2 focus:text-white"
            >
                Skip to content
            </a>

            <div className="bg-teal-800 px-4 py-1.5 text-center text-[11px] font-semibold tracking-wide text-teal-50">
                {t('home.trustArabic')} · {t('home.trustNoAds')}
            </div>

            <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
                <div className="lma-container flex h-16 items-center gap-4">
                    <Logo />

                    <nav className="ms-4 hidden flex-1 items-center gap-1 lg:flex" aria-label="Main">
                        {nav.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="ms-auto flex items-center gap-2">
                        <LocaleSwitcher className="hidden md:flex" />

                        {auth.user ? (
                            <>
                                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                                    <Link href="/dashboard">{t('nav.dashboard')}</Link>
                                </Button>
                                {cartCount > 0 && (
                                    <Button asChild variant="outline" size="sm">
                                        <Link href="/cart">
                                            <ShoppingBag className="size-4" />
                                            <span>{cartCount}</span>
                                        </Link>
                                    </Button>
                                )}
                            </>
                        ) : (
                            <>
                                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                                    <Link href="/login">{t('nav.login')}</Link>
                                </Button>
                                <Button asChild size="sm" className="hidden sm:inline-flex">
                                    <Link href="/register">{t('nav.register')}</Link>
                                </Button>
                            </>
                        )}

                        <button
                            type="button"
                            className="grid size-9 place-items-center rounded-lg border lg:hidden"
                            onClick={() => setOpen((value) => !value)}
                            aria-label="Toggle navigation"
                            aria-expanded={open}
                        >
                            {open ? <X className="size-4" /> : <Menu className="size-4" />}
                        </button>
                    </div>
                </div>

                {open && (
                    <div className="border-t bg-background lg:hidden">
                        <nav className="lma-container grid gap-1 py-3" aria-label="Mobile">
                            {nav.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setOpen(false)}
                                    className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted"
                                >
                                    {item.label}
                                </Link>
                            ))}
                            <div className="mt-2 flex items-center gap-2 border-t pt-3">
                                {auth.user ? (
                                    <Button asChild className="flex-1">
                                        <Link href="/dashboard">{t('nav.dashboard')}</Link>
                                    </Button>
                                ) : (
                                    <>
                                        <Button asChild variant="outline" className="flex-1">
                                            <Link href="/login">{t('nav.login')}</Link>
                                        </Button>
                                        <Button asChild className="flex-1">
                                            <Link href="/register">{t('nav.register')}</Link>
                                        </Button>
                                    </>
                                )}
                            </div>
                            <LocaleSwitcher className="mt-2 self-start md:hidden" />
                        </nav>
                    </div>
                )}
            </header>

            <main id="main" className="flex-1">
                <FlashMessages className="lma-container pt-4" />
                {children}
            </main>

            <footer className="mt-16 border-t bg-muted/40">
                <div className="lma-container grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-3">
                        <Logo />
                        <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                            {t('home.subtitle')}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {t('contact.support')}:{' '}
                            <a className="font-semibold text-teal-700" href={`mailto:${brand.support_email}`}>
                                {brand.support_email}
                            </a>
                        </p>
                    </div>

                    <FooterColumn
                        title={t('nav.courses')}
                        links={[
                            { href: '/courses', label: t('nav.courses') },
                            { href: '/pricing', label: t('nav.pricing') },
                            { href: '/free-lessons', label: t('nav.freeLessons') },
                            { href: '/courses/age/little-explorers', label: '3–5' },
                            { href: '/courses/age/young-learners', label: '6–8' },
                            { href: '/courses/age/growing-minds', label: '9–12' },
                        ]}
                    />
                    <FooterColumn
                        title={t('nav.about')}
                        links={[
                            { href: '/about', label: t('nav.about') },
                            { href: '/method', label: t('nav.method') },
                            { href: '/blog', label: t('nav.blog') },
                            { href: '/faq', label: t('nav.faq') },
                            { href: '/contact', label: t('nav.contact') },
                        ]}
                    />
                    <FooterColumn
                        title={t('legal.privacy')}
                        links={[
                            { href: '/privacy', label: t('legal.privacy') },
                            { href: '/terms', label: t('legal.terms') },
                            { href: '/refunds', label: t('legal.refunds') },
                            { href: '/certificates/verify', label: t('verify.title') },
                        ]}
                    />
                </div>

                <div className="border-t py-5">
                    <div className="lma-container flex flex-col items-center justify-between gap-2 text-xs text-muted-foreground sm:flex-row">
                        <p>
                            © {new Date().getFullYear()} {brand.name}. All rights reserved.
                        </p>
                        <p className="arabic-text text-sm text-teal-800 dark:text-teal-300">
                            {brand.name_ar}
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function FooterColumn({
    title,
    links,
}: {
    title: string;
    links: Array<{ href: string; label: string }>;
}) {
    return (
        <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide">{title}</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
                {links.map((link) => (
                    <li key={`${title}-${link.href}`}>
                        <Link href={link.href} className="transition-colors hover:text-teal-700">
                            {link.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export function PublicSection({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return <section className={cn('lma-container py-12 sm:py-16', className)}>{children}</section>;
}
