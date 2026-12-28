import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "ph-admin";
const lifetime = 60 * 60 * 12;

function equal(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function signature(expires: string) {
  return createHmac("sha256", process.env.ADMIN_PASSWORD!)
    .update(`${process.env.ADMIN_USERNAME}:${expires}`).digest("hex");
}

export async function signedIn() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !process.env.ADMIN_PASSWORD) return false;
  const [expires, mac] = token.split(".");
  return !!mac && Number(expires) > Date.now() && equal(mac, signature(expires));
}

const failures: number[] = [];

export async function signIn(username: string, password: string) {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) return "disabled";
  const now = Date.now();
  while (failures.length && failures[0] < now - 60000) failures.shift();
  if (failures.length >= 10) return "limited";
  if (!equal(password, secret) || !equal(username, process.env.ADMIN_USERNAME || "admin")) {
    failures.push(now);
    return "invalid";
  }
  failures.length = 0;
  const expires = String(now + lifetime * 1000);
  (await cookies()).set(cookieName, expires + "." + signature(expires), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: lifetime, path: "/",
  });
  return "ok";
}

export async function signOut() {
  (await cookies()).delete(cookieName);
}
