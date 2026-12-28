export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/items") {
      // LIST_KEY secret'i tanımlıysa şifre zorunlu, değilse eski davranış
      if (env.LIST_KEY && request.headers.get("x-list-key") !== env.LIST_KEY)
        return Response.json({ error: "unauthorized" }, { status: 401 });
      if (request.method === "GET") {
        const data = await env.LIST_KV.get("items");
        return Response.json(data ? JSON.parse(data) : [], { headers: { "cache-control": "no-store" } });
      }
      if (request.method === "PUT") {
        const text = await request.text();
        if (text.length > 512 * 1024) return Response.json({ error: "too large" }, { status: 413 });
        let items; try { items = JSON.parse(text); } catch { return Response.json({ error: "bad json" }, { status: 400 }); }
        if (!Array.isArray(items) || items.length > 2000 ||
            items.some(i => !i || typeof i.name !== "string" || i.name.length > 200))
          return Response.json({ error: "invalid items" }, { status: 400 });
        await env.LIST_KV.put("items", JSON.stringify(items));
        return Response.json({ ok: true });
      }
      return Response.json({ error: "method" }, { status: 405 });
    }
    return env.ASSETS.fetch(request);
  }
};
