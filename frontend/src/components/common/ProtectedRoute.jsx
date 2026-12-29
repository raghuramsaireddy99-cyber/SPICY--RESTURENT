import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { isValidJwt, logout } from '../../redux/slices/authSlice';

export default function ProtectedRoute({ children, role }) {
  const { isAuthenticated, user, token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const location = useLocation();

  const hasValidSession = isAuthenticated && Boolean(user) && isValidJwt(token);

  useEffect(() => {
    if (!hasValidSession && (token || user)) {
      dispatch(logout());
    }
  }, [hasValidSession, token, user, dispatch]);

  if (!hasValidSession) {
    const loginPath = role === 'ADMIN' ? '/admin/login' : '/login';
    return <Navigate to={loginPath} state={{ from: location.pathname }} replace />;
  }

  if (role && user?.role !== role) {
    const loginPath = role === 'ADMIN' ? '/admin/login' : '/login';
    return <Navigate to={loginPath} state={{ from: location.pathname }} replace />;
  }

  return children;
}
