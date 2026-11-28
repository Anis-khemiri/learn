import { Head, Link } from '@inertiajs/react';
import { Plus, ShoppingBag } from 'lucide-react';
import { ConfirmAction } from '@/components/lma/confirm-action';
import { EmptyState } from '@/components/lma/empty-state';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useI18n } from '@/lib/i18n';

type ProductRow = {
    id: number;
    slug: string;
    type: string;
    name: string | null;
    name_ar: string | null;
    price: number;
    compare_at_price: number | null;
    currency: string;
    is_active: boolean;
    course: string | null;
    courses_count: number;
};

type PageProps = { products: ProductRow[] };

export default function AdminProductsIndex({ products }: PageProps) {
    const { t } = useI18n();

    return (
        <>
            <Head title="Products | Admin" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold">Products</h1>
                        <p className="text-sm text-muted-foreground">
                            Course, bundle, family and subscription pricing.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/products/create">
                            <Plus className="size-4" aria-hidden="true" />
                            {t('common.create')} product
                        </Link>
                    </Button>
                </div>

                {products.length === 0 ? (
                    <EmptyState
                        icon={ShoppingBag}
                        title="No products yet"
                        description="Create a product to sell a course or bundle."
                    />
                ) : (
                    <Card className="gap-0 overflow-hidden py-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[48rem] text-sm">
                                <thead className="border-b bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                                    <tr>
                                        <th className="px-4 py-3 text-start font-semibold">{t('common.name')}</th>
                                        <th className="px-4 py-3 text-start font-semibold">Type</th>
                                        <th className="px-4 py-3 text-start font-semibold">
                                            {t('common.price')}
                                        </th>
                                        <th className="px-4 py-3 text-start font-semibold">Linked</th>
                                        <th className="px-4 py-3 text-start font-semibold">
                                            {t('common.status')}
                                        </th>
                                        <th className="px-4 py-3 text-end font-semibold">
                                            {t('common.actions')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {products.map((product) => (
                                        <tr key={product.id} className="hover:bg-muted/40">
                                            <td className="px-4 py-3">
                                                <div className="flex flex-col gap-0.5">
                                                    <Link
                                                        href={`/admin/products/${product.id}/edit`}
                                                        className="font-semibold hover:underline"
                                                    >
                                                        {product.name ?? product.name_ar ?? product.slug}
                                                    </Link>
                                                    <span className="text-xs text-muted-foreground" dir="rtl">
                                                        {product.name_ar ?? '—'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 capitalize">
                                                {product.type.replaceAll('_', ' ')}
                                            </td>
                                            <td className="px-4 py-3 tabular-nums">
                                                {product.currency} {product.price}
                                                {product.compare_at_price !== null && (
                                                    <span className="ms-2 text-xs text-muted-foreground line-through">
                                                        {product.currency} {product.compare_at_price}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {product.type === 'bundle'
                                                    ? `${product.courses_count} courses`
                                                    : (product.course ?? '—')}
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge
                                                    status={product.is_active ? 'active' : 'archived'}
                                                    label={product.is_active ? 'Active' : 'Inactive'}
                                                />
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button asChild variant="outline" size="sm">
                                                        <Link href={`/admin/products/${product.id}/edit`}>
                                                            {t('common.edit')}
                                                        </Link>
                                                    </Button>
                                                    <ConfirmAction
                                                        action={`/admin/products/${product.id}`}
                                                        message="Archive and delete this product?"
                                                    >
                                                        {t('common.delete')}
                                                    </ConfirmAction>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}
            </div>
        </>
    );
}
