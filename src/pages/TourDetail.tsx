import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTour, useTourReviews } from '../hooks/queries';
import { useAuth } from '../auth/AuthContext';
import { api, toApiError, isUnauthorized } from '../lib/api';
import { tourImg, userImg } from '../lib/config';
import { cap, fullDate, money, monthYear } from '../lib/format';
import { ErrorNotice, PageSpinner } from '../components/States';
import { Stars } from '../components/Stars';

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider2 text-forest-900/50">{label}</div>
      <div className="mt-1 font-display text-xl">{value}</div>
    </div>
  );
}

export default function TourDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: tour, isLoading, error, refetch } = useTour(id);
  const embedded = !!tour?.reviews?.length;
  const reviewsQ = useTourReviews(id, !!tour && !embedded && !!user);
  const reviews = tour?.reviews?.length ? tour.reviews : reviewsQ.data;
  const [active, setActive] = useState<string | null>(null);
  const [booking, setBooking] = useState<'idle' | 'loading' | 'unwired'>('idle');
  const [bookMsg, setBookMsg] = useState('');

  if (isLoading) return <PageSpinner />;
  if (error || !tour)
    return (
      <div className="container-x py-20">
        <ErrorNotice message={(error as Error)?.message ?? 'Tour not found'} onRetry={() => refetch()} />
      </div>
    );

  const gallery = [tour.imageCover, ...(tour.images ?? [])].filter(Boolean) as string[];
  const shown = active ?? gallery[0];
  const paragraphs = (tour.description ?? '').split(/\n+/).filter(Boolean);

  async function book() {
    if (!user) return;
    setBooking('loading');
    try {
      // Backend: GET /booking/checkout-session/:tourId (auth required) returns { status, session } (Stripe session; session.url).
      const { data } = await api.get(`/booking/checkout-session/${tour!._id}`);
      const url = data?.session?.url ?? data?.url;
      if (url) {
        window.location.assign(url);
        return;
      }
      throw new Error('The checkout endpoint did not return a payment URL.');
    } catch (e) {
      setBookMsg(toApiError(e).message);
      setBooking('unwired');
    }
  }

  return (
    <article>
      <div className="relative bg-forest-900">
        <div className="mx-auto max-w-[1600px]">
          {shown && <img src={tourImg(shown)} alt={tour.name} className="h-[52vh] w-full object-cover sm:h-[68vh]" />}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-transparent to-transparent" />
        <div className="container-x absolute inset-x-0 bottom-0 pb-8 text-cream-50 sm:pb-12">
          <p className="eyebrow !text-cream-300">{cap(tour.difficulty)} · {tour.duration ?? '–'} days</p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-tight sm:text-6xl">{tour.name}</h1>
        </div>
      </div>

      {gallery.length > 1 && (
        <div className="container-x -mt-1 flex gap-2 overflow-x-auto py-4">
          {gallery.map((g) => (
            <button
              key={g}
              onClick={() => setActive(g)}
              className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl ring-2 transition ${shown === g ? 'ring-clay-500' : 'ring-transparent opacity-70 hover:opacity-100'}`}
              aria-label="Show image"
            >
              <img src={tourImg(g)} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <div className="container-x grid gap-14 py-14 lg:grid-cols-[1fr_360px] lg:py-20">
        <div className="space-y-16">
          <section>
            <p className="font-display text-2xl leading-snug sm:text-3xl">{tour.summary}</p>
            <div className="mt-10 grid grid-cols-2 gap-8 border-y border-forest-800/10 py-8 sm:grid-cols-4">
              <Fact label="Duration" value={`${tour.duration ?? '–'} days`} />
              <Fact label="Group size" value={`Up to ${tour.maxGroupSize ?? '–'}`} />
              <Fact label="Difficulty" value={cap(tour.difficulty)} />
              <Fact label="Rating" value={`${tour.ratingsAverage.toFixed(1)} / 5`} />
            </div>
            <div className="mt-10 space-y-5 text-lg leading-relaxed text-forest-900/80">
              {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </section>

          {!!tour.startDates?.length && (
            <section>
              <h2 className="text-3xl">Next departures</h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {tour.startDates.slice(0, 8).map((d) => (
                  <li key={d} className="rounded-2xl bg-cream-100 px-5 py-4">
                    <div className="font-display text-xl">{monthYear(d)}</div>
                    <div className="text-sm text-forest-900/60">{fullDate(d)}</div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(tour.startLocation || !!tour.locations?.length) && (
            <section>
              <h2 className="text-3xl">The route</h2>
              <ol className="mt-8 space-y-0 border-l border-forest-800/20 pl-8">
                {tour.startLocation && (
                  <li className="relative pb-8">
                    <span className="absolute -left-[37px] top-1 h-4 w-4 rounded-full border-2 border-clay-500 bg-cream-50" />
                    <div className="eyebrow">Start</div>
                    <div className="mt-1 font-display text-xl">{tour.startLocation.description}</div>
                    {tour.startLocation.address && <div className="text-sm text-forest-900/60">{tour.startLocation.address}</div>}
                  </li>
                )}
                {tour.locations?.map((l, i) => (
                  <li key={i} className="relative pb-8 last:pb-0">
                    <span className="absolute -left-[37px] top-1 h-4 w-4 rounded-full bg-forest-800" />
                    <div className="eyebrow">Day {l.day ?? i + 1}</div>
                    <div className="mt-1 font-display text-xl">{l.description}</div>
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${l.coordinates[1]}&mlon=${l.coordinates[0]}#map=9/${l.coordinates[1]}/${l.coordinates[0]}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-forest-700 underline-offset-4 hover:underline"
                    >
                      View on map ↗
                    </a>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {!!tour.guides?.length && (
            <section>
              <h2 className="text-3xl">Your guides</h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {tour.guides.map((g) => (
                  <li key={g._id} className="flex items-center gap-4 rounded-2xl ring-1 ring-forest-800/10 p-4">
                    <img src={userImg(g.photo)} alt="" className="h-14 w-14 rounded-full bg-forest-100 object-cover" />
                    <div>
                      <div className="font-medium">{g.name}</div>
                      <div className="text-xs uppercase tracking-wider text-clay-500">
                        {g.role === 'lead-guide' ? 'Lead guide' : 'Tour guide'}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <div className="flex items-baseline justify-between">
              <h2 className="text-3xl">Traveller reviews</h2>
              <span className="text-sm text-forest-900/60">{tour.ratingsQuantity ?? 0} reviews</span>
            </div>
            {!embedded && !user ? (
              <p className="mt-6 rounded-2xl bg-cream-100 p-6 text-forest-900/70">
                <Link to="/login" state={{ from: `/tours/${tour._id}` }} className="font-semibold underline">Log in</Link> to read traveller reviews.
              </p>
            ) : reviewsQ.isLoading ? (
              <p className="mt-6 text-forest-900/60">Loading reviews…</p>
            ) : isUnauthorized(reviewsQ.error) ? (
              <p className="mt-6 text-forest-900/60">Log in to read reviews.</p>
            ) : reviewsQ.error ? (
              <p className="mt-6 text-red-700">{(reviewsQ.error as Error).message}</p>
            ) : !reviews?.length ? (
              <p className="mt-6 text-forest-900/60">No reviews yet.</p>
            ) : (
              <ul className="mt-6 grid gap-5 sm:grid-cols-2">
                {reviews.map((r) => {
                  const u = typeof r.user === 'object' ? r.user : undefined;
                  return (
                    <li key={r._id} className="rounded-2xl bg-white p-6 ring-1 ring-forest-800/10">
                      <div className="flex items-center gap-3">
                        <img src={userImg(u?.photo)} alt="" className="h-10 w-10 rounded-full bg-forest-100 object-cover" />
                        <div>
                          <div className="text-sm font-medium">{u?.name ?? 'Traveller'}</div>
                          <Stars value={r.rating} />
                        </div>
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-forest-900/80">{r.review}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl bg-forest-900 p-8 text-cream-50">
            <div className="text-xs uppercase tracking-wider2 text-cream-300">From</div>
            <div className="mt-1 font-display text-5xl">{money(tour.price)}</div>
            <div className="text-sm text-cream-200/70">per person</div>
            <ul className="mt-6 space-y-2 border-t border-cream-50/15 pt-6 text-sm text-cream-100/80">
              <li>{tour.duration ?? '–'} days with local guides</li>
              <li>Groups of up to {tour.maxGroupSize ?? '–'}</li>
              <li>{tour.startDates?.length ?? 0} departures scheduled</li>
            </ul>
            {user ? (
              <button onClick={book} disabled={booking === 'loading'} className="btn mt-8 w-full bg-clay-500 text-white hover:bg-clay-600">
                {booking === 'loading' ? 'Starting checkout…' : 'Book this tour'}
              </button>
            ) : (
              <Link to="/login" state={{ from: `/tours/${tour._id}` }} className="btn mt-8 w-full bg-clay-500 text-white hover:bg-clay-600">
                Log in to book
              </Link>
            )}
            {booking === 'unwired' && (
              <div role="status" className="mt-4 rounded-xl bg-cream-50/10 p-4 text-sm text-cream-100">
                <strong className="block">Booking is not wired yet.</strong>
                The checkout endpoint did not respond as expected ({bookMsg}).
              </div>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}
