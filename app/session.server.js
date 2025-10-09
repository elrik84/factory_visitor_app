import { createCookieSessionStorage, redirect } from "@remix-run/node";
import invariant from "tiny-invariant";

import { getAdminById } from "~/models/admin.server";

invariant(process.env.SESSION_SECRET, "SESSION_SECRET must be set");

export const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: "__session",
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secrets: [process.env.SESSION_SECRET],
    secure: process.env.NODE_ENV === "production",
  },
});

const ADMIN_SESSION_KEY = "adminId";

export async function getSession(request) {
  const cookie = request.headers.get("Cookie");
  return sessionStorage.getSession(cookie);
}

export async function getAdminId(request) {
  const session = await getSession(request);
  const adminId = session.get(ADMIN_SESSION_KEY);
  return adminId;
}

export async function getAdmin(request) {
  const adminId = await getAdminId(request);
  if (adminId === undefined) return null;

  const admin = await getAdminById(adminId);
  if (admin) return admin;

  throw await logout(request);
}

export async function requireAdminId(
  request,
  redirectTo = new URL(request.url).pathname,
) {
  const adminId = await getAdminId(request);
  if (!adminId) {
    const searchParams = new URLSearchParams([["redirectTo", redirectTo]]);
    throw redirect(`/login?${searchParams}`);
  }
  return adminId;
}

export async function requireAdmin(request) {
  const adminId = await requireAdminId(request);

  const admin = await getAdminById(adminId);
  if (admin) return admin;

  throw await logout(request);
}

export async function createAdminSession({
  request,
  adminId,
  remember,
  redirectTo,
}) {
  const session = await getSession(request);
  session.set(ADMIN_SESSION_KEY, adminId);
  return redirect(redirectTo || "/", {
    headers: {
      "Set-Cookie": await sessionStorage.commitSession(session, {
        maxAge: remember
          ? 60 * 60 * 24 * 7 // 7 days
          : undefined,
      }),
    },
  });
}

export async function logout(request) {
  const session = await getSession(request);
  return redirect("/", {
    headers: {
      "Set-Cookie": await sessionStorage.destroySession(session),
    },
  });
}
