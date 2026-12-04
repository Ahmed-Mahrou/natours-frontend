import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { GuestOnly, RequireAuth } from './auth/guards';
import { PageSpinner } from './components/States';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import { Login, Signup } from './pages/AuthForms';

const TourDetail = lazy(() => import('./pages/TourDetail'));
const Account = lazy(() => import('./pages/Account'));
const Admin = lazy(() => import('./pages/Admin'));

export default function App() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="tours/:id" element={<TourDetail />} />
          <Route element={<GuestOnly />}>
            <Route path="login" element={<Login />} />
            <Route path="signup" element={<Signup />} />
          </Route>
          <Route element={<RequireAuth />}>
            <Route path="me" element={<Account />} />
          </Route>
          <Route element={<RequireAuth roles={['admin', 'lead-guide']} />}>
            <Route path="admin" element={<Admin />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
