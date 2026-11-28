import RichText from '@/components/store/rich-text';
import StoreLayout from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { Head } from '@inertiajs/react';

interface Props {
    page: { slug: string; title: string; body: string; is_draft: boolean };
}

export default function StorePage({ page }: Props) {
    const { t } = useI18n();

    return (
        <StoreLayout>
            <Head title={page.title} />
            <article className="mx-auto max-w-2xl px-5 pt-8 pb-12">
                {page.is_draft && (
                    <p role="status" className="mb-4 rounded-2xl bg-amber-50 px-4 py-2 text-center text-sm font-semibold text-amber-900 ring-1 ring-amber-200">
                        {t('مسودة')} — {t('مش ظاهرة للعميلات لسه')}
                    </p>
                )}
                <h1 className="text-3xl font-bold text-plum-900">{page.title}</h1>
                <div className="bg-card mt-6 rounded-3xl p-5 ring-1 ring-black/5 sm:p-7">
                    {page.body ? <RichText text={page.body} /> : <p className="text-muted-foreground">{t('الصفحة لسه فاضية.')}</p>}
                </div>
            </article>
        </StoreLayout>
    );
}
