import { clearedCookie } from "../_lib/session.js";

export function GET() {
  return new Response(null, { status: 302, headers: { location: "/", "set-cookie": clearedCookie } });
}