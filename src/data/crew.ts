export type CrewId =
  | "san" | "mark" | "lori" | "zefa" | "teo" | "amira"
  | "bento" | "nico" | "kai" | "wrash" | "brasa";

export interface CrewMember {
  id: CrewId;
  name: string;
  role: string;
  color: string;
  /** Frase dita ao concluir a quest */
  line: string;
}

export const CREW: Record<CrewId, CrewMember> = {
  san: { id: "san", name: "San", role: "Capitã", color: "#b48cf0", line: "O mar me deve. Eu cobro." },
  mark: { id: "mark", name: "Mark", role: "Vigia", color: "#7fc0cf", line: "Conferido. Desta vez." },
  lori: { id: "lori", name: "Lori", role: "Guardiã", color: "#8fb8ff", line: "Nada passou por mim." },
  zefa: { id: "zefa", name: "Zefa", role: "Estrategista", color: "#ffe08a", line: "Eu já sabia. Siga." },
  teo: { id: "teo", name: "Téo", role: "Navegador", color: "#e0b25e", line: "Esse caminho eu já andei." },
  amira: { id: "amira", name: "Amira", role: "Médica", color: "#6fd0a4", line: "Na dose certa, tudo cura." },
  bento: { id: "bento", name: "Bento", role: "Carpinteiro", color: "#f0925e", line: "Aguenta. Fui eu que fiz." },
  nico: { id: "nico", name: "Nico", role: "Mensageiro", color: "#9cc0e0", line: "Entregue. Não pergunte." },
  kai: { id: "kai", name: "Kai", role: "Só o músico", color: "#f07a86", line: "Fim da música. Fim deles." },
  wrash: { id: "wrash", name: "Wrash", role: "Faroleiro", color: "#ecc95a", line: "Velho? Chegue mais perto." },
  brasa: { id: "brasa", name: "Brasa", role: "Cozinheiro", color: "#ff9a5a", line: "No ponto. Quem é o próximo?" },
};

export const CREW_IDS = Object.keys(CREW) as CrewId[];

/** Tripulante fixo para uma tarefa: o mesmo id sempre cai no mesmo personagem */
export function crewFor(id: string): CrewId {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = ((h << 5) - h + id.charCodeAt(i)) | 0;
  return CREW_IDS[Math.abs(h) % CREW_IDS.length];
}
