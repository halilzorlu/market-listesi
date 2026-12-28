export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/items") {
      if (request.method === "GET") {
        const data = await env.LIST_KV.get("items");
        return Response.json(data ? JSON.parse(data) : []);
      }
      if (request.method === "PUT") {
        const items = await request.json();
        await env.LIST_KV.put("items", JSON.stringify(items));
        return Response.json({ ok: true });
      }
    }
    return env.ASSETS.fetch(request);
  }
};
