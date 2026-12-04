import { Link } from 'react-router-dom';
import type { Tour } from '../lib/types';
import { tourImg } from '../lib/config';
import { cap, money } from '../lib/format';
import { Stars } from './Stars';

export function TourCard({ tour }: { tour: Tour }) {
  return (
    <Link
      to={`/tours/${tour._id}`}
      className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_1px_0_rgba(20,56,42,.08)] ring-1 ring-forest-800/10 transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-forest-100">
        {tour.imageCover && (
          <img
            src={tourImg(tour.imageCover)}
            alt={tour.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        )}
        <span className="absolute left-4 top-4 rounded-full bg-cream-50/95 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-forest-800">
          {cap(tour.difficulty)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 text-sm text-forest-900/70">
          <Stars value={tour.ratingsAverage} />
          <span>
            {tour.ratingsAverage.toFixed(1)}
            {tour.ratingsQuantity ? ` (${tour.ratingsQuantity})` : ''}
          </span>
        </div>
        <h3 className="mt-3 text-2xl leading-tight">{tour.name}</h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-forest-900/70">{tour.summary}</p>
        <div className="mt-5 flex items-end justify-between border-t border-forest-800/10 pt-4">
          <div className="text-sm text-forest-900/70">
            {tour.duration ? `${tour.duration} days` : ''}
            {tour.duration && tour.maxGroupSize ? ' · ' : ''}
            {tour.maxGroupSize ? `up to ${tour.maxGroupSize} people` : ''}
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-forest-900/50">From</div>
            <div className="font-display text-xl">{money(tour.price)}</div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function TourCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-3xl bg-white ring-1 ring-forest-800/10">
      <div className="aspect-[4/3] bg-forest-100" />
      <div className="space-y-3 p-6">
        <div className="h-3 w-24 rounded bg-forest-100" />
        <div className="h-6 w-2/3 rounded bg-forest-100" />
        <div className="h-3 w-full rounded bg-forest-100" />
        <div className="h-3 w-4/5 rounded bg-forest-100" />
      </div>
    </div>
  );
}
