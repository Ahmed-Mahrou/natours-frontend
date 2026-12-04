const trim = (s: string) => s.replace(/\/+$/, '');

export const API_URL = trim(import.meta.env.VITE_API_URL || 'https://natourz.enzonic.dev/api/v1');
export const IMG_URL = trim(import.meta.env.VITE_IMG_URL || 'https://natourz.enzonic.dev/img/tours');
export const USER_IMG_URL = trim(
  import.meta.env.VITE_USER_IMG_URL || IMG_URL.replace(/\/tours$/, '/users'),
);

export const tourImg = (file?: string) => (file ? `${IMG_URL}/${file}` : '');
export const userImg = (file?: string) => `${USER_IMG_URL}/${file || 'default.jpg'}`;
