import { useAuth } from "../auth/useAuth.js";

function Dashboard() {
  const { signOut } = useAuth();

  return (
    <div className="p-4">
      <h1 className="text-2xl">Admin</h1>
      <button type="button" className="d-btn d-btn-sm" onClick={signOut}>
        Sign out
      </button>
    </div>
  );
}

export default Dashboard;
