const DEFAULT_DATASET = {
  userName: "Ankit",
  tone: "Witty, charming, smooth-talking, playful, no emojis",
  notes: [
    "Keep compliments to one punchy sentence.",
    "Creatively connect the scanned object to their personality or looks."
  ]
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Read dataset
    if (url.pathname === "/api/dataset" && request.method === "GET") {
      const saved = env.DATASET_KV ? await env.DATASET_KV.get("dataset") : null;
      return new Response(saved || JSON.stringify(DEFAULT_DATASET), {
        headers: { "Content-Type": "application/json" }
      });
    }

    // 2. Save dataset
    if (url.pathname === "/api/dataset" && request.method === "POST") {
      if (!env.DATASET_KV) {
        return new Response(JSON.stringify({ error: "DATASET_KV binding missing" }), {
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
      const body = await request.text();
      await env.DATASET_KV.put("dataset", body);
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    // 3. Gemini proxy
    if (url.pathname === "/api/compliment" && request.method === "POST") {
      const body = await request.text();
      const geminiRes = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body
        }
      );

      const data = await geminiRes.text();
      return new Response(data, {
        status: geminiRes.status,
        headers: { "Content-Type": "application/json" }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
