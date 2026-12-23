import { createClient } from "npm:@supabase/supabase-js@2";

const DAILY_LIMIT = 3; // gerações por pessoa a cada 24 horas

/**
 * Qual IA usar. Os dois falam o mesmo "idioma" (formato de chat da OpenAI):
 * - GEMINI_API_KEY: chave própria do Google AI Studio (usada no Supabase próprio)
 * - LOVABLE_API_KEY: chave do Lovable (só existe enquanto o app roda no Lovable Cloud)
 * O modelo do Gemini pode ser trocado pelo segredo GEMINI_MODEL, sem mexer no código.
 */
function aiProvider() {
  const gemini = Deno.env.get("GEMINI_API_KEY");
  if (gemini) {
    return {
      url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      key: gemini,
      model: Deno.env.get("GEMINI_MODEL") ?? "gemini-flash-latest",
    };
  }
  const lovable = Deno.env.get("LOVABLE_API_KEY");
  if (lovable) {
    return { url: "https://ai.gateway.lovable.dev/v1/chat/completions", key: lovable, model: "google/gemini-3-flash-preview" };
  }
  throw new Error("Nenhuma chave de IA configurada (GEMINI_API_KEY ou LOVABLE_API_KEY)");
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// A IA pode devolver algo fora do combinado: só passa adiante o que for válido
function cleanTasks(raw: unknown) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((t) => typeof t?.title === "string" && t.title.trim())
    .slice(0, 7)
    .map((t) => ({
      title: t.title.trim().slice(0, 120),
      description: typeof t.description === "string" ? t.description.slice(0, 500) : "",
      day_offset: Math.min(6, Math.max(0, Math.trunc(Number(t.day_offset)) || 0)),
      time: /^([01]\d|2[0-3]):[0-5]\d$/.test(t.time) ? t.time : "09:00",
    }));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } },
    );

    // 1. Quem está pedindo? A chave pública sozinha não identifica ninguém.
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer /i, "");
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user) return json({ error: "Entre na sua conta para gerar tarefas." }, 401);

    // 2. Ainda tem gerações hoje?
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error: usageError } = await admin
      .from("ai_usage").select("id", { count: "exact", head: true })
      .eq("user_id", user.id).gte("created_at", since);
    if (usageError) throw usageError;
    if ((count ?? 0) >= DAILY_LIMIT) {
      return json({ error: `Você já usou suas ${DAILY_LIMIT} gerações de hoje. Volte amanhã!` }, 429);
    }

    // 3. Objetivos vêm do banco, não do navegador
    const { data: profile, error: profileError } = await admin
      .from("profiles").select("full_name, objectives").eq("user_id", user.id).single();
    if (profileError) throw profileError;
    const fullName = profile.full_name.slice(0, 80);
    const objectives = profile.objectives.slice(0, 1000);

    const ai = aiProvider();

    // Registra antes de chamar a IA, para cliques repetidos não furarem o limite
    const { error: logError } = await admin.from("ai_usage").insert({ user_id: user.id });
    if (logError) throw logError;

    const response = await fetch(ai.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ai.key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: ai.model,
        messages: [
          {
            role: "system",
            content: `Você é um assistente de produtividade chamado "Manual de Bordo", com tema de uma tripulação pirata em alto-mar. Gere tarefas semanais DIVERSIFICADAS e personalizadas baseadas nos objetivos do usuário. As tarefas devem ser variadas — misture estudo, saúde, trabalho, lazer e hábitos. Nunca repita tarefas genéricas. Responda APENAS com JSON válido, sem markdown.`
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
      if (response.status === 429) return json({ error: "A IA está ocupada. Tente de novo em instantes." }, 429);
      if (response.status === 402) return json({ error: "A geração por IA está indisponível no momento." }, 402);
      const t = await response.text();
      console.error("Erro da IA:", response.status, t);
      throw new Error("Erro da IA");
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    const tasks = cleanTasks(
      toolCall?.function?.arguments ? JSON.parse(toolCall.function.arguments).tasks : [],
    );

    return json({ tasks });
  } catch (e) {
    // O detalhe técnico fica no log do servidor, não na tela da pessoa
    console.error("generate-tasks error:", e);
    return json({ error: "Não foi possível gerar as tarefas agora." }, 500);
  }
});
