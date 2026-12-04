# Natourz frontend

Vite + React 18 + TypeScript, Tailwind, React Router v6, axios, TanStack Query. Standalone app: deploys to Vercel and talks to the Natours backend over CORS with a Bearer token.

## Run locally

```bash
npm install
cp .env.example .env     # optional, defaults already point at the backend
npm run dev              # http://localhost:5173
npm run build            # type-check + production build into dist/
```

| Variable | Default |
| --- | --- |
| `VITE_API_URL` | `https://natourz.enzonic.dev/api/v1` |
| `VITE_IMG_URL` | `https://natourz.enzonic.dev/img/tours` |
| `VITE_USER_IMG_URL` | `VITE_IMG_URL` with `/tours` swapped for `/users` |
| `VITE_WITH_CREDENTIALS` | off. Only for same-origin setups |

Variables are read at build time. Change one in Vercel, then redeploy.

## Deploy on Vercel

1. Push this folder to its own GitHub repository.
2. Vercel > Add New > Project > import the repo. Framework preset: Vite (auto). Build command `npm run build`, output `dist`.
3. Environment variables: `VITE_API_URL=https://natourz.enzonic.dev/api/v1` and `VITE_IMG_URL=https://natourz.enzonic.dev/img/tours`.
4. Deploy. `vercel.json` rewrites every path to `index.html`, so deep links like `/tours/:id` work.
5. Put the Vercel URL in the backend's `FRONTEND_URL` env var (see `backend-for-vercel.patch`). Without it the browser blocks every API call.

## Auth

The backend sets an httpOnly `jwt` cookie with `sameSite: strict`, which a different origin never sends. It also returns `token` in the login, signup and change-password response. The app stores that token and sends `Authorization: Bearer`, which the backend's `protect` accepts.

## API contract (read from the backend source)

| Area | Route | Notes |
| --- | --- | --- |
| Login | `POST /users/login` `{email, password}` | Returns `{status, token, data:{user}}` and sets httpOnly cookie `jwt` (`sameSite: strict`, `secure` in production). |
| Signup | `POST /users/signup` `{name, email, password, confirmPassword}` | Same response as login. |
| Logout | `GET /users/logout` | Requires auth. Clears the cookie. |
| Me | `GET /users/me` | `{data:{data:user}}`. |
| Update profile | `PATCH /users/updateMe` | **multipart/form-data** (`name`, `email`, optional `photo`). |
| Change password | `PATCH /users/changeMyPassword` `{oldPassword, newPassword, confirmNewPassword}` | Returns a fresh token. |
| Tours | `GET /tours`, `/tours/top-5-cheap`, `/tours/tours-within/...`, `/tours/:id` | Public. `/tours/:id` embeds `reviews`. List default limit is 100. |
| Tour write | `POST /tours` (JSON), `PATCH /tours/:id` (**multipart**), `DELETE /tours/:id` | `admin` or `lead-guide`. |
| Users | `GET /users` and friends | Admin only in practice: a typo in the backend (`lead-guid`) gives lead guides 403. |
| Reviews | `GET /reviews`, `GET /tours/:id/reviews` | Any logged-in user. |
| Booking | `GET /booking/checkout-session/:tourId` | Auth required. Returns `{status, session}`, the frontend redirects to `session.url`. |
| Images | `/img/tours/<file>`, `/img/users/<file>` | Static, from `public/img`. |
| Errors | `{status:"fail"\|"error", message}` | Dev mode also adds `err` and `stack`. |

Tour create requires: `name` (10 to 40 chars), `duration`, `maxGroupSize`, `difficulty` (easy/medium/difficult), `price`, `summary`, `imageCover` (a filename that already exists in `public/img/tours`).

## Notes

- Rate limit is 100 requests/hour: queries cache for 10 minutes and never refetch on focus, mount or reconnect.
- Admin screens show a "Needs admin role" state on 403.
- Tour create requires a cover filename that already exists on the server. Edit can upload a new cover.
