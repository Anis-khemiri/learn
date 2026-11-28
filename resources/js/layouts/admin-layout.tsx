import { Link, usePage } from '@inertiajs/react';
import {
    Award,
    BookOpen,
    ClipboardCheck,
    LayoutDashboard,
    LogOut,
    Menu,
    ReceiptText,
    Settings,
    ShieldCheck,
    Tags,
    Users,
    X,
    ChartNoAxesCombined,
    ScrollText,
    ShoppingBag,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { FlashMessages } from '@/components/lma/flash-messages';
import { Logo } from '@/components/lma/logo';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types/shared';

const NAV = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/admin/courses', label: 'Courses', icon: BookOpen },
    { href: '/admin/reviews', label: 'Content reviews', icon: ClipboardCheck },
    { href: '/admin/products', label: 'Products', icon: ShoppingBag },
    { href: '/admin/coupons', label: 'Coupons', icon: Tags },
    { href: '/admin/orders', label: 'Orders', icon: ReceiptText },
    { href: '/admin/parents', label: 'Parents', icon: Users },
    { href: '/admin/children', label: 'Children', icon: ShieldCheck },
    { href: '/admin/certificates', label: 'Certificates', icon: Award },
    { href: '/admin/reports', label: 'Reports', icon: ChartNoAxesCombined },
    { href: '/admin/audit', label: 'Audit log', icon: ScrollText },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
    const { auth } = usePage<SharedProps>().props;
    const url = usePage().url;
    const [open, setOpen] = useState(false);
    const isActive = (href: string) =>
        href === '/admin' ? url === '/admin' || url === '/admin/' : url.startsWith(href);

    const links = (
        <nav className="space-y-1" aria-label="Admin">
            {NAV.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                        isActive(item.href)
                            ? 'bg-teal-600 text-white shadow-sm'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white',
                    )}
                >
                    <item.icon className="size-4 shrink-0" aria-hidden="true" />
                    {item.label}
                </Link>
            ))}
        </nav>
    );

    return (
        <div className="flex min-h-screen bg-muted/30">
            <aside className="fixed inset-y-0 start-0 z-50 hidden w-64 flex-col bg-slate-900 px-4 py-5 lg:flex">
                <div className="px-2">
                    <Logo className="[&_span:last-child]:text-white [&_span:last-child_span]:text-slate-400" />
                </div>
                <p className="mt-4 border-t border-white/10 pt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                    Administration
                </p>
                <div className="mt-3 flex-1 overflow-y-auto">{links}</div>
                <Link
                    href="/logout"
                    method="post"
                    as="button"
                    className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-300 hover:bg-red-500/20 hover:text-red-200"
                >
                    <LogOut className="size-4" /> Sign out
                </Link>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col lg:ps-64">
                <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur sm:px-6">
                    <button
                        type="button"
                        className="grid size-9 place-items-center rounded-lg border lg:hidden"
                        onClick={() => setOpen((value) => !value)}
                        aria-label="Toggle navigation"
                        aria-expanded={open}
                    >
                        {open ? <X className="size-4" /> : <Menu className="size-4" />}
                    </button>
                    <div className="flex-1">
                        <p className="text-sm font-bold">Admin console</p>
                        <p className="text-[11px] text-muted-foreground">{auth.user?.email}</p>
                    </div>
                    <Button asChild variant="outline" size="sm">
                        <Link href="/">View site</Link>
                    </Button>
                </header>

                {open && (
                    <div className="fixed inset-0 z-40 bg-slate-900/95 p-5 pt-20 lg:hidden">
                        {links}
                        <Link href="/logout" method="post" as="button" className="mt-4 block px-3 py-2 text-sm font-semibold text-red-300">
                            Sign out
                        </Link>
                    </div>
                )}

                <main className="flex-1 p-4 sm:p-6 lg:p-8">
                    <FlashMessages className="mb-5" />
                    {children}
                </main>
            </div>
        </div>
    );
}
