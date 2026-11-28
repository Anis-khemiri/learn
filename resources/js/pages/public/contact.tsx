import { Head, useForm, usePage } from '@inertiajs/react';
import { Mail, MessageSquareText, Send } from 'lucide-react';
import type { FormEvent } from 'react';
import { Field } from '@/components/lma/field';
import { PageHero } from '@/components/lma/page-hero';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
import type { SharedProps } from '@/types/shared';

type PageProps = Record<string, unknown>;

type ContactForm = {
    name: string;
    email: string;
    subject: string;
    message: string;
    website: string;
};

export default function Contact(_props: PageProps) {
    const { t } = useI18n();
    const { brand } = usePage<SharedProps>().props;
    const form = useForm<ContactForm>({
        name: '',
        email: '',
        subject: '',
        message: '',
        website: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/contact', { preserveScroll: true });
    };

    return (
        <>
            <Head title={t('contact.title')} />
            <PageHero eyebrow={t('nav.contact')} title={t('contact.title')} subtitle={t('contact.subtitle')} />

            <div className="lma-container grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_300px]">
                <form onSubmit={submit} className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field label={t('contact.name')} htmlFor="contact-name" error={form.errors.name} required>
                            <Input
                                id="contact-name"
                                name="name"
                                value={form.data.name}
                                onChange={(event) => form.setData('name', event.target.value)}
                                autoComplete="name"
                                maxLength={80}
                                required
                            />
                        </Field>
                        <Field label={t('contact.email')} htmlFor="contact-email" error={form.errors.email} required>
                            <Input
                                id="contact-email"
                                name="email"
                                type="email"
                                value={form.data.email}
                                onChange={(event) => form.setData('email', event.target.value)}
                                autoComplete="email"
                                maxLength={160}
                                required
                            />
                        </Field>
                    </div>

                    <Field label={t('contact.subject')} htmlFor="contact-subject" error={form.errors.subject} required>
                        <Input
                            id="contact-subject"
                            name="subject"
                            value={form.data.subject}
                            onChange={(event) => form.setData('subject', event.target.value)}
                            maxLength={160}
                            required
                        />
                    </Field>

                    <Field label={t('contact.message')} htmlFor="contact-message" error={form.errors.message} required>
                        <textarea
                            id="contact-message"
                            name="message"
                            value={form.data.message}
                            onChange={(event) => form.setData('message', event.target.value)}
                            maxLength={4000}
                            rows={7}
                            required
                            className="flex min-h-40 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                    </Field>

                    <div className="sr-only" aria-hidden="false">
                        <label htmlFor="contact-website">Website</label>
                        <input
                            id="contact-website"
                            name="website"
                            type="text"
                            tabIndex={-1}
                            autoComplete="off"
                            value={form.data.website}
                            onChange={(event) => form.setData('website', event.target.value)}
                        />
                    </div>

                    <Button type="submit" disabled={form.processing} className="w-full sm:w-auto">
                        <Send className="size-4 rtl-flip" aria-hidden="true" />
                        {t('contact.send')}
                    </Button>
                </form>

                <aside className="space-y-5">
                    <div className="rounded-2xl border bg-card p-6 shadow-sm">
                        <span className="grid size-11 place-items-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                            <Mail className="size-5" aria-hidden="true" />
                        </span>
                        <h2 className="mt-4 text-sm font-bold">{t('contact.support')}</h2>
                        <a href={`mailto:${brand.support_email}`} className="mt-1 block break-all text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">
                            {brand.support_email}
                        </a>
                        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t('contact.subtitle')}</p>
                    </div>

                    <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-6 text-sm dark:border-teal-800 dark:bg-teal-950/30">
                        <MessageSquareText className="size-5 text-teal-700 dark:text-teal-300" aria-hidden="true" />
                        <p className="mt-3 font-semibold">{t('home.trustNoAds')}</p>
                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                            {t('home.trustReviewed')}
                        </p>
                    </div>
                </aside>
            </div>
        </>
    );
}
