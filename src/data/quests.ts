import type { CrewId } from "@/data/crew";

export interface Quest {
  id: string;
  title: string;
  description: string;
  crew: CrewId;
  /** Horário sugerido, só para ordenar o dia */
  time: string;
}

// Os ids antigos foram mantidos para não perder o progresso já salvo no banco.
export const quests: Quest[] = [
  { id: "plan-day", title: "Planejar o dia", description: "Antes de qualquer coisa", crew: "zefa", time: "07:00" },
  { id: "breakfast", title: "Tomar café da manhã", description: "Começar o dia com energia", crew: "bento", time: "07:30" },
  { id: "water", title: "Beber 500ml de água", description: "A cada 2 horas", crew: "lori", time: "09:00" },
  { id: "train", title: "Treinar", description: "Exercício físico", crew: "san", time: "10:00" },
  { id: "fruit", title: "Comer uma fruta", description: "Lanche saudável", crew: "amira", time: "11:00" },
  { id: "lunch", title: "Almoçar", description: "Refeição completa", crew: "brasa", time: "12:30" },
  { id: "work-check", title: "Conferir etapas do trabalho", description: "Verificar progresso", crew: "mark", time: "14:00" },
  { id: "emails", title: "Conferir e-mails", description: "Caixa de entrada em dia", crew: "nico", time: "15:00" },
  { id: "study", title: "Estudar 20 min", description: "Assunto da semana", crew: "teo", time: "16:00" },
  { id: "afternoon-snack", title: "Café da tarde", description: "Pausa antes do fim do dia", crew: "kai", time: "17:00" },
  { id: "journal", title: "Escrever no diário", description: "Como foi a travessia de hoje", crew: "wrash", time: "22:00" },
];
