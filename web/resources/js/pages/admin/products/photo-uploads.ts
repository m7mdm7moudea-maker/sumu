import { resizeImage, xsrf } from '@/content/editor/image-upload';
import { router } from '@inertiajs/react';
import { useSyncExternalStore } from 'react';

/**
 * Product photo upload queue.
 * Each photo is resized on the device (1600px + a 600px card thumb, WebP) and sent in its own request,
 * one after the other: small uploads on mobile data, a progress bar per photo, and a failed photo
 * can be retried without re-sending the rest. The queue lives outside React, so photos picked on the
 * create page keep uploading on the edit page the save redirects to.
 */
const FULL = 1600;
const THUMB = 600;

export type UploadJob = {
    key: number;
    productId: number;
    variantId: number | null;
    /** set when this job swaps the picture of an existing photo */
    replaceId?: number;
    file: File;
    preview: string;
    status: 'waiting' | 'preparing' | 'uploading' | 'failed';
    progress: number;
    error?: string;
};

let jobs: UploadJob[] = [];
let nextKey = 1;
let running = false;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
const patch = (key: number, p: Partial<UploadJob>) => {
    jobs = jobs.map((j) => (j.key === key ? { ...j, ...p } : j));
    emit();
};
const drop = (key: number) => {
    const job = jobs.find((j) => j.key === key);
    if (job) URL.revokeObjectURL(job.preview);
    jobs = jobs.filter((j) => j.key !== key);
    emit();
};

function onEditPage(productId: number): boolean {
    return window.location.pathname === route('admin.products.edit', productId, false);
}

function send(url: string, form: FormData, onProgress: (pct: number) => void): Promise<void> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', url);
        xhr.setRequestHeader('Accept', 'application/json');
        xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
        xhr.setRequestHeader('X-XSRF-TOKEN', xsrf());
        xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
        xhr.onerror = () => reject(new Error('النت فصل. اضغطي «إعادة».'));
        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) return resolve();
            let body: { message?: string; errors?: Record<string, string[]> } = {};
            try {
                body = JSON.parse(xhr.responseText);
            } catch {
                /* not JSON (e.g. the host's own "too large" page) */
            }
            const first = Object.values(body.errors ?? {}).flat()[0];
            const fallback =
                xhr.status === 413 ? 'الصورة كبيرة على السيرفر.' : xhr.status === 419 ? 'الجلسة خلصت. حدّثي الصفحة.' : 'الرفع ما نجحش. اضغطي «إعادة».';
            reject(new Error(first || (xhr.status === 422 ? body.message : null) || fallback));
        };
        xhr.send(form);
    });
}

async function run() {
    if (running) return;
    running = true;
    try {
        for (let job = jobs.find((j) => j.status === 'waiting'); job; job = jobs.find((j) => j.status === 'waiting')) {
            const { key } = job;
            try {
                patch(key, { status: 'preparing', progress: 0, error: undefined });
                const { blobs, ext } = await resizeImage(job.file, [FULL, THUMB]);
                const form = new FormData();
                form.append('image', blobs[0], `photo.${ext}`);
                form.append('thumb', blobs[1], `thumb.${ext}`);
                if (!job.replaceId && job.variantId) form.append('product_variant_id', String(job.variantId));

                patch(key, { status: 'uploading' });
                const url = job.replaceId ? route('admin.products.images.replace', job.replaceId) : route('admin.products.images.store', job.productId);
                await send(url, form, (progress) => patch(key, { progress }));

                drop(key);
                // show the new photo (the queued ones stay as local tiles until their turn)
                if (onEditPage(job.productId)) router.reload({ only: ['product'], async: true, showProgress: false });
            } catch (e) {
                patch(key, { status: 'failed', error: e instanceof Error ? e.message : 'الرفع ما نجحش.' });
            }
        }
    } finally {
        running = false;
    }
}

export const photoUploads = {
    add(productId: number, items: { file: File; variantId: number | null }[]) {
        jobs = [
            ...jobs,
            ...items.map((it) => ({
                key: nextKey++,
                productId,
                variantId: it.variantId,
                file: it.file,
                preview: URL.createObjectURL(it.file),
                status: 'waiting' as const,
                progress: 0,
            })),
        ];
        emit();
        void run();
    },
    replace(productId: number, imageId: number, variantId: number | null, file: File) {
        jobs = [...jobs, { key: nextKey++, productId, variantId, replaceId: imageId, file, preview: URL.createObjectURL(file), status: 'waiting', progress: 0 }];
        emit();
        void run();
    },
    retry(key: number) {
        patch(key, { status: 'waiting', error: undefined, progress: 0 });
        void run();
    },
    cancel: drop,
    busy: () => jobs.some((j) => j.status !== 'failed'),
};

const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
};

/** This product's queued/uploading/failed photos. */
export function usePhotoUploads(productId: number): UploadJob[] {
    const all = useSyncExternalStore(subscribe, () => jobs);
    return all.filter((j) => j.productId === productId);
}

// closing the tab mid-upload would lose the queued photos
if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', (e) => {
        if (photoUploads.busy()) e.preventDefault();
    });
}
