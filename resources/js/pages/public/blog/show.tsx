import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type Post = {
    slug: string;
    title: string | null;
    excerpt: string | null;
    body: string | null;
    published_at: string | null;
    cover: string | null;
};

type PageProps = {
    post: Post;
};

export default function BlogShow({ post }: PageProps) {
    const { t, locale } = useI18n();
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const dateFormatter = new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    return (
        <>
            <Head title={post.title ?? t('blog.title')} />

            <header className="relative overflow-hidden border-b bg-gradient-to-b from-teal-50/80 via-background to-background dark:from-teal-950/40">
                <div className="pattern-dots pointer-events-none absolute inset-0 text-teal-600/10" aria-hidden="true" />
                <div className="lma-container relative py-12 sm:py-16">
                    <Button asChild variant="ghost" size="sm" className="-ms-3 mb-6">
                        <Link href="/blog">
                            <ArrowLeft className="size-4 rtl-flip" aria-hidden="true" />
                            {t('blog.backToBlog')}
                        </Link>
                    </Button>
                    {post.published_at && (
                        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-teal-700 dark:text-teal-300">
                            <CalendarDays className="size-3.5" aria-hidden="true" />
                            {dateFormatter.format(new Date(`${post.published_at}T00:00:00`))}
                        </p>
                    )}
                    <h1 className={cn('mt-4 max-w-3xl font-display text-3xl font-extrabold leading-snug sm:text-4xl lg:text-5xl', arabic)}>
                        {post.title ?? t('common.unknown')}
                    </h1>
                    {post.excerpt && (
                        <p className={cn('mt-5 max-w-2xl text-base leading-loose text-muted-foreground sm:text-lg', arabic)}>
                            {post.excerpt}
                        </p>
                    )}
                </div>
            </header>

            <div className="lma-container grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_260px]">
                <article className="min-w-0">
                    {post.cover && (
                        <img
                            src={post.cover}
                            alt=""
                            className="mb-10 aspect-[16/8] w-full rounded-2xl object-cover shadow-sm"
                        />
                    )}
                    <div className={cn('whitespace-pre-line text-[15px] leading-loose text-foreground/90 sm:text-base', arabic)}>
                        {post.body ?? t('common.empty')}
                    </div>
                </article>

                <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                    <div className="rounded-2xl border bg-card p-5">
                        <h2 className="text-sm font-bold">{t('home.ctaPrimary')}</h2>
                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{t('home.subtitle')}</p>
                        <Button asChild size="sm" className="mt-4 w-full">
                            <Link href="/courses">{t('nav.courses')}</Link>
                        </Button>
                    </div>
                    <div className="rounded-2xl border bg-card p-5">
                        <h2 className="text-sm font-bold">{t('nav.freeLessons')}</h2>
                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{t('free.subtitle')}</p>
                        <Button asChild size="sm" variant="outline" className="mt-4 w-full">
                            <Link href="/free-lessons">{t('free.watch')}</Link>
                        </Button>
                    </div>
                </aside>
            </div>
        </>
    );
}
