export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/compliment" && request.method === "POST") {
      const body = await request.text();
      const geminiRes = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY,
          },
          body,
        }
      );

      const data = await geminiRes.text();
      return new Response(data, {
        status: geminiRes.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
