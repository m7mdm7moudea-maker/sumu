import { brandPlaceholder, categoryPhoto } from '@/lib/image-fallback';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Camera } from 'lucide-react';
import { useState } from 'react';

interface Props {
    image?: string | null;
    hex?: string | null;
    alt: string;
    kind?: 'khimar' | 'dress';
    /** category slug — picks the stand-in photo when the product has none yet */
    category?: string | null;
    className?: string;
    eager?: boolean;
}

/**
 * Product image. Until a product has its own photos, show a real photo from its section, dimmed, with a clear
 * "photos coming soon" label and the selected colour — honest, and on-brand in every theme.
 * If a photo fails to load, fall back to the theme-coloured brand frame.
 */
export function ProductVisual({ image, hex, alt, kind = 'khimar', category, className, eager }: Props) {
    const { t } = useI18n();
    const [failed, setFailed] = useState(false);

    if (image && !failed) {
        return (
            <img
                src={image}
                alt={alt}
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
                onError={() => setFailed(true)}
                className={cn('h-full w-full object-cover', className)}
            />
        );
    }

    const standIn = categoryPhoto(category) ?? categoryPhoto(kind === 'dress' ? 'dresses' : 'khimar');

    return (
        <div className="relative h-full w-full overflow-hidden" role="img" aria-label={`${alt} — ${t('الصور قريبًا')}`}>
            <img
                src={standIn ?? (typeof document !== 'undefined' ? brandPlaceholder() : '')}
                alt=""
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
                onError={(e) => {
                    const img = e.currentTarget;
                    if (img.dataset.fallback !== 'done') {
                        img.dataset.fallback = 'done';
                        img.src = brandPlaceholder();
                    }
                }}
                className={cn('h-full w-full object-cover opacity-55 saturate-[.35] blur-[1.5px]', className)}
            />
            <div className="from-plum-950/55 via-plum-950/10 absolute inset-0 bg-gradient-to-t to-transparent" />
            <div className="absolute inset-0 grid place-items-center p-4">
                <span className="bg-ivory/90 text-plum-900 flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap shadow-sm backdrop-blur">
                    {hex ? <span className="size-3.5 shrink-0 rounded-full ring-1 ring-black/10" style={{ backgroundColor: hex }} /> : <Camera className="text-gold-600 size-3.5" />}
                    {t('الصور قريبًا')}
                </span>
            </div>
        </div>
    );
}
