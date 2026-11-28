import { Link, router, usePage } from '@inertiajs/react';
import { Award, BookOpen, Home, LockKeyhole, LogOut, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { ChildAvatar } from '@/components/lma/child-avatar';
import { FlashMessages } from '@/components/lma/flash-messages';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types/shared';

const NAV = [
    { href: '/learn', label: 'الرئيسية', icon: Home, exact: true },
    { href: '/learn/badges', label: 'شاراتي', icon: Award },
    { href: '/learn/certificates', label: 'شهاداتي', icon: Sparkles },
];

export default function ChildLayout({ children }: { children: ReactNode }) {
    const { activeChild, auth } = usePage<SharedProps>().props;
    const url = usePage().url;

    return (
        <div className="min-h-screen bg-[linear-gradient(180deg,#effcf9_0%,#fdf8ec_100%)] dark:bg-background">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded-lg focus:bg-teal-600 focus:px-4 focus:py-2 focus:text-white"
            >
                تخطَّ إلى المحتوى
            </a>

            <header className="sticky top-0 z-40 border-b-2 border-teal-100 bg-white/90 backdrop-blur dark:border-teal-900 dark:bg-background/90">
                <div className="mx-auto flex h-20 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
                    <Link href="/learn" className="flex items-center gap-3">
                        <span className="grid size-12 place-items-center rounded-2xl bg-teal-600 text-2xl text-white shadow-sm">
                            🌙
                        </span>
                        <span className="hidden flex-col leading-tight sm:flex">
                            <span className="arabic-text text-base font-extrabold text-teal-800 dark:text-teal-200">
                                أكاديمية المسلم الصغير
                            </span>
                            <span className="text-[11px] font-semibold text-muted-foreground">وضع الطفل</span>
                        </span>
                    </Link>

                    <nav className="mx-auto flex items-center gap-1 rounded-2xl bg-teal-50 p-1.5 dark:bg-teal-950" aria-label="تنقل الطفل">
                        {NAV.map((item) => {
                            const active = item.exact ? url === item.href : url.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        'flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition-colors',
                                        active
                                            ? 'bg-white text-teal-800 shadow-sm dark:bg-teal-800 dark:text-white'
                                            : 'text-teal-700/70 hover:bg-white/70 hover:text-teal-800 dark:text-teal-200/70',
                                    )}
                                >
                                    <item.icon className="size-4" aria-hidden="true" />
                                    <span className="hidden sm:inline">{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2">
                        <div className="hidden items-center gap-2 rounded-2xl border-2 border-teal-100 bg-white px-3 py-1.5 sm:flex dark:border-teal-900 dark:bg-card">
                            <ChildAvatar avatarKey={activeChild?.avatar_key} size="sm" />
                            <span className="text-sm font-bold">{activeChild?.display_name ?? auth.user?.name}</span>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            className="rounded-xl border-teal-200 text-teal-700"
                            title="الخروج من وضع الطفل يتطلب كلمة مرور الوالد"
                            onClick={() => {
                                if (window.confirm('الخروج من وضع الطفل؟ سيُطلب من الوالد إدخال كلمة المرور.')) {
                                    router.post('/parent/kid-mode/exit', {}, { onSuccess: () => router.visit('/parent') });
                                }
                            }}
                        >
                            <LockKeyhole className="size-4" />
                            <span className="hidden sm:inline">خروج</span>
                        </Button>
                    </div>
                </div>
            </header>

            <main id="main" className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
                <FlashMessages className="mb-5" />
                {children}
            </main>

            <footer className="pb-8 text-center text-xs text-muted-foreground">
                <p className="arabic-text text-sm text-teal-800 dark:text-teal-300">
                    《وَ قُل رَّبِّ زِدْنِي عِلْمًا》
                </p>
                <p className="mt-2">لا توجد إعلانات ولا محادثات هنا — مكان آمن للتعلّم فقط.</p>
            </footer>
        </div>
    );
}
