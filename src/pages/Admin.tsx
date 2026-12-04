import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useReviews, useTourMutations, useTours, useUsers } from '../hooks/queries';
import { ErrorNotice, ForbiddenNotice, Notice, PageSpinner } from '../components/States';
import { Field, FormError } from '../components/Field';
import { isForbidden } from '../lib/api';
import { money } from '../lib/format';
import type { Difficulty, Tour } from '../lib/types';

type Tab = 'tours' | 'users' | 'reviews';

function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-forest-800/10">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="border-b border-forest-800/10 text-xs uppercase tracking-wider text-forest-900/50">
          <tr>{head.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-forest-800/10">{children}</tbody>
      </table>
    </div>
  );
}

function Guard({ q, what, children }: { q: { isLoading: boolean; error: unknown; refetch: () => void }; what: string; children: React.ReactNode }) {
  if (q.isLoading) return <PageSpinner />;
  if (isForbidden(q.error)) return <ForbiddenNotice what={what} />;
  if (q.error) return <ErrorNotice message={(q.error as Error).message} onRetry={q.refetch} />;
  return <>{children}</>;
}

const NAME_MIN = 10;
const NAME_MAX = 40;
const blank = { name: '', duration: '5', maxGroupSize: '10', difficulty: 'easy' as Difficulty, price: '500', summary: '', description: '', imageCover: '' };

function TourForm({ tour, onDone }: { tour?: Tour; onDone: () => void }) {
  const m = useTourMutations();
  const [f, setF] = useState(
    tour
      ? { name: tour.name, duration: String(tour.duration ?? ''), maxGroupSize: String(tour.maxGroupSize ?? ''), difficulty: tour.difficulty, price: String(tour.price), summary: tour.summary, description: tour.description ?? '', imageCover: tour.imageCover ?? '' }
      : blank,
  );
  const [cover, setCover] = useState<File | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const busy = m.create.isPending || m.update.isPending;
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    const name = f.name.trim();
    if (name.length < NAME_MIN || name.length > NAME_MAX) return setErr(`Name must be ${NAME_MIN} to ${NAME_MAX} characters.`);
    if (!f.summary.trim()) return setErr('Summary is required.');
    if (!f.duration || !f.maxGroupSize || f.price === '') return setErr('Duration, group size and price are required.');
    if (!tour && !f.imageCover.trim()) return setErr('A cover image filename is required (the file must already exist on the server).');
    setErr(null);
    try {
      if (tour) {
        const fd = new FormData();
        fd.append('name', name);
        fd.append('summary', f.summary.trim());
        fd.append('description', f.description.trim());
        fd.append('duration', f.duration);
        fd.append('maxGroupSize', f.maxGroupSize);
        fd.append('price', f.price);
        fd.append('difficulty', f.difficulty);
        if (cover) fd.append('imageCover', cover);
        await m.update.mutateAsync({ id: tour._id, body: fd });
      } else {
        await m.create.mutateAsync({
          name, summary: f.summary.trim(), description: f.description.trim() || undefined,
          duration: Number(f.duration), maxGroupSize: Number(f.maxGroupSize), price: Number(f.price),
          difficulty: f.difficulty, imageCover: f.imageCover.trim(),
        });
      }
      onDone();
    } catch (error) {
      setErr((error as Error).message);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-3xl bg-white p-6 ring-1 ring-forest-800/10 sm:p-8" noValidate>
      <h3 className="text-2xl">{tour ? `Edit ${tour.name}` : 'New tour'}</h3>
      <FormError message={err} />
      <Field label={`Name (${NAME_MIN}-${NAME_MAX} characters)`} value={f.name} onChange={set('name')} />
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Duration (days)" type="number" min={1} value={f.duration} onChange={set('duration')} />
        <Field label="Max group size" type="number" min={1} value={f.maxGroupSize} onChange={set('maxGroupSize')} />
        <Field label="Price (USD)" type="number" min={0} value={f.price} onChange={set('price')} />
      </div>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Difficulty</span>
        <select className="input" value={f.difficulty} onChange={set('difficulty')}>
          <option value="easy">Easy</option><option value="medium">Medium</option><option value="difficult">Difficult</option>
        </select>
      </label>
      {tour ? (
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Replace cover image (optional)</span>
          <input type="file" accept="image/*" className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-cream-200 file:px-4 file:py-2 file:text-sm file:font-semibold" onChange={(e) => setCover(e.target.files?.[0] ?? null)} />
        </label>
      ) : (
        <Field label="Cover image filename" placeholder="tour-1-cover.jpg" value={f.imageCover} onChange={set('imageCover')} />
      )}
      <Field label="Summary" value={f.summary} onChange={set('summary')} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Description</span>
        <textarea className="input min-h-32" value={f.description} onChange={set('description')} />
      </label>
      <div className="flex gap-3">
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save tour'}</button>
        <button type="button" className="btn-outline" onClick={onDone}>Cancel</button>
      </div>
    </form>
  );
}

