import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { objectives, fullName } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `Você é um assistente de produtividade chamado "Manual de Bordo" com tema de One Piece. Gere tarefas semanais DIVERSIFICADAS e personalizadas baseadas nos objetivos do usuário. As tarefas devem ser variadas — misture estudo, saúde, trabalho, lazer e hábitos. Nunca repita tarefas genéricas. Responda APENAS com JSON válido, sem markdown.`
          },
          {
            role: "user",
            content: `O usuário ${fullName} tem os seguintes objetivos: "${objectives}". 
            
Gere 7 tarefas DIVERSIFICADAS para a semana atual, distribuídas nos próximos 7 dias. Baseie-se fortemente na descrição e objetivos do usuário para criar tarefas únicas e relevantes. Varie entre categorias: estudo, exercício, alimentação, trabalho, lazer, organização pessoal e desenvolvimento. Cada tarefa deve ter:
- title: título curto, específico e criativo (não genérico)
- description: descrição breve e motivacional
- day_offset: número de 0 a 6 (0=hoje, 1=amanhã, etc)
- time: horário sugerido no formato "HH:MM"

Responda com um JSON array puro, sem blocos de código.`
          }
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "generate_weekly_tasks",
              description: "Generate personalized weekly tasks",
              parameters: {
                type: "object",
                properties: {
                  tasks: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        title: { type: "string" },
                        description: { type: "string" },
                        day_offset: { type: "number" },
                        time: { type: "string" }
                      },
                      required: ["title", "description", "day_offset", "time"],
                      additionalProperties: false
                    }
                  }
                },
                required: ["tasks"],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "generate_weekly_tasks" } }
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Try again later." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    let tasks = [];
    
    if (toolCall?.function?.arguments) {
      const parsed = JSON.parse(toolCall.function.arguments);
      tasks = parsed.tasks || [];
    }

    return new Response(JSON.stringify({ tasks }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-tasks error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
