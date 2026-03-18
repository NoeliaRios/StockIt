import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import { LoginPage } from "./pages/LoginPage";
import { useAuthStore } from "./stores/auth.store";

export default function App() {
  const token = useAuthStore((state) => state.token);

  if (!token) {
    return <LoginPage />;
  }

  return <RouterProvider router={router} />;
}