function ToursTab() {
  const q = useTours({ limit: 100 });
  const { remove } = useTourMutations();
  const [editing, setEditing] = useState<Tour | 'new' | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  if (editing) return <TourForm tour={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />;

  async function del(id: string) {
    setErr(null);
    try { await remove.mutateAsync(id); setConfirm(null); }
    catch (e) { setErr(isForbidden(e) ? 'Needs admin role to delete tours.' : (e as Error).message); }
  }

  return (
    <Guard q={q} what="tour management">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-forest-900/60">{q.data?.length ?? 0} tours</p>
        <button className="btn-primary !py-2.5" onClick={() => setEditing('new')}>New tour</button>
      </div>
      <FormError message={err} />
      {!q.data?.length ? <Notice title="No tours yet">Create the first one.</Notice> : (
        <Table head={['Tour', 'Difficulty', 'Days', 'Price', '']}>
          {q.data.map((t) => (
            <tr key={t._id}>
              <td className="px-4 py-3 font-medium"><Link to={`/tours/${t._id}`} className="hover:underline">{t.name}</Link></td>
              <td className="px-4 py-3 capitalize">{t.difficulty}</td>
              <td className="px-4 py-3">{t.duration ?? '–'}</td>
              <td className="px-4 py-3">{money(t.price)}</td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                {confirm === t._id ? (
                  <span className="inline-flex gap-2">
                    <button className="font-semibold text-red-700" onClick={() => del(t._id)} disabled={remove.isPending}>Confirm delete</button>
                    <button onClick={() => setConfirm(null)}>Cancel</button>
                  </span>
                ) : (
                  <span className="inline-flex gap-4">
                    <button className="font-semibold text-forest-700 hover:underline" onClick={() => setEditing(t)}>Edit</button>
                    <button className="text-red-700 hover:underline" onClick={() => setConfirm(t._id)}>Delete</button>
                  </span>
                )}
              </td>
            </tr>
          ))}
        </Table>
      )}
    </Guard>
  );
}

function UsersTab() {
  const q = useUsers();
  return (
    <Guard q={q} what="the users list">
      {!q.data?.length ? <Notice title="No users" /> : (
        <Table head={['Name', 'Email', 'Role']}>
          {q.data.map((u) => (
            <tr key={u._id}>
              <td className="px-4 py-3 font-medium">{u.name}</td>
              <td className="px-4 py-3">{u.email}</td>
              <td className="px-4 py-3 capitalize">{u.role}</td>
            </tr>
          ))}
        </Table>
      )}
    </Guard>
  );
}

function ReviewsTab() {
  const q = useReviews();
  const tours = useTours({ limit: 100 });
  const tourName = (id: string) => tours.data?.find((t) => t._id === id)?.name ?? '–';
  return (
    <Guard q={q} what="the reviews list">
      {!q.data?.length ? <Notice title="No reviews" /> : (
        <Table head={['Rating', 'Review', 'Tour', 'By']}>
          {q.data.map((r) => (
            <tr key={r._id}>
              <td className="px-4 py-3">{r.rating}★</td>
              <td className="max-w-md px-4 py-3">{r.review}</td>
              <td className="px-4 py-3">{typeof r.tour === 'object' ? r.tour.name : r.tour ? tourName(r.tour) : '–'}</td>
              <td className="px-4 py-3">{typeof r.user === 'object' ? r.user.name : '–'}</td>
            </tr>
          ))}
        </Table>
      )}
    </Guard>
  );
}

export default function Admin() {
  const [tab, setTab] = useState<Tab>('tours');
  return (
    <div className="container-x py-12 sm:py-16">
      <p className="eyebrow">Dashboard</p>
      <h1 className="mt-3 text-4xl sm:text-5xl">Admin</h1>
      <div className="mt-8 flex gap-2 border-b border-forest-800/10">
        {(['tours', 'users', 'reviews'] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-4 py-3 text-sm font-semibold capitalize ${tab === t ? 'border-clay-500 text-forest-900' : 'border-transparent text-forest-900/50 hover:text-forest-900'}`}>
            {t}
          </button>
        ))}
      </div>
      <div className="mt-8">
        {tab === 'tours' && <ToursTab />}
        {tab === 'users' && <UsersTab />}
        {tab === 'reviews' && <ReviewsTab />}
      </div>
    </div>
  );
}
