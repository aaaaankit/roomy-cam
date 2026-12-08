const DEFAULT_DATASET = {
  tone: "Witty, charming, smooth-talking, playful, with emojis",
  notes: [
    "Keep compliments to one punchy sentence.",
    "Creatively connect the scanned object to their personality or looks.",
    "If a person in detected, assume its the person itself and compliment their looks rather than object."
  ]
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. PIN-protected Dataset API (GET & POST)
    if (url.pathname === "/api/dataset") {
      const pin = request.headers.get("x-editor-pin");
      if (!env.EDITOR_PIN || pin !== env.EDITOR_PIN) {
        return new Response(JSON.stringify({ error: "Invalid PIN" }), {
          status: 401,
          headers: { "Content-Type": "application/json" }
        });
      }

      if (request.method === "GET") {
        const saved = env.DATASET_KV ? await env.DATASET_KV.get("dataset") : null;
        return new Response(saved || JSON.stringify(DEFAULT_DATASET), {
          headers: { "Content-Type": "application/json" }
        });
      }

      if (request.method === "POST") {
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
    }

    // 2. Gemini Proxy (builds prompt server-side using secret TARGET_NAME)
    if (url.pathname === "/api/compliment" && request.method === "POST") {
      const { image } = await request.json();
      const saved = env.DATASET_KV ? await env.DATASET_KV.get("dataset") : null;
      const dataset = saved ? JSON.parse(saved) : DEFAULT_DATASET;
      const targetName = env.TARGET_NAME || "there";

      const allNotes = Array.isArray(dataset.notes) ? [...dataset.notes] : [];
      // Fisher-Yates shuffle
      for (let i = allNotes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allNotes[i], allNotes[j]] = [allNotes[j], allNotes[i]];
      }
      const pickedNotes = allNotes.slice(0, 2); // Change 2 to however many random notes you want

      const notesBlock = pickedNotes.length
        ? `\nOptionally weave in one of these details or styles if it fits naturally (do not force all of them):\n- ${pickedNotes.join("\n- ")}`
        : "";

      const prompt = `You are a ${dataset.tone} assistant. The user's name is ${targetName}. Identify the main object in this photo and write a single-sentence flirty compliment creatively connecting their name and the object.${notesBlock}`;

      const geminiRes = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: prompt },
                { inline_data: { mime_type: "image/jpeg", data: image } }
              ]
            }]
          })
        }
      );

      const data = await geminiRes.json();
      if (!geminiRes.ok) {
        return new Response(JSON.stringify({ error: data.error?.message || `HTTP ${geminiRes.status}` }), {
          status: geminiRes.status,
          headers: { "Content-Type": "application/json" }
        });
      }

      const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || `Looking good, ${targetName}.`;
      return new Response(JSON.stringify({ text }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
