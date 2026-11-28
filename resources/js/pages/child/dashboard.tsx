import { Head, Link } from '@inertiajs/react';
import { Award, BookOpen, CheckCircle2, Flame, PlayCircle, Sparkles, Star } from 'lucide-react';
import { ChildAvatar } from '@/components/lma/child-avatar';
import { ProgressBar } from '@/components/lma/progress-bar';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';

type Course = {
    id: number;
    slug: string;
    title: string | null;
    title_interface: string | null;
    thumbnail: string | null;
    lessons_count: number;
    percent: number;
    completed: boolean;
    last_lesson_id: number | null;
};

type Continue = {
    course_slug: string | null;
    course_title: string | null;
    lesson_id: number;
    lesson_title: string | null;
    position: number;
    duration: number | null;
} | null;

type Badge = {
    code: string | null;
    name: string | null;
    icon: string | null;
    awarded_at: string | null;
};

type Quiz = {
    id: number;
    title: string | null;
    questions: number;
    best: number;
};

type Activity = {
    type: string;
    occurred_at: string | null;
};

type PageProps = {
    child: {
        id: number;
        display_name: string;
        avatar_key: string;
        age_group: string | null;
    };
    courses: Course[];
    continue: Continue;
    stats: {
        lessons_completed: number;
        courses_completed: number;
        badges: number;
        certificates: number;
    };
    badges: Badge[];
    quizzes: Quiz[];
    activity: Activity[];
    /** Optional current streak, when the backend provides it. */
    streak?: number | null;
    current_streak?: number | null;
};

const badgeEmoji = (badge: Badge) => {
    const key = badge.icon ?? badge.code ?? '';
    if (key.includes('star')) return '⭐';
    if (key.includes('flame')) return '🔥';
    if (key.includes('trophy') || key.includes('course')) return '🏆';
    if (key.includes('calendar') || key.includes('streak')) return '📅';
    if (key.includes('footprints') || key.includes('lesson')) return '👣';
    return '🏅';
};

const activityLabel = (type: string) => {
    switch (type) {
        case 'lesson_completed':
            return 'أكملتَ درسًا';
        case 'quiz_submitted':
            return 'أرسلتَ اختبارًا';
        case 'course_completed':
            return 'أكملتَ كورسًا';
        case 'badge_awarded':
            return 'حصلتَ على شارة';
        default:
            return type.replaceAll('_', ' ');
    }
};

