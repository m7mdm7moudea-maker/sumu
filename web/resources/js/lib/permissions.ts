import { usePage } from '@inertiajs/react';

/**
 * Permission names come from App\Support\Permissions (shared as auth.permissions).
 * The UI only hides what the user can't do — the server enforces every route with `can:`.
 */
export function useCan() {
    const { auth } = usePage<{ auth: { permissions?: string[]; roles?: string[] } }>().props;
    const perms = new Set(auth?.permissions ?? []);
    return {
        can: (permission: string) => perms.has(permission),
        isOwner: (auth?.roles ?? []).includes('owner'),
    };
}

/** True when the named Laravel route exists (areas are added gradually). */
export const hasRoute = (name: string) => {
    try {
        return route().has(name);
    } catch {
        return false;
    }
};
