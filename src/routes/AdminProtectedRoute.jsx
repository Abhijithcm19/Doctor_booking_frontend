import { Navigate } from "react-router-dom";
import { getAdminToken } from "../utils/adminApi";

const AdminProtectedRoute = ({ children }) =>
  getAdminToken() ? children : <Navigate to="/admin/login" replace />;

export default AdminProtectedRoute;
