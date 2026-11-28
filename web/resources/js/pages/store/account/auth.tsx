import { Field, inputCls, PasswordInput, primaryBtn } from '@/components/store/form';
import StoreLayout, { WhatsAppIcon } from '@/layouts/store-layout';
import { useI18n } from '@/lib/i18n';
import { waLink } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { StoreShared } from '@/types/store';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Loader2, Phone } from 'lucide-react';
import type { FormEvent } from 'react';

type Mode = 'login' | 'register' | 'forgot';

interface Props {
    mode: Mode;
}

/** Login / new account / forgot password — one page, three modes (phone + password, no email). */
export default function AccountAuth({ mode }: Props) {
    const { t } = useI18n();
    const title = mode === 'register' ? t('حساب جديد') : mode === 'forgot' ? t('نسيتي كلمة السر؟') : t('تسجيل الدخول');

    return (
        <StoreLayout>
            <Head title={title} />
            <div className="mx-auto max-w-md px-5 pt-10 pb-6">
                <p className="font-ruqaa text-gold-500 text-center text-xl">{t('أهلاً بيكي')}</p>
                <h1 className="mt-1 text-center text-3xl font-bold text-plum-900">{title}</h1>

                {mode !== 'forgot' && (
                    <nav className="bg-plum-100/60 mt-6 grid grid-cols-2 gap-1 rounded-full p-1 text-sm font-semibold" aria-label={t('الحساب')}>
                        {(['login', 'register'] as const).map((m) => (
                            <Link
                                key={m}
                                href={route(m === 'login' ? 'account.login' : 'account.register')}
                                preserveScroll
                                className={cn('rounded-full py-2.5 text-center transition', mode === m ? 'bg-card text-plum-900 shadow-sm' : 'text-plum-900/60')}
                                aria-current={mode === m ? 'page' : undefined}
                            >
                                {m === 'login' ? t('تسجيل الدخول') : t('حساب جديد')}
                            </Link>
                        ))}
                    </nav>
                )}

                {mode === 'login' && <LoginForm />}
                {mode === 'register' && <RegisterForm />}
                {mode === 'forgot' && <Forgot />}

                <p className="text-muted-foreground mt-8 text-center text-sm">
                    {t('مش لازم حساب علشان تطلبي —')}{' '}
                    <Link href={route('home')} className="font-semibold text-plum-700 underline-offset-4 hover:underline">
                        {t('كمّلي تسوّق')}
                    </Link>
                </p>
            </div>
        </StoreLayout>
    );
}

function PhoneInput({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: string }) {
    return (
        <input
            data-error={!!error}
            className={cn(inputCls(error), 'text-start')}
            dir="ltr"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="01xxxxxxxxx"
            value={value}
            onChange={(e) => onChange(e.target.value)}
        />
    );
}

function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    return <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" value={value} onChange={(e) => onChange(e.target.value)} aria-hidden />;
}

function LoginForm() {
    const { t } = useI18n();
    const { data, setData, post, processing, errors } = useForm({ phone: '', password: '', website: '' });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('account.authenticate'), { onFinish: () => setData('password', '') });
    };

    return (
        <form onSubmit={submit} className="mt-6 space-y-4">
            <Field label={t('رقم الموبايل')} error={errors.phone}>
                <PhoneInput value={data.phone} onChange={(v) => setData('phone', v)} error={errors.phone} />
            </Field>
            <Field label={t('كلمة السر')} error={errors.password}>
                <PasswordInput autoComplete="current-password" value={data.password} onChange={(e) => setData('password', e.target.value)} error={errors.password} />
            </Field>
            <Honeypot value={data.website} onChange={(v) => setData('website', v)} />
            <button type="submit" disabled={processing} className={cn(primaryBtn, 'mt-2')}>
                {processing && <Loader2 className="size-5 animate-spin" />} {t('دخول')}
            </button>
            <p className="text-center">
                <Link href={route('account.forgot')} className="text-sm font-medium text-plum-700 underline-offset-4 hover:underline">
                    {t('نسيتي كلمة السر؟')}
                </Link>
            </p>
        </form>
    );
}

function RegisterForm() {
    const { t } = useI18n();
    const { data, setData, post, processing, errors } = useForm({ name: '', phone: '', password: '', website: '' });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('account.store'));
    };

    return (
        <form onSubmit={submit} className="mt-6 space-y-4">
            <Field label={t('الاسم')} error={errors.name}>
                <input className={inputCls(errors.name)} value={data.name} onChange={(e) => setData('name', e.target.value)} autoComplete="name" placeholder={t('مثال: سارة أحمد')} />
            </Field>
            <Field label={t('رقم الموبايل')} error={errors.phone} hint={t('لو طلبتي قبل كده بنفس الرقم، طلباتك هتظهر في حسابك بعد تأكيد الرقم.')}>
                <PhoneInput value={data.phone} onChange={(v) => setData('phone', v)} error={errors.phone} />
            </Field>
            <Field label={t('كلمة السر')} error={errors.password} hint={t('6 حروف أو أرقام على الأقل')}>
                <PasswordInput autoComplete="new-password" value={data.password} onChange={(e) => setData('password', e.target.value)} error={errors.password} />
            </Field>
            <Honeypot value={data.website} onChange={(v) => setData('website', v)} />
            <button type="submit" disabled={processing} className={cn(primaryBtn, 'mt-2')}>
                {processing && <Loader2 className="size-5 animate-spin" />} {t('اعملي حسابك')}
            </button>
        </form>
    );
}

/** No SMS/e-mail yet: the customer contacts us from the number on the account and the team sends a temporary password. */
function Forgot() {
    const { store } = usePage<{ store: StoreShared }>().props;
    const { t } = useI18n();
    const message = t('السلام عليكم، نسيت كلمة السر بتاعة حسابي في سُمو. ببعت من نفس الرقم المسجّل على الحساب.');

    return (
        <div className="mt-6 space-y-4">
            <div className="bg-card rounded-3xl p-5 text-sm leading-relaxed text-plum-900 ring-1 ring-black/5">
                <ol className="list-inside list-decimal space-y-1.5">
                    <li>{t('ابعتيلنا على واتساب أو كلّمينا من نفس الرقم اللي عليه الحساب.')}</li>
                    <li>{t('هنبعتلك كلمة سر مؤقتة على نفس الرقم.')}</li>
                    <li>{t('ادخلي بيها واختاري كلمة سر جديدة.')}</li>
                </ol>
                <p className="text-muted-foreground mt-3 text-xs">{t('علشان أمان حسابك، مش هنبعت كلمة السر لأي رقم تاني.')}</p>
            </div>
            {store.whatsapp && (
                <a href={waLink(store.whatsapp, message)} target="_blank" rel="noopener" className="flex h-14 items-center justify-center gap-2 rounded-full bg-[#25D366] text-[17px] font-semibold text-white shadow-lg shadow-black/10">
                    <WhatsAppIcon className="size-6" /> {t('ابعتيلنا على واتساب')}
                </a>
            )}
            {store.phone && (
                <a href={`tel:${store.phone}`} className="flex h-13 items-center justify-center gap-2 rounded-full text-base font-semibold text-plum-800 ring-1 ring-plum-800/25">
                    <Phone className="size-5" /> {t('كلّمينا')}
                </a>
            )}
            <p className="text-center">
                <Link href={route('account.login')} className="text-sm font-medium text-plum-700 underline-offset-4 hover:underline">
                    {t('رجوع لتسجيل الدخول')}
                </Link>
            </p>
        </div>
    );
}
