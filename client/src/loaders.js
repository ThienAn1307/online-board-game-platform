import { redirect } from "react-router-dom";
import { routes } from "./paths";

export const requireAuth = () => {
  if (!localStorage.getItem("token")) {
    return redirect(routes.login);
  }
  return null;
};

export const requireAdmin = () => {
  const auth = requireAuth();
  if (auth) return auth;

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  if (!user.is_admin) {
    // Redirect non-admins to game menu
    return redirect(routes.game);
  }
  return null;
};

export const logoutLoader = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  return redirect(routes.login);
};
