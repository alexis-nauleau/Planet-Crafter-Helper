import { sessionCookie } from "../_lib/session.js";

const STEAM_OPENID = "https://steamcommunity.com/openid/login";
const CLAIMED_ID = /^https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/;

const redirect = (location, cookie) =>
  new Response(null, { status: 302, headers: { location, ...(cookie && { "set-cookie": cookie }) } });

export async function GET(request) {
  const url = new URL(request.url);
  const params = url.searchParams;
  const failed = () => redirect("/connexion?erreur=steam");

  if (params.get("openid.mode") !== "id_res") return failed();
  if (params.get("openid.return_to") !== `${url.origin}/api/auth/callback`) return failed();
  const steamId = CLAIMED_ID.exec(params.get("openid.claimed_id") ?? "")?.[1];
  if (!steamId) return failed();

  const check = new URLSearchParams(params);
  check.set("openid.mode", "check_authentication");
  const response = await fetch(STEAM_OPENID, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: check,
  });
  if (!response.ok || !/is_valid\s*:\s*true/.test(await response.text())) return failed();

  return redirect("/", sessionCookie(steamId));
}