import { isIP } from "node:net";

export const dynamic = "force-dynamic";

async function forward(request: Request, path: "health" | "contact") {
  const origin = process.env.API_INTERNAL_URL || "http://127.0.0.1:4000";
  const headers = new Headers();
  if (path === "contact") {
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
      return Response.json({ ok: false }, { status: 415 });
    }
    headers.set("content-type", "application/json");
    // Traefik appends the directly connected client to the forwarded chain.
    const ip = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
    if (ip && isIP(ip)) headers.set("x-forwarded-for", ip);
  }
  try {
    const options: RequestInit & { duplex: "half" } = {
      method: request.method,
      body: request.body,
      duplex: "half",
      headers,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    };
    const result = await fetch(new URL("/api/" + path, origin), options);
    return Response.json({ ok: result.ok }, { status: result.status });
  } catch {
    return Response.json({ ok: false }, { status: 502 });
  }
}

type Context = { params: Promise<{ endpoint: string }> };

export async function GET(request: Request, { params }: Context) {
  if ((await params).endpoint !== "health") return new Response(null, { status: 404 });
  return forward(request, "health");
}

export async function POST(request: Request, { params }: Context) {
  if ((await params).endpoint !== "contact") return new Response(null, { status: 404 });
  return forward(request, "contact");
}
