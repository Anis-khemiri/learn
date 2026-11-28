import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Paginated } from '@/types/shared';

export function Pagination<T>({ page }: { page: Paginated<T> }) {
    if (!page || page.last_page <= 1) {
        return null;
    }

    const links = page.links.filter(
        (link) => link.label !== '&laquo; Previous' && link.label !== 'Next &raquo;',
    );

    return (
        <nav
            className="flex flex-wrap items-center justify-between gap-3 pt-2"
            aria-label="Pagination"
        >
            <p className="text-xs text-muted-foreground">
                {page.from ?? 0}–{page.to ?? 0} / {page.total}
            </p>
            <div className="flex items-center gap-1">
                {page.links[0]?.url && (
                    <Link
                        href={page.links[0].url}
                        preserveScroll
                        className="grid size-9 place-items-center rounded-lg border bg-card hover:bg-muted"
                        aria-label="Previous page"
                    >
                        <ChevronLeft className="size-4 rtl-flip" />
                    </Link>
                )}
                {links.map((link) => (
                    <Link
                        key={`${link.label}-${link.url ?? 'gap'}`}
                        href={link.url ?? '#'}
                        preserveScroll
                        className={
                            link.active
                                ? 'grid size-9 place-items-center rounded-lg bg-teal-600 text-sm font-bold text-white'
                                : 'grid size-9 place-items-center rounded-lg border bg-card text-sm hover:bg-muted'
                        }
                        aria-current={link.active ? 'page' : undefined}
                        dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                ))}
                {page.links[page.links.length - 1]?.url && (
                    <Link
                        href={page.links[page.links.length - 1].url!}
                        preserveScroll
                        className="grid size-9 place-items-center rounded-lg border bg-card hover:bg-muted"
                        aria-label="Next page"
                    >
                        <ChevronRight className="size-4 rtl-flip" />
                    </Link>
                )}
            </div>
        </nav>
    );
}
