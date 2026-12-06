import { Outlet } from "react-router-dom";
import "./admin.css";

function AdminLayout() {
  return (
    <div className="admin-root">
      <Outlet />
    </div>
  );
}

export default AdminLayout;
