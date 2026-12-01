import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { env } from "@/lib/env";
import type { AdminRole } from "@/db/schema";

const MAX_AGE_SEC = 60 * 60 * 12;

export type SessionPayload = { sub: string; role: AdminRole };

const key = () => new TextEncoder().encode(env().AUTH_SECRET);

export async function createSession(adminId: string, role: AdminRole) {
  const token = await new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(adminId)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SEC}s`)
    .sign(key());

  (await cookies()).set(env().ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SEC,
  });
}

export async function readSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(env().ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (!payload.sub) return null;
    return { sub: payload.sub, role: payload.role as AdminRole };
  } catch {
    return null;
  }
}

export async function destroySession() {
  (await cookies()).delete(env().ADMIN_SESSION_COOKIE);
}
