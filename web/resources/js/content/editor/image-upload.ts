/**
 * Resizes a picked photo on the device and uploads it at 500/1000/1600px wide.
 * Doing it in the browser keeps uploads small on mobile data and needs no image library on shared hosting.
 * WebP when the browser can encode it (Chrome/Android/Firefox), JPEG otherwise (older Safari).
 */
const WIDTHS = [500, 1000, 1600];
const MAX_INPUT = 25 * 1024 * 1024;

export function xsrf(): string {
    const m = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : '';
}

async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
    try {
        return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
        // very old browsers: fall back to an <img>
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.src = url;
        await img.decode();
        URL.revokeObjectURL(url);
        return img;
    }
}

function encode(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
    return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/** The photo at each width (never upscaled), upright per its EXIF orientation. WebP, or JPEG where the browser can't encode WebP. */
export async function resizeImage(file: File, widths: number[]): Promise<{ blobs: Blob[]; ext: 'webp' | 'jpg' }> {
    if (!file.type.startsWith('image/')) throw new Error('اختاري ملف صورة.');
    if (file.size > MAX_INPUT) throw new Error('الصورة كبيرة جدًا (أكتر من 25 ميجا).');

    const source = await decode(file).catch(() => {
        throw new Error('مش قادرين نقرا الصورة دي.');
    });
    const sw = 'width' in source ? source.width : 0;
    const sh = 'height' in source ? source.height : 0;
    if (!sw || !sh) throw new Error('مش قادرين نقرا الصورة دي.');

    const blobs: Blob[] = [];
    let ext: 'webp' | 'jpg' = 'webp';
    for (const target of widths) {
        const w = Math.min(target, sw);
        const h = Math.round((sh * w) / sw);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d')!;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(source, 0, 0, w, h);
        let blob = await encode(canvas, 'image/webp', 0.82);
        if (!blob || blob.type !== 'image/webp') {
            blob = await encode(canvas, 'image/jpeg', 0.85);
            ext = 'jpg';
        }
        if (!blob) throw new Error('حصلت مشكلة في تجهيز الصورة.');
        blobs.push(blob);
    }
    if ('close' in source) source.close();
    return { blobs, ext };
}

export async function uploadImage(file: File, onProgress?: (label: string) => void): Promise<string> {
    onProgress?.('بنجهّز الصورة…');
    const { blobs, ext } = await resizeImage(file, WIDTHS);
    const form = new FormData();
    blobs.forEach((blob, i) => form.append('files[]', blob, `image-${WIDTHS[i]}.${ext}`));

    onProgress?.('بنرفع الصورة…');
    const res = await fetch(route('admin.content.upload'), {
        method: 'POST',
        body: form,
        credentials: 'same-origin',
        headers: { Accept: 'application/json', 'X-XSRF-TOKEN': xsrf(), 'X-Requested-With': 'XMLHttpRequest' },
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json?.message || Object.values(json?.errors ?? {}).flat()[0] || 'الرفع ما نجحش، جرّبي تاني.');
    return json.src as string;
}
