export type Difficulty = 'easy' | 'medium' | 'difficult';

export interface Guide {
  _id: string;
  name: string;
  email?: string;
  role?: string;
  photo?: string;
}

export interface GeoPoint {
  type?: string;
  coordinates: [number, number]; // [lng, lat]
  address?: string;
  description?: string;
  day?: number;
}

export interface Tour {
  _id: string;
  id: string;
  name: string;
  slug?: string;
  duration?: number;
  durationWeeks?: number | null;
  maxGroupSize?: number;
  difficulty: Difficulty;
  ratingsAverage: number;
  ratingsQuantity?: number;
  price: number;
  priceDiscount?: number;
  summary: string;
  description?: string;
  imageCover?: string;
  images?: string[];
  startDates?: string[];
  startLocation?: GeoPoint;
  locations?: GeoPoint[];
  guides?: Guide[];
  reviews?: Review[];
}

export type Role = 'user' | 'guide' | 'lead-guide' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  photo?: string;
  role: Role;
  active?: boolean;
}

export interface Review {
  _id: string;
  review: string;
  rating: number;
  createdAt?: string;
  tour?: string | { _id: string; name: string };
  user?: { _id?: string; name: string; photo?: string } | string;
}

export interface ListEnvelope<T> {
  status: 'success';
  results: number;
  data: { data: T[] };
}
export interface OneEnvelope<T> {
  status: 'success';
  data: { data: T };
}
