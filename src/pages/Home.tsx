import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTours } from '../hooks/queries';
import { TourCard, TourCardSkeleton } from '../components/TourCard';
import { ErrorNotice, Notice } from '../components/States';
import { tourImg } from '../lib/config';
import { cap } from '../lib/format';

const FIELDS = 'name,summary,duration,maxGroupSize,difficulty,ratingsAverage,ratingsQuantity,price,imageCover,slug';
const LEVELS = ['all', 'easy', 'medium', 'difficult'] as const;

export default function Home() {
  const { data, isLoading, error, refetch } = useTours({ fields: FIELDS, sort: '-ratingsAverage,price', limit: 12 });
  const [params, setParams] = useSearchParams();
  const booked = params.get('booked') === 'true';
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('all');
  const tours = useMemo(() => (data ?? []).filter((t) => level === 'all' || t.difficulty === level), [data, level]);
  const stats = useMemo(() => {
    if (!data?.length) return null;
    const days = data.map((t) => t.duration).filter((d): d is number => !!d);
    const avg = data.reduce((n, t) => n + t.ratingsAverage, 0) / data.length;
    const out: [string, string][] = [[String(data.length), 'routes to choose from']];
    if (days.length) out.push([`${Math.min(...days)}–${Math.max(...days)}`, 'days per trip']);
    out.push([`${avg.toFixed(1)}★`, 'average rating']);
    return out;
  }, [data]);
  const heroImg = data?.find((t) => t.imageCover)?.imageCover;

  return (
    <>
      {booked && (
        <div role="status" className="bg-forest-700 px-5 py-3 text-center text-sm text-cream-50">
          Payment received. Your booking is confirmed.{' '}
          <button className="ml-2 underline" onClick={() => setParams({}, { replace: true })}>Dismiss</button>
        </div>
      )}
      <section className="relative isolate overflow-hidden bg-forest-900 text-cream-50">
        {heroImg && (
          <img src={tourImg(heroImg)} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-50" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-950 via-forest-900/60 to-forest-900/30" />
        <div className="container-x flex min-h-[78vh] flex-col justify-end pb-16 pt-32 sm:pb-24">
          <p className="eyebrow !text-cream-300">Small-group adventures</p>
          <h1 className="mt-5 max-w-3xl text-5xl leading-[1.02] sm:text-7xl">
            Go further <em className="font-normal text-cream-300">with fewer people.</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream-100/80">
            Hand-built routes, local guides and small groups. Wild places, the way they are meant to be seen.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#tours" className="btn bg-cream-50 text-forest-900 hover:bg-cream-200">Explore tours</a>
            <Link to="/signup" className="btn border border-cream-50/40 text-cream-50 hover:bg-cream-50/10">Create account</Link>
          </div>
        </div>
      </section>

      {stats && (
        <section className="border-b border-forest-800/10 bg-cream-100">
          <div className="container-x grid grid-cols-3 gap-4 py-8 text-center sm:py-10">
            {stats.map(([a, b]) => (
              <div key={b}>
                <div className="font-display text-2xl sm:text-4xl">{a}</div>
                <div className="mt-1 text-xs text-forest-900/60 sm:text-sm">{b}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="tours" className="container-x scroll-mt-16 py-20 sm:py-28">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">The collection</p>
            <h2 className="mt-3 text-4xl sm:text-5xl">Choose your trail</h2>
          </div>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="tablist" aria-label="Difficulty">
            {LEVELS.map((l) => (
              <button
                key={l}
                role="tab"
                aria-selected={level === l}
                onClick={() => setLevel(l)}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
                  level === l ? 'border-forest-800 bg-forest-800 text-cream-50' : 'border-forest-800/20 hover:border-forest-800'
                }`}
              >
                {cap(l)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12">
          {error ? (
            <ErrorNotice message={(error as Error).message} onRetry={() => refetch()} />
          ) : isLoading ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 6 }, (_, i) => <TourCardSkeleton key={i} />)}
            </div>
          ) : tours.length === 0 ? (
            <Notice
              title="No tours here yet"
              action={level !== 'all' ? <button className="btn-outline" onClick={() => setLevel('all')}>Show all tours</button> : undefined}
            >
              {level !== 'all' ? `No ${level} tours are available right now.` : 'New routes are being planned. Check back soon.'}
            </Notice>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {tours.map((t) => <TourCard key={t._id} tour={t} />)}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
