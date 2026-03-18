import { NavLink, Outlet } from "react-router-dom";
import { useEffect } from "react";
import { useAuthStore } from "../../stores/auth.store";
import { useOrganizationStore } from "../../stores/organization.store";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/products", label: "Products" },
  { to: "/purchases", label: "Purchases" },
  { to: "/sales", label: "Sales" },
  { to: "/inventory", label: "Inventory" },
  { to: "/reports", label: "Reports" }
];

export function AppShell() {
  const { token, logout } = useAuthStore();
  const { organization, loadOrganization } = useOrganizationStore();

  useEffect(() => {
    if (token && !organization) {
      void loadOrganization(token);
    }
  }, [token, organization, loadOrganization]);

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">StockFlow</h1>
            <p className="text-sm text-slate-500">{organization?.name ?? "Loading organization..."}</p>
          </div>
          <button className="btn-muted" onClick={logout} type="button">
            Logout
          </button>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-5 md:flex-row">
        <nav className="card h-fit w-full p-2 md:w-52">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? "bg-brand-100 text-brand-900" : "text-slate-700 hover:bg-slate-100"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <main className="w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}