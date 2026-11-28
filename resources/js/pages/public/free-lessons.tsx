import { Head, Link } from '@inertiajs/react';
import { Clock, GraduationCap, PlayCircle } from 'lucide-react';
import { EmptyState } from '@/components/lma/empty-state';
import { PageHero } from '@/components/lma/page-hero';
import { VideoPlayer } from '@/components/lma/video-player';
import type { PlaybackData } from '@/components/lma/video-player';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type Lesson = {
    id: number;
    title: string | null;
    title_ar: string | null;
    duration_seconds: number;
    course_slug: string | null;
    course_title: string | null;
    has_video: boolean;
};

type PageProps = {
    lessons: Lesson[];
    playback: {
        lesson_id: number;
        title_ar: string | null;
        url: string | null;
        security: string;
    } | null;
};

export default function FreeLessons({ lessons, playback }: PageProps) {
    const { t, locale } = useI18n();
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const playerData: PlaybackData | null = playback
        ? { provider: 'preview', url: playback.url, security: playback.security }
        : null;

    return (
        <>
            <Head title={t('free.title')} />
            <PageHero eyebrow={t('nav.freeLessons')} title={t('free.title')} subtitle={t('free.subtitle')} />

            <div className="lma-container grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_340px]">
                <div className="min-w-0">
                    <VideoPlayer
                        playback={playerData}
                        title={playback?.title_ar ?? lessons[0]?.title ?? t('free.title')}
                        emptyLabel={t('free.noVideo')}
                    />
                    {playback?.title_ar && (
                        <div className="mt-4">
                            <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                                {locale === 'ar' ? 'الدرس الحالي' : locale === 'fr' ? 'Leçon en cours' : 'Now playing'}
                            </p>
                            <p className="arabic-text mt-1 text-lg font-bold leading-loose text-teal-800 dark:text-teal-200">
                                {playback.title_ar}
                            </p>
                        </div>
                    )}
                    <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
                        <PlayCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        {t('free.arabicOnly')}
                    </p>
                </div>

                <aside>
                    <h2 className="font-display text-xl font-extrabold">{t('common.lessons')}</h2>
                    {lessons.length === 0 ? (
                        <div className="mt-4">
                            <EmptyState title={t('common.empty')} icon={GraduationCap} />
                        </div>
                    ) : (
                        <ul className="mt-4 divide-y overflow-hidden rounded-2xl border bg-card">
                            {lessons.map((lesson) => (
                                <li key={lesson.id} id={`lesson-${lesson.id}`} className="scroll-mt-24 p-4">
                                    <p className={cn('text-sm font-bold leading-relaxed', arabic)}>
                                        {locale === 'ar'
                                            ? (lesson.title_ar ?? lesson.title)
                                            : (lesson.title ?? lesson.title_ar)}
                                    </p>
                                    {locale !== 'ar' && lesson.title_ar && lesson.title_ar !== lesson.title && (
                                        <p className="arabic-text mt-1 text-xs leading-loose text-muted-foreground">
                                            {lesson.title_ar}
                                        </p>
                                    )}
                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                            <Clock className="size-3.5" aria-hidden="true" />
                                            {Math.round(lesson.duration_seconds / 60)} {t('common.minutes')}
                                        </span>
                                        {lesson.course_slug && (
                                            <Link
                                                href={`/courses/${lesson.course_slug}`}
                                                className="text-xs font-bold text-teal-700 hover:underline dark:text-teal-300"
                                            >
                                                {lesson.course_title ?? t('common.viewCourse')}
                                            </Link>
                                        )}
                                    </div>
                                    {lesson.id === playback?.lesson_id && (
                                        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700 dark:bg-teal-950 dark:text-teal-200">
                                            <PlayCircle className="size-3" aria-hidden="true" />
                                            {t('courses.freePreview')}
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}

                    <Button asChild variant="outline" className="mt-6 w-full">
                        <Link href="/courses">{t('home.ctaPrimary')}</Link>
                    </Button>
                </aside>
            </div>
        </>
    );
}
