import { Navigate } from "react-router-dom";
import useAuthStore from "../../stores/useAuthStore";

const HOME_BY_ROLE = {
  admin: "/",
  staff: "/kiosk",
};

function PrivateRoute({ children, allowedRoles }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const fallback = HOME_BY_ROLE[user?.role] || "/login";
    return <Navigate to={fallback} replace />;
  }

  return children;
}

export default PrivateRoute;
