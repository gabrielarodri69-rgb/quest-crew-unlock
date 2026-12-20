export type CrewId =
  | "san" | "mark" | "lori" | "zefa" | "teo" | "amira"
  | "bento" | "nico" | "kai" | "wrash" | "brasa";

import type { Mood } from "@/lib/crewMood";

export interface CrewMember {
  id: CrewId;
  name: string;
  role: string;
  color: string;
  /** Frase dita ao concluir a quest */
  line: string;
  /** Maré negra: medo do que vem do fundo */
  worried: string;
  /** Maldição: fala de fantasma, acusando quem deixou o barco afundar */
  ghost: string;
  /** Recaída: irritação com o marujo que vacilou */
  angry: string;
}

export const CREW: Record<CrewId, CrewMember> = {
  san: { id: "san", name: "San", role: "Capitã", color: "#b48cf0", line: "O mar me deve. Eu cobro.", worried: "Tem algo embaixo do casco. Não pare agora.", ghost: "Você nos condenou.", angry: "De novo, marujo? Na minha tripulação?" },
  mark: { id: "mark", name: "Mark", role: "Vigia", color: "#7fc0cf", line: "Conferido. Desta vez.", worried: "Vi uma sombra na água. Faça a próxima.", ghost: "Eu vigiei. Você deixou passar.", angry: "Anotei. E não vou esquecer." },
  lori: { id: "lori", name: "Lori", role: "Guardiã", color: "#8fb8ff", line: "Nada passou por mim.", worried: "Eu seguro o convés. Você segura a rotina.", ghost: "Protegi todos. Menos de você.", angry: "Eu te defendi. Não me faça arrepender." },
  zefa: { id: "zefa", name: "Zefa", role: "Estrategista", color: "#ffe08a", line: "Eu já sabia. Siga.", worried: "As estrelas sumiram. Não gosto disso.", ghost: "Eu tracei a rota. Você a afundou.", angry: "Eu previ isso. E odiei estar certa." },
  teo: { id: "teo", name: "Téo", role: "Navegador", color: "#e0b25e", line: "Esse caminho eu já andei.", worried: "Esse caminho escurece rápido demais.", ghost: "Você causou isso conosco.", angry: "Saímos da rota por sua causa." },
  amira: { id: "amira", name: "Amira", role: "Médica", color: "#6fd0a4", line: "Na dose certa, tudo cura.", worried: "Os sintomas começaram. Ainda tem cura.", ghost: "Não existe remédio para o que você fez.", angry: "Recaída. Conheço bem esse sintoma." },
  bento: { id: "bento", name: "Bento", role: "Carpinteiro", color: "#f0925e", line: "Aguenta. Fui eu que fiz.", worried: "O casco está rangendo. Ouviu isso?", ghost: "O barco aguentou. Você não.", angry: "Tapei esse buraco ontem. Ontem!" },
  nico: { id: "nico", name: "Nico", role: "Mensageiro", color: "#9cc0e0", line: "Entregue. Não pergunte.", worried: "Chegou um recado do fundo. Não é bom.", ghost: "Leve o recado: a culpa é sua.", angry: "Tenho um recado do convés: chega." },
  kai: { id: "kai", name: "Kai", role: "Só o músico", color: "#f07a86", line: "Fim da música. Fim deles.", worried: "A música parou sozinha.", ghost: "A última música foi para o nosso enterro.", angry: "Desafinou. Eu não gosto quando desafinam." },
  wrash: { id: "wrash", name: "Wrash", role: "Faroleiro", color: "#ecc95a", line: "Velho? Chegue mais perto.", worried: "O farol piscou. Ele nunca pisca.", ghost: "A luz apagou. Foi você quem soprou.", angry: "Tanto esforço pra voltar e você vacila?" },
  brasa: { id: "brasa", name: "Brasa", role: "Cozinheiro", color: "#ff9a5a", line: "No ponto. Quem é o próximo?", worried: "Até o peixe fugiu da panela.", ghost: "Agora somos nós no caldeirão.", angry: "Quer virar isca? Continue assim." },
};

export const CREW_IDS = Object.keys(CREW) as CrewId[];

/** Tripulante fixo para uma tarefa: o mesmo id sempre cai no mesmo personagem */
export function crewFor(id: string): CrewId {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = ((h << 5) - h + id.charCodeAt(i)) | 0;
  return CREW_IDS[Math.abs(h) % CREW_IDS.length];
}

/** Fala do tripulante de acordo com o humor do mar */
export function lineFor(id: CrewId, mood: Mood): string {
  const c = CREW[id];
  return mood === "calm" ? c.line : c[mood];
}

/**
 * Os 7 baús de almas. Cada dia perfeito durante a Maldição abre um baú,
 * e as almas guardadas nele voltam ao corpo. A capitã é a última a voltar.
 */
export const SOUL_CHESTS: CrewId[][] = [
  ["lori", "nico"], ["mark", "teo"], ["amira", "bento"], ["zefa"], ["brasa", "wrash"], ["kai"], ["san"],
];
