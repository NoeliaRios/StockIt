import { FormEvent, useState } from "react";
import { useAuthStore } from "../stores/auth.store";

export function LoginPage() {
  const { login, loading, error } = useAuthStore();
  const [email, setEmail] = useState("admin@stockflow.local");
  const [password, setPassword] = useState("admin123");

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await login(email, password);
    } catch {
      // Store already captures error state.
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form className="card w-full max-w-md p-6" onSubmit={onSubmit}>
        <h1 className="text-2xl font-bold text-slate-900">StockFlow Login</h1>
        <p className="mt-1 text-sm text-slate-500">Use your organization credentials</p>

        <div className="mt-5">
          <label className="label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            className="input"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="mt-4">
          <label className="label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            className="input"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

        <button className="btn-primary mt-5 w-full" disabled={loading} type="submit">
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}