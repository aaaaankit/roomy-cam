const DEFAULT_DATASET = {
  tone: "Witty, charming, smooth-talking, playful, no emojis",
  checkinTopics: ["drinking water", "eating something", "going for a walk"],
  notes: [
    "Keep compliments to one punchy sentence.",
    "Creatively connect the scanned object to their personality or looks."
  ]
};

// --- Zero-dependency VAPID JWT helpers ---
function b64uToBytes(str) {
  const pad = "=".repeat((4 - (str.length % 4)) % 4);
  const bin = atob((str + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function bytesToB64u(bytes) {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

const MIN_COMPLIMENT_INTERVAL_MS = 60 * 60 * 1000;
const MAX_COMPLIMENT_INTERVAL_MS = 4 * 60 * 60 * 1000;

function nextComplimentTime(from = Date.now()) {
  const interval = MIN_COMPLIMENT_INTERVAL_MS
    + Math.random() * (MAX_COMPLIMENT_INTERVAL_MS - MIN_COMPLIMENT_INTERVAL_MS);
  return String(Math.ceil(from + interval));
}

async function sendWebPush(subscription, env) {
  const pubBytes = b64uToBytes(env.VAPID_PUBLIC_KEY);
  const jwk = {
    kty: "EC",
    crv: "P-256",
    x: bytesToB64u(pubBytes.slice(1, 33)),
    y: bytesToB64u(pubBytes.slice(33, 65)),
    d: env.VAPID_PRIVATE_KEY
  };

  const key = await crypto.subtle.importKey(
    "jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]
  );

  const enc = new TextEncoder();
  const header = bytesToB64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const payload = bytesToB64u(enc.encode(JSON.stringify({
    aud: new URL(subscription.endpoint).origin,
    exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: "mailto:alerts@roomy-cam.app"
  })));

  const sig = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    key,
    enc.encode(`${header}.${payload}`)
  );

  const jwt = `${header}.${payload}.${bytesToB64u(new Uint8Array(sig))}`;

  return await fetch(subscription.endpoint, {
    method: "POST",
    headers: {
      TTL: "86400",
      Authorization: `vapid t=${jwt}, k=${env.VAPID_PUBLIC_KEY}`
    }
  });
}

async function getSubscriptions(env, listKey, legacyKey) {
  const saved = await env.DATASET_KV.get(listKey);
  const subscriptions = saved ? JSON.parse(saved) : [];
  if (!Array.isArray(subscriptions)) {
    throw new Error(`KV value "${listKey}" must be a JSON array`);
  }

  const legacy = await env.DATASET_KV.get(legacyKey);
  if (legacy) {
    const subscription = JSON.parse(legacy);
    if (!subscriptions.some((item) => item.endpoint === subscription.endpoint)) {
      subscriptions.push(subscription);
    }
    await env.DATASET_KV.put(listKey, JSON.stringify(subscriptions));
    await env.DATASET_KV.delete(legacyKey);
  }

  return subscriptions;
}

async function saveSubscription(env, listKey, legacyKey, subscription) {
  const subscriptions = await getSubscriptions(env, listKey, legacyKey);
  if (!subscriptions.some((item) => item.endpoint === subscription.endpoint)) {
    subscriptions.push(subscription);
    await env.DATASET_KV.put(listKey, JSON.stringify(subscriptions));
  }
  return subscriptions.length;
}

async function sendToSubscriptions(subscriptions, env) {
  const responses = await Promise.all(
    subscriptions.map((subscription) => sendWebPush(subscription, env))
  );
  return subscriptions.filter((_, index) =>
    responses[index].status !== 404 && responses[index].status !== 410
  );
}

async function sendAndPruneSubscriptions(env, listKey, subscriptions) {
  const active = await sendToSubscriptions(subscriptions, env);
  if (active.length !== subscriptions.length) {
    await env.DATASET_KV.put(listKey, JSON.stringify(active));
  }
  return active;
}

export default {
  // Hourly water reminders and randomized compliment reminders use separate subscriptions.
  async scheduled(event, env) {
    if (!env.DATASET_KV || !env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) return;

    if (event.cron === "*/15 * * * *") {
      const subscriptions = await getSubscriptions(
        env,
        "compliment_push_subs",
        "compliment_push_sub"
      );
      if (!subscriptions.length) return;

      const nextAtValue = await env.DATASET_KV.get("next_compliment_at");
      const nextAt = Number(nextAtValue);
      if (!nextAtValue || !Number.isFinite(nextAt)) {
        await env.DATASET_KV.put("next_compliment_at", nextComplimentTime());
        return;
      }

      if (Date.now() >= nextAt) {
        await sendAndPruneSubscriptions(
          env,
          "compliment_push_subs",
          subscriptions
        );
        await env.DATASET_KV.put("next_compliment_at", nextComplimentTime());
      }
      return;
    }

    const subscriptions = await getSubscriptions(env, "push_subs", "push_sub");
    if (subscriptions.length) {
      await sendAndPruneSubscriptions(env, "push_subs", subscriptions);
    }
  },

  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Return VAPID Public Key to frontend
    if (url.pathname === "/api/vapid-public-key" && request.method === "GET") {
      return new Response(JSON.stringify({ publicKey: env.VAPID_PUBLIC_KEY || "" }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    // 2. Save water reminder subscriptions in KV
    if (url.pathname === "/api/subscribe" && request.method === "POST") {
      const subscription = await request.json();
      if (typeof subscription?.endpoint !== "string" || !subscription.endpoint) {
        return new Response(JSON.stringify({ error: "Invalid push subscription" }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }
      const devices = await saveSubscription(
        env,
        "push_subs",
        "push_sub",
        subscription
      );
      return new Response(JSON.stringify({ ok: true, devices }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    if (url.pathname === "/api/subscribe-compliments" && request.method === "POST") {
      const subscription = await request.json();
      if (typeof subscription?.endpoint !== "string" || !subscription.endpoint) {
        return new Response(JSON.stringify({ error: "Invalid push subscription" }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }
      const devices = await saveSubscription(
        env,
        "compliment_push_subs",
        "compliment_push_sub",
        subscription
      );
      const nextAt = await env.DATASET_KV.get("next_compliment_at");
      if (!nextAt || !Number.isFinite(Number(nextAt))) {
        await env.DATASET_KV.put("next_compliment_at", nextComplimentTime());
      }
      return new Response(JSON.stringify({ ok: true, devices }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    // 3. Cute Water Reminder for Hourly Push Notification
    if (url.pathname === "/api/water-reminder" && request.method === "GET") {
      const targetName = env.TARGET_NAME || "babe";
      const prompt = `You are a loving, playful boyfriend. Write one short, cute, creative push notification reminding ${targetName} to drink water right now. Keep it under 15 words and do not use emojis.`;

      const geminiRes = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        }
      );

      const data = await geminiRes.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
        || `Hey ${targetName}, go grab a glass of water for me.`;
      return new Response(JSON.stringify({ text }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    if (url.pathname === "/api/compliment-reminder" && request.method === "GET") {
      const targetName = env.TARGET_NAME || "babe";
      const prompt = `Write one sweet, playful compliment addressed to ${targetName} for a phone notification. Use fewer than 8 words and 50 characters. No emojis. Return only the compliment.`;
      const geminiRes = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 30 }
          })
        }
      );

      const data = await geminiRes.json();
      let text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
        || `You're lovely, ${targetName}.`;
      const characters = Array.from(text);
      if (characters.length > 50) {
        const shortened = characters.slice(0, 49).join("");
        const lastSpace = shortened.lastIndexOf(" ");
        text = `${lastSpace > 0 ? shortened.slice(0, lastSpace) : shortened}…`;
      }
      return new Response(JSON.stringify({ text }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    // 4. PIN-protected Dataset API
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
        const body = await request.text();
        await env.DATASET_KV.put("dataset", body);
        return new Response(JSON.stringify({ ok: true }), {
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    // 5. In-App Random Check-In API
    if (url.pathname === "/api/checkin" && request.method === "POST") {
      const saved = env.DATASET_KV ? await env.DATASET_KV.get("dataset") : null;
      const dataset = saved ? JSON.parse(saved) : DEFAULT_DATASET;
      const topics = Array.isArray(dataset.checkinTopics) && dataset.checkinTopics.length
        ? dataset.checkinTopics
        : DEFAULT_DATASET.checkinTopics;
      const topic = topics[Math.floor(Math.random() * topics.length)];
      const targetName = env.TARGET_NAME || "babe";

      const prompt = `You are a loving, playful, slightly teasing boyfriend checking in on ${targetName}.
Topic: ${topic}.
Return ONLY valid JSON with these 3 short, creative, one-sentence strings (no emojis):
{
  "question": "A cute, creative reminder asking if ${targetName} has done this (${topic}) yet.",
  "yesReply": "A proud, affectionate boyfriend response (like 'I'm so proud of you' but more charming and fancy).",
  "noReply": "A cute, playful scolding (like 'Daddy is not happy with this' or playfully bossing them to go do it right now)."
}`;

      const geminiRes = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" }
          })
        }
      );

      const data = await geminiRes.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

      try {
        return new Response(JSON.stringify(JSON.parse(rawText)), {
          headers: { "Content-Type": "application/json" }
        });
      } catch {
        return new Response(JSON.stringify({
          question: `Quick check-in, ${targetName}—have you tried ${topic} today?`,
          yesReply: `That's my girl, ${targetName}. I'm so proud of you.`,
          noReply: `Daddy is not happy with this, ${targetName}. Go take care of yourself right now.`
        }), { headers: { "Content-Type": "application/json" } });
      }
    }

    // 6. Compliment Proxy
    if (url.pathname === "/api/compliment" && request.method === "POST") {
      const { image } = await request.json();
      const saved = env.DATASET_KV ? await env.DATASET_KV.get("dataset") : null;
      const dataset = saved ? JSON.parse(saved) : DEFAULT_DATASET;
      const targetName = env.TARGET_NAME || "there";

      const allNotes = Array.isArray(dataset.notes) ? [...dataset.notes] : [];
      for (let i = allNotes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allNotes[i], allNotes[j]] = [allNotes[j], allNotes[i]];
      }
      const pickedNotes = allNotes.slice(0, 2);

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
