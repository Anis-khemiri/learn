import { Head, Link } from '@inertiajs/react';
import { ArrowRight, BookOpen, CalendarDays } from 'lucide-react';
import { EmptyState } from '@/components/lma/empty-state';
import { PageHero } from '@/components/lma/page-hero';
import { Pagination } from '@/components/lma/pagination';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types/shared';

type Post = {
    slug: string;
    title: string | null;
    excerpt: string | null;
    published_at: string | null;
    cover: string | null;
};

type PageProps = {
    posts: Paginated<Post>;
};

export default function BlogIndex({ posts }: PageProps) {
    const { t, locale } = useI18n();
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const dateFormatter = new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    return (
        <>
            <Head title={t('blog.title')} />
            <PageHero eyebrow={t('nav.blog')} title={t('blog.title')} subtitle={t('blog.subtitle')} />

            <div className="lma-container py-12 sm:py-16">
                {posts.data.length === 0 ? (
                    <EmptyState title={t('blog.empty')} icon={BookOpen} />
                ) : (
                    <>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {posts.data.map((post) => (
                                <article key={post.slug} className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                                    <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/9] overflow-hidden bg-teal-50 dark:bg-teal-950">
                                        {post.cover ? (
                                            <img
                                                src={post.cover}
                                                alt=""
                                                loading="lazy"
                                                className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <span className="pattern-dots grid size-full place-items-center text-teal-600/40 dark:text-teal-300/30">
                                                <BookOpen className="size-12" aria-hidden="true" />
                                            </span>
                                        )}
                                    </Link>
                                    <div className="flex flex-1 flex-col gap-3 p-5">
                                        {post.published_at && (
                                            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                                <CalendarDays className="size-3.5" aria-hidden="true" />
                                                {dateFormatter.format(new Date(`${post.published_at}T00:00:00`))}
                                            </p>
                                        )}
                                        <h2 className={cn('text-lg font-bold leading-snug', arabic)}>
                                            <Link href={`/blog/${post.slug}`} className="transition-colors hover:text-teal-700">
                                                {post.title ?? t('common.unknown')}
                                            </Link>
                                        </h2>
                                        {post.excerpt && (
                                            <p className={cn('line-clamp-3 text-sm leading-relaxed text-muted-foreground', arabic)}>
                                                {post.excerpt}
                                            </p>
                                        )}
                                        <Link
                                            href={`/blog/${post.slug}`}
                                            className="mt-auto inline-flex items-center gap-1 pt-2 text-xs font-bold text-teal-700 hover:underline dark:text-teal-300"
                                        >
                                            {t('common.readMore')}
                                            <ArrowRight className="size-3.5 rtl-flip" aria-hidden="true" />
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                        <div className="mt-10">
                            <Pagination page={posts} />
                        </div>
                    </>
                )}

                <div className="mt-12 text-center">
                    <Button asChild variant="outline">
                        <Link href="/courses">{t('nav.courses')}</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}
