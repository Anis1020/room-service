import useRole from "../hooks/useRole";
import useAuth from "../hooks/useAuth";
import { Navigate } from "react-router-dom";
import LoadingSpinner from "../components/Shared/LoadingSpinner";

// eslint-disable-next-line react/prop-types
const AdminRoute = ({ children }) => {
  const [userRole, isLoading] = useRole();
  const { user, loading } = useAuth();

  if (loading || isLoading) {
    return <LoadingSpinner />;
  }
  if (user && userRole === "admin") {
    return children;
  }
  return <Navigate to="/" replace />;
};

export default AdminRoute;
