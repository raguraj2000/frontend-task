import { Navigate, Outlet, Route, Routes } from 'react-router';
import { useIsLoggedIn } from '@/store/authStore';
import { DeliveriesPage } from '@/pages/DeliveriesPage';
import { LoginPage } from '@/pages/LoginPage';

// Logged-in pages. Not logged in -> /login
function RequireAuth() {
  return useIsLoggedIn() ? <Outlet /> : <Navigate to='/login' replace />;
}

// Login page. Already logged in -> /
function GuestOnly() {
  return useIsLoggedIn() ? <Navigate to='/' replace /> : <Outlet />;
}

// When the refresh token expires, api.ts calls signOut(),
// RequireAuth re-renders and sends the user to /login.
export default function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path='/login' element={<LoginPage />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route path='/' element={<DeliveriesPage />} />
      </Route>

      <Route path='*' element={<Navigate to='/' replace />} />
    </Routes>
  );
}
