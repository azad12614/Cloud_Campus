import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import "./admin.css";

// The public site sets html to 50% font size and loads Bootstrap (index.html).
// Both clash with the admin, so switch them off while the admin is mounted and restore them after.
// Bootstrap utility classes use !important, so they would override Tailwind (p-4, flex-row, and more).
function AdminLayout() {
  useEffect(() => {
    const root = document.documentElement;
    const previousFontSize = root.style.fontSize;
    root.style.fontSize = "100%";

    const bootstrap = document.getElementById("bootstrap-css");
    if (bootstrap) bootstrap.disabled = true;

    return () => {
      root.style.fontSize = previousFontSize;
      if (bootstrap) bootstrap.disabled = false;
    };
  }, []);

  return (
    <div className="admin-root">
      <Outlet />
    </div>
  );
}

export default AdminLayout;
