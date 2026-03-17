import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { image } = await req.json();
    if (!image) throw new Error("No image provided");

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: { url: image },
              },
              {
                type: "text",
                text: `Analyze this image and extract a color theme from it. Return a theme configuration with:
1. Colors in HSL format (just the values like "210 40% 98%") for: background, foreground, card, cardForeground, primary, primaryForeground, secondary, muted, mutedForeground, accent, border
2. Suggested emoji icons that match the mood/style of the image for: tasks, achievements, daily, weekly, ai, complete, star, welcome
3. Font suggestions (use web-safe or Google Fonts) for: display, body

The colors should form a cohesive, accessible palette inspired by the dominant colors in the image. Ensure good contrast between foreground and background.`
              }
            ]
          }
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "extract_theme",
              description: "Extract a UI theme from an image",
              parameters: {
                type: "object",
                properties: {
                  colors: {
                    type: "object",
                    properties: {
                      background: { type: "string" },
                      foreground: { type: "string" },
                      card: { type: "string" },
                      cardForeground: { type: "string" },
                      primary: { type: "string" },
                      primaryForeground: { type: "string" },
                      secondary: { type: "string" },
                      muted: { type: "string" },
                      mutedForeground: { type: "string" },
                      accent: { type: "string" },
                      border: { type: "string" }
                    },
                    required: ["background", "foreground", "card", "cardForeground", "primary", "primaryForeground", "secondary", "muted", "mutedForeground", "accent", "border"],
                    additionalProperties: false
                  },
                  icons: {
                    type: "object",
                    properties: {
                      tasks: { type: "string" },
                      achievements: { type: "string" },
                      daily: { type: "string" },
                      weekly: { type: "string" },
                      ai: { type: "string" },
                      complete: { type: "string" },
                      star: { type: "string" },
                      welcome: { type: "string" }
                    },
                    required: ["tasks", "achievements", "daily", "weekly", "ai", "complete", "star", "welcome"],
                    additionalProperties: false
                  },
                  fonts: {
                    type: "object",
                    properties: {
                      display: { type: "string" },
                      body: { type: "string" }
                    },
                    required: ["display", "body"],
                    additionalProperties: false
                  }
                },
                required: ["colors", "icons", "fonts"],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "extract_theme" } }
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required" }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI error:", response.status, t);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    let theme = null;

    if (toolCall?.function?.arguments) {
      theme = JSON.parse(toolCall.function.arguments);
    }

    return new Response(JSON.stringify({ theme }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-theme error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
