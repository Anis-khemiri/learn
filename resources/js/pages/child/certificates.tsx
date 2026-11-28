import { Head, Link } from '@inertiajs/react';
import { Award, Download, LockKeyhole, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Certificate = {
    id: number;
    serial_number: string;
    course_title_ar: string | null;
    course_title: string | null;
    issued_at: string | null;
};

type PageProps = {
    certificates: Certificate[];
};

export default function ChildCertificates({ certificates }: PageProps) {
    return (
        <>
            <Head title="شهاداتي" />

            <div className="space-y-6">
                <header className="rounded-3xl border-2 border-gold-200 bg-gradient-to-l from-gold-50 to-white p-5 shadow-sm dark:border-gold-900 dark:from-gold-950/30 dark:to-card">
                    <h1 className="flex items-center gap-2 text-2xl font-extrabold text-gold-900 dark:text-gold-100">
                        <Award className="size-7" aria-hidden="true" />
                        شهاداتي
                    </h1>
                    <p className="arabic-text mt-2 text-sm text-muted-foreground">
                        كلما أكملتَ كورسًا حصلتَ على شهادة يمكنك تحميلها وإرسالها لمن تحب.
                    </p>
                    <p className="mt-2 text-sm font-bold text-teal-800 dark:text-teal-200">
                        لديك {certificates.length} شهادة
                    </p>
                </header>

                <section aria-labelledby="earned-heading">
                    <h2 id="earned-heading" className="mb-3 text-lg font-extrabold">الشهادات الحاصلة</h2>
                    {certificates.length === 0 ? (
                        <div className="rounded-3xl border border-dashed bg-card p-8 text-center">
                            <span className="text-5xl" aria-hidden="true">📜</span>
                            <p className="mt-3 text-sm font-bold text-muted-foreground">
                                لم تحصل على شهادة بعد — أكمل كورسًا كاملًا لتظهر هنا.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                            {certificates.map((certificate) => (
                                <article
                                    key={certificate.id}
                                    className="flex min-h-48 flex-col rounded-3xl border-2 border-gold-200 bg-white p-5 shadow-sm dark:border-gold-900 dark:bg-card"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <span className="grid size-12 place-items-center rounded-2xl bg-gold-50 text-gold-700 dark:bg-gold-900/40 dark:text-gold-200">
                                            <Award className="size-6" aria-hidden="true" />
                                        </span>
                                        <span className="text-2xl" aria-hidden="true">🎉</span>
                                    </div>
                                    <h3 className="arabic-text mt-3 text-lg font-extrabold text-teal-900 dark:text-teal-100">
                                        {certificate.course_title_ar ?? certificate.course_title ?? 'كورس'}
                                    </h3>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        تاريخ الإصدار: {certificate.issued_at ?? '—'}
                                    </p>
                                    <p className="mt-1 truncate text-[11px] font-semibold text-muted-foreground" dir="ltr">
                                        {certificate.serial_number}
                                    </p>
                                    <Button asChild size="lg" className="mt-auto min-h-12 rounded-2xl">
                                        <a href={`/learn/certificates/${certificate.id}/download`}>
                                            <Download className="size-5" aria-hidden="true" />
                                            حمّل الشهادة
                                        </a>
                                    </Button>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <section aria-labelledby="locked-heading" className="rounded-3xl border border-dashed bg-card/60 p-5">
                    <h2 id="locked-heading" className="mb-2 flex items-center gap-2 text-base font-extrabold text-muted-foreground">
                        <LockKeyhole className="size-5" aria-hidden="true" />
                        شهادات بانتظارك
                    </h2>
                    <p className="arabic-text text-sm leading-relaxed text-muted-foreground">
                        شهادات الكورسات التي لم تكملها بعد تظهر هنا بشكل رمادي. تابع دروسك خطوة بخطوة، وستصبح كل شهادة جاهزة للتحميل.
                    </p>
                    <p className="mt-3 flex items-center gap-2 text-sm font-bold text-teal-700 dark:text-teal-200">
                        <Sparkles className="size-4" aria-hidden="true" />
                        بالتوفيق!
                    </p>
                </section>

                <div className="text-center">
                    <Button asChild variant="outline" size="lg" className="min-h-12 rounded-2xl">
                        <Link href="/learn">العودة إلى الرئيسية</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}
