import { Head, Link } from '@inertiajs/react';
import { GraduationCap } from 'lucide-react';
import { CourseCard } from '@/components/lma/course-card';
import { EmptyState } from '@/components/lma/empty-state';
import { PageHero } from '@/components/lma/page-hero';
import { Pagination } from '@/components/lma/pagination';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { CourseCardData, Paginated } from '@/types/shared';

type AgeGroup = {
    code: string;
    name: string;
    name_ar: string | null;
    min_age: number;
    max_age: number;
};

type PageProps = {
    ageGroup: AgeGroup;
    courses: Paginated<CourseCardData>;
    ageGroups: Array<Omit<AgeGroup, 'name_ar'>>;
};

export default function CoursesByAge({ ageGroup, courses, ageGroups }: PageProps) {
    const { t, locale } = useI18n();
    const arabic = cn(locale === 'ar' && 'arabic-text');

    return (
        <>
            <Head title={t('courses.byAgeTitle', { age: ageGroup.name })} />
            <PageHero
                eyebrow={`${ageGroup.min_age}–${ageGroup.max_age} ${t('home.agesLabel')}`}
                title={t('courses.byAgeTitle', { age: ageGroup.name })}
                subtitle={t('courses.subtitle')}
            >
                {ageGroup.name_ar && (
                    <p className="arabic-text text-lg leading-loose text-teal-800 dark:text-teal-200">
                        {ageGroup.name_ar}
                    </p>
                )}
            </PageHero>

            <div className="lma-container py-10 sm:py-12">
                <nav className="flex flex-wrap gap-2" aria-label={t('courses.levels')}>
                    {ageGroups.map((group) => (
                        <Link
                            key={group.code}
                            href={`/courses/age/${group.code}`}
                            aria-current={group.code === ageGroup.code ? 'page' : undefined}
                            className={cn(
                                'rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors',
                                group.code === ageGroup.code
                                    ? 'border-teal-600 bg-teal-600 text-white'
                                    : 'bg-card hover:bg-muted',
                            )}
                        >
                            {group.name}
                            <span className="ms-1.5 text-xs font-normal opacity-80">
                                {group.min_age}–{group.max_age}
                            </span>
                        </Link>
                    ))}
                </nav>

                <p className="mt-8 text-sm font-medium text-muted-foreground" aria-live="polite">
                    {courses.total} {t('common.courses')}
                </p>

                {courses.data.length > 0 ? (
                    <>
                        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {courses.data.map((course) => (
                                <CourseCard key={course.id} course={course} />
                            ))}
                        </div>
                        <div className="mt-10">
                            <Pagination page={courses} />
                        </div>
                    </>
                ) : (
                    <div className="mt-4">
                        <EmptyState
                            title={t('courses.empty')}
                            description={t('courses.subtitle')}
                            icon={GraduationCap}
                            action={
                                <Button asChild variant="outline">
                                    <Link href="/courses">{t('nav.courses')}</Link>
                                </Button>
                            }
                        />
                    </div>
                )}

                <p className={cn('mt-10 text-center text-sm text-muted-foreground', arabic)}>
                    {locale === 'ar'
                        ? 'اختر المستوى الذي يناسب عمر طفلك، وابدأ بدرس مجاني قبل الشراء.'
                        : locale === 'fr'
                          ? 'Choisissez le niveau adapté à l’âge de votre enfant et essayez une leçon gratuite.'
                          : 'Choose the level that fits your child, then try a free lesson before purchasing.'}
                </p>
            </div>
        </>
    );
}
