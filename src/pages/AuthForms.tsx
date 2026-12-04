import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Field, FormError } from '../components/Field';
import { isEmail } from '../lib/format';
import { Spinner } from '../components/States';

function Shell({ title, sub, children, foot }: { title: string; sub: string; children: React.ReactNode; foot: React.ReactNode }) {
  return (
    <div className="container-x grid min-h-[80vh] items-center py-14 lg:grid-cols-2 lg:gap-20">
      <div className="mb-10 lg:mb-0">
        <p className="eyebrow">Natourz</p>
        <h1 className="mt-4 text-5xl leading-tight sm:text-6xl">{title}</h1>
        <p className="mt-4 max-w-md text-lg text-forest-900/70">{sub}</p>
      </div>
      <div className="rounded-3xl bg-white p-7 ring-1 ring-forest-800/10 sm:p-10">
        {children}
        <p className="mt-6 text-center text-sm text-forest-900/70">{foot}</p>
      </div>
    </div>
  );
}

type Errs = Record<string, string>;

export function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/';
  const [f, setF] = useState({ email: '', password: '' });
  const [errs, setErrs] = useState<Errs>({});
  const [apiErr, setApiErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const v: Errs = {};
    if (!isEmail(f.email)) v.email = 'Enter a valid email address.';
    if (!f.password) v.password = 'Enter your password.';
    setErrs(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    setApiErr(null);
    try {
      await login(f.email, f.password);
      nav(from, { replace: true });
    } catch (err) {
      setApiErr((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell title="Welcome back." sub="Log in to book tours and manage your account." foot={<>New here? <Link to="/signup" className="font-semibold underline">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormError message={apiErr} />
        <Field label="Email" type="email" autoComplete="email" value={f.email} error={errs.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Field label="Password" type="password" autoComplete="current-password" value={f.password} error={errs.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner className="h-4 w-4" />}Log in</button>
      </form>
    </Shell>
  );
}

export function Signup() {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errs, setErrs] = useState<Errs>({});
  const [apiErr, setApiErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    const v: Errs = {};
    if (f.name.trim().length < 2) v.name = 'Tell us your name.';
    if (!isEmail(f.email)) v.email = 'Enter a valid email address.';
    if (f.password.length < 8) v.password = 'Use at least 8 characters.';
    if (f.confirmPassword !== f.password) v.confirmPassword = 'Passwords do not match.';
    setErrs(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    setApiErr(null);
    try {
      await signup({ ...f, name: f.name.trim() });
      nav('/me', { replace: true });
    } catch (err) {
      setApiErr((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell title="Join the next trail." sub="One account for every departure." foot={<>Already a member? <Link to="/login" className="font-semibold underline">Log in</Link></>}>
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormError message={apiErr} />
        <Field label="Full name" autoComplete="name" value={f.name} error={errs.name} onChange={set('name')} />
        <Field label="Email" type="email" autoComplete="email" value={f.email} error={errs.email} onChange={set('email')} />
        <Field label="Password" type="password" autoComplete="new-password" value={f.password} error={errs.password} onChange={set('password')} />
        <Field label="Confirm password" type="password" autoComplete="new-password" value={f.confirmPassword} error={errs.confirmPassword} onChange={set('confirmPassword')} />
        <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner className="h-4 w-4" />}Create account</button>
      </form>
    </Shell>
  );
}
