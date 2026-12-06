import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import "./admin.css";

// The public CSS sets html to 50% font size. Reset it here so Tailwind and DaisyUI rem sizes are normal.
function AdminLayout() {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.fontSize;
    root.style.fontSize = "100%";
    return () => {
      root.style.fontSize = previous;
    };
  }, []);

  return (
    <div className="admin-root">
      <Outlet />
    </div>
  );
}

export default AdminLayout;