export default function ChildDashboard({ child, courses, continue: resume, stats, badges, quizzes, activity, streak, current_streak }: PageProps) {
    const { locale } = useI18n();
    const days = streak ?? current_streak ?? null;
    const resumePercent = resume?.duration && resume.duration > 0
        ? Math.min(100, Math.round((resume.position / resume.duration) * 100))
        : 0;

    return (
        <>
            <Head title="لوحة الطفل" />

            <div className="space-y-6">
                <header className="flex flex-col gap-4 rounded-3xl border-2 border-teal-100 bg-white/80 p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-teal-900 dark:bg-card/80">
                    <div className="flex items-center gap-4">
                        <ChildAvatar avatarKey={child.avatar_key} size="lg" />
                        <div>
                            <h1 className="text-xl font-extrabold text-teal-900 dark:text-teal-100 sm:text-2xl">
                                أهلًا يا {child.display_name}! 🌙
                            </h1>
                            <p className="arabic-text mt-1 text-sm text-muted-foreground">
                                كل درس يقربك من العلم النافع.
                            </p>
                        </div>
                    </div>
                    {days !== null && days !== undefined && (
                        <div className="flex min-h-14 items-center gap-2 self-start rounded-2xl bg-gold-50 px-4 py-2 text-gold-900 dark:bg-gold-950/40 dark:text-gold-100">
                            <Flame className="size-5" aria-hidden="true" />
                            <span className="text-sm font-extrabold">{days} يوم متتالي</span>
                        </div>
                    )}
                </header>

                <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="إنجازاتي">
                    {[
                        { label: 'دروس أتممتها', value: stats.lessons_completed, icon: CheckCircle2, tone: 'bg-teal-50 text-teal-700' },
                        { label: 'كورسات أكملتها', value: stats.courses_completed, icon: BookOpen, tone: 'bg-sky-50 text-sky-700' },
                        { label: 'شاراتي', value: stats.badges, icon: Star, tone: 'bg-gold-50 text-gold-700' },
                        { label: 'شهاداتي', value: stats.certificates, icon: Award, tone: 'bg-rose-50 text-rose-700' },
                    ].map((stat) => (
                        <div key={stat.label} className="flex min-h-20 items-center gap-3 rounded-2xl border bg-card p-3 shadow-sm">
                            <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${stat.tone}`}>
                                <stat.icon className="size-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                                <p className="truncate text-[11px] font-semibold text-muted-foreground">{stat.label}</p>
                                <p className="font-display text-2xl font-extrabold leading-tight">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </section>

                {resume && (
                    <section aria-labelledby="continue-heading" className="rounded-3xl border-2 border-gold-200 bg-gradient-to-l from-gold-50 to-white p-5 dark:border-gold-900 dark:from-gold-950/30 dark:to-card">
                        <h2 id="continue-heading" className="mb-3 flex items-center gap-2 text-lg font-extrabold text-gold-900 dark:text-gold-100">
                            <PlayCircle className="size-5" aria-hidden="true" />
                            أكمل من حيث توقفت
                        </h2>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                                <p className="arabic-text truncate font-bold text-teal-900 dark:text-teal-100">
                                    {resume.lesson_title ?? 'درس'}
                                </p>
                                <p className="arabic-text truncate text-xs text-muted-foreground">
                                    {resume.course_title ?? 'كورس'}
                                </p>
                            </div>
                            <Button asChild size="lg" className="min-h-12 rounded-2xl px-6">
                                <Link href={`/learn/courses/${resume.course_slug}/lessons/${resume.lesson_id}`}>
                                    تابع الدرس
                                </Link>
                            </Button>
                        </div>
                        <div className="mt-3">
                            <ProgressBar value={resumePercent} tone="gold" />
                        </div>
                    </section>
                )}

                <section aria-labelledby="courses-heading">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 id="courses-heading" className="text-lg font-extrabold">كورساتي</h2>
                        <Link href="/learn/badges" className="text-xs font-bold text-teal-700 hover:underline">
                            شاراتي ←
                        </Link>
                    </div>
                    {courses.length === 0 ? (
                        <p className="rounded-2xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
                            لا توجد كورسات بعد. اطلب من الوالد تعيين كورس لك.
                        </p>
                    ) : (
                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                            {courses.map((course) => (
                                <article key={course.id} className="group flex h-full flex-col overflow-hidden rounded-3xl border bg-card shadow-sm">
                                    <Link href={`/learn/courses/${course.slug}`} className="relative block aspect-[16/9] overflow-hidden bg-teal-50 dark:bg-teal-950">
                                        {course.thumbnail ? (
                                            <img src={course.thumbnail} alt="" loading="lazy" className="size-full object-cover" />
                                        ) : (
                                            <span className="grid size-full place-items-center text-5xl" aria-hidden="true">📖</span>
                                        )}
                                    </Link>
                                    <div className="flex flex-1 flex-col gap-2 p-4">
                                        <h3 className="arabic-text line-clamp-2 text-base font-extrabold text-teal-900 dark:text-teal-100">
                                            {course.title ?? course.title_interface ?? 'كورس'}
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            {course.lessons_count} درسًا · {course.percent}%
                                        </p>
                                        <ProgressBar value={course.percent} tone={course.completed ? 'gold' : 'teal'} />
                                        <Button asChild variant="outline" size="sm" className="mt-auto min-h-11 rounded-xl">
                                            <Link href={`/learn/courses/${course.slug}`}>
                                                {course.completed ? 'راجع الكورس' : 'ادخل الكورس'}
                                            </Link>
                                        </Button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <div className="grid gap-6 lg:grid-cols-2">
                    <section aria-labelledby="quizzes-heading" className="rounded-3xl border bg-card p-5 shadow-sm">
                        <h2 id="quizzes-heading" className="mb-3 text-lg font-extrabold">اختباراتي</h2>
                        {quizzes.length === 0 ? (
                            <p className="text-sm text-muted-foreground">لا توجد اختبارات متاحة الآن.</p>
                        ) : (
                            <ul className="space-y-2">
                                {quizzes.map((quiz) => (
                                    <li key={quiz.id}>
                                        <Link
                                            href={`/learn/quizzes/${quiz.id}`}
                                            className="flex min-h-14 items-center gap-3 rounded-2xl bg-muted/50 p-3 transition-colors hover:bg-teal-50 dark:hover:bg-teal-950"
                                        >
                                            <span className="text-2xl" aria-hidden="true">🧠</span>
                                            <span className="min-w-0 flex-1">
                                                <span className="arabic-text block truncate font-bold">{quiz.title ?? 'اختبار'}</span>
                                                <span className="block text-[11px] text-muted-foreground">
                                                    {quiz.questions} سؤالًا · أفضل نتيجة: {quiz.best}
                                                </span>
                                            </span>
                                            <span className="text-xl" aria-hidden="true">←</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section aria-labelledby="badges-heading" className="rounded-3xl border bg-card p-5 shadow-sm">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 id="badges-heading" className="text-lg font-extrabold">شاراتي</h2>
                            <Link href="/learn/badges" className="text-xs font-bold text-teal-700 hover:underline">عرض الكل</Link>
                        </div>
                        {badges.length === 0 ? (
                            <p className="text-sm text-muted-foreground">أكمل أول درس لتحصل على شارتك الأولى!</p>
                        ) : (
                            <ul className="flex flex-wrap gap-2">
                                {badges.map((badge, index) => (
                                    <li
                                        key={`${badge.code ?? 'badge'}-${index}`}
                                        className="flex min-h-14 items-center gap-2 rounded-2xl bg-gold-50 px-3 py-2 dark:bg-gold-950/30"
                                        title={badge.awarded_at ?? undefined}
                                    >
                                        <span className="text-2xl" aria-hidden="true">{badgeEmoji(badge)}</span>
                                        <span className="arabic-text text-sm font-bold">{badge.name ?? 'شارة'}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>

                {activity.length > 0 && (
                    <section aria-labelledby="activity-heading" className="rounded-3xl border bg-card p-5 shadow-sm">
                        <h2 id="activity-heading" className="mb-3 text-lg font-extrabold">آخر نشاطاتك</h2>
                        <ul className="flex flex-wrap gap-2">
                            {activity.map((item, index) => (
                                <li key={`${item.type}-${index}`} className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 dark:bg-teal-950 dark:text-teal-100">
                                    <Sparkles className="me-1 inline size-3.5" aria-hidden="true" />
                                    {activityLabel(item.type)}
                                    {item.occurred_at ? ` · ${item.occurred_at}` : ''}
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                <p className="text-center text-[11px] text-muted-foreground" lang={locale === 'ar' ? 'ar' : undefined}>
                    واجهة الطفل بالعربية دائمًا، بحمد الله.
                </p>
            </div>
        </>
    );
}
