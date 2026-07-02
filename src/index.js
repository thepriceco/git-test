export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders() });
    }

    if (request.method === "POST" && url.pathname === "/api/chat") {
      return handleChat(request, env, ctx);
    }

    if (request.method === "GET" && url.pathname === "/api/health") {
      return Response.json({ status: "ok", env: env.ENVIRONMENT });
    }

    return new Response("Not found", { status: 404 });
  },
};

// ── CORS ──────────────────────────────────────────────────────────────────────

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

// ── Chat handler ──────────────────────────────────────────────────────────────

async function handleChat(request, env, ctx) {
  const startMs = Date.now();
  let sessionId = null;
  let userMessage = null;

  try {
    const body = await request.json().catch(() => null);
    if (!body?.messages || !Array.isArray(body.messages)) {
      return Response.json(
        { error: "messages array required" },
        { status: 400, headers: corsHeaders() }
      );
    }

    const { messages, session_id } = body;
    sessionId = session_id || crypto.randomUUID();
    userMessage = messages.at(-1)?.content ?? "";

    // Persist incoming message to D1
    ctx.waitUntil(saveMessage(env, sessionId, "user", userMessage));

    const systemPrompt = {
      role: "system",
      content:
        "You are a helpful website assistant. Answer questions clearly and concisely. Be friendly and professional.",
    };

    const aiResponse = await runAI(env, [systemPrompt, ...messages]);
    const reply = aiResponse.response ?? "Sorry, I could not generate a response.";
    const latencyMs = Date.now() - startMs;

    // Persist AI reply to D1
    ctx.waitUntil(saveMessage(env, sessionId, "assistant", reply));

    // Log event to Analytics Engine
    ctx.waitUntil(
      trackEvent(env, {
        session_id: sessionId,
        event: "chat_message",
        latency_ms: latencyMs,
        input_length: userMessage.length,
        output_length: reply.length,
        environment: env.ENVIRONMENT ?? "production",
      })
    );

    return Response.json(
      { reply, session_id: sessionId },
      { headers: corsHeaders() }
    );
  } catch (err) {
    const latencyMs = Date.now() - startMs;

    ctx.waitUntil(
      trackEvent(env, {
        session_id: sessionId ?? "unknown",
        event: "chat_error",
        error: err.message,
        latency_ms: latencyMs,
        environment: env.ENVIRONMENT ?? "production",
      })
    );

    console.error("Chat error:", err);
    return Response.json(
      { error: "Internal server error" },
      { status: 500, headers: corsHeaders() }
    );
  }
}

// ── Workers AI via AI Gateway ─────────────────────────────────────────────────

async function runAI(env, messages) {
  const gatewayOptions =
    env.AI_GATEWAY_ID && env.CF_ACCOUNT_ID
      ? {
          gateway: {
            id: env.AI_GATEWAY_ID,
            skipCache: false,
            cacheTtl: 300,
            collectLog: true,
          },
        }
      : {};

  return env.AI.run(
    "@cf/meta/llama-3.1-8b-instruct",
    { messages, max_tokens: 512 },
    gatewayOptions
  );
}

// ── D1 persistence ────────────────────────────────────────────────────────────

async function saveMessage(env, sessionId, role, content) {
  if (!env.DB) return;
  try {
    await env.DB.prepare(
      "INSERT INTO messages (session_id, role, content, created_at) VALUES (?, ?, ?, ?)"
    )
      .bind(sessionId, role, content, new Date().toISOString())
      .run();
  } catch (err) {
    console.error("D1 write error:", err);
  }
}

// ── Analytics Engine tracking ─────────────────────────────────────────────────

function trackEvent(env, fields) {
  if (!env.ANALYTICS) return Promise.resolve();
  try {
    env.ANALYTICS.writeDataPoint({
      blobs: [
        fields.session_id,
        fields.event,
        fields.error ?? "",
        fields.environment,
      ],
      doubles: [
        fields.latency_ms ?? 0,
        fields.input_length ?? 0,
        fields.output_length ?? 0,
      ],
      indexes: [fields.session_id],
    });
  } catch (err) {
    console.error("Analytics write error:", err);
  }
  return Promise.resolve();
}
