import { cn } from '@/lib/utils';
import { ImagePlus, X } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';

const ACCEPT = 'image/jpeg,image/png,image/webp';

/** "صورة واحدة" / "صورتين" / "3 صور" / "11 صورة" */
export const photosLabel = (n: number) => (n === 1 ? 'صورة واحدة' : n === 2 ? 'صورتين' : n >= 3 && n <= 10 ? `${n} صور` : `${n} صورة`);

/** Photos picked on this device, before upload: thumbnails with remove, plus an "add" tile. Uploads happen with the form. */
export function PhotoPicker({
    files,
    onChange,
    label = 'إضافة صور',
    max = 10,
    error,
}: {
    files: File[];
    onChange: (files: File[]) => void;
    label?: string;
    max?: number;
    error?: string;
}) {
    const input = useRef<HTMLInputElement>(null);
    const urls = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
    useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);

    const add = (picked: FileList | null) => {
        if (picked?.length) onChange([...files, ...Array.from(picked)].slice(0, max));
        if (input.current) input.current.value = '';
    };

    return (
        <div className="grid gap-1.5">
            <div className="flex flex-wrap gap-2">
                {urls.map((url, i) => (
                    <div key={url} className="relative size-16 overflow-hidden rounded-md border">
                        <img src={url} alt="" className="size-full object-cover" />
                        <button
                            type="button"
                            onClick={() => onChange(files.filter((_, idx) => idx !== i))}
                            aria-label="شيل الصورة"
                            className="absolute end-0.5 top-0.5 grid size-6 place-items-center rounded-full bg-black/60 text-white"
                        >
                            <X className="size-3.5" />
                        </button>
                    </div>
                ))}
                {files.length < max && (
                    <button
                        type="button"
                        onClick={() => input.current?.click()}
                        className={cn(
                            'text-muted-foreground hover:bg-muted flex h-16 items-center gap-1.5 rounded-md border border-dashed px-3 text-xs',
                            files.length > 0 && 'w-16 justify-center px-0',
                        )}
                        aria-label={label}
                    >
                        <ImagePlus className="size-5 shrink-0" />
                        {files.length === 0 && label}
                    </button>
                )}
            </div>
            <input ref={input} type="file" accept={ACCEPT} multiple hidden onChange={(e) => add(e.target.files)} />
            {error && <p className="text-destructive text-xs">{error}</p>}
        </div>
    );
}
