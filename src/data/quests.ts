import jinbe from "@/assets/jinbe.png";
import robin from "@/assets/robin.png";
import sanji from "@/assets/sanji.png";
import nami from "@/assets/nami.png";
import luffy from "@/assets/luffy.png";
import zoro from "@/assets/zoro.png";
import chopper from "@/assets/chopper.png";
import franky from "@/assets/franky.png";
import brook from "@/assets/brook.png";
import usopp from "@/assets/usopp.png";

export interface Quest {
  id: string;
  title: string;
  description: string;
  character: string;
  image: string;
  colorVar: string;
  accentClass: string;
}

export const quests: Quest[] = [
  {
    id: "water",
    title: "Beber 500ml de água",
    description: "A cada 2 horas",
    character: "Jinbe",
    image: jinbe,
    colorVar: "--jinbe",
    accentClass: "crew-jinbe",
  },
  {
    id: "emails",
    title: "Conferir e-mails",
    description: "1ª hora de trabalho",
    character: "Robin",
    image: robin,
    colorVar: "--robin",
    accentClass: "crew-robin",
  },
  {
    id: "breakfast",
    title: "Tomar café da manhã",
    description: "Começar o dia com energia",
    character: "Sanji",
    image: sanji,
    colorVar: "--sanji",
    accentClass: "crew-sanji",
  },
  {
    id: "study",
    title: "Estudar 20 min",
    description: "Assunto da semana",
    character: "Nami",
    image: nami,
    colorVar: "--nami",
    accentClass: "crew-nami",
  },
  {
    id: "lunch",
    title: "Almoçar",
    description: "Refeição completa",
    character: "Luffy",
    image: luffy,
    colorVar: "--luffy",
    accentClass: "crew-luffy",
  },
  {
    id: "train",
    title: "Treinar",
    description: "Exercício físico",
    character: "Zoro",
    image: zoro,
    colorVar: "--zoro",
    accentClass: "crew-zoro",
  },
  {
    id: "fruit",
    title: "Comer uma fruta 🍎",
    description: "Lanche saudável",
    character: "Chopper",
    image: chopper,
    colorVar: "--chopper",
    accentClass: "crew-chopper",
  },
  {
    id: "work-check",
    title: "Conferir etapas do trabalho",
    description: "Verificar progresso",
    character: "Franky",
    image: franky,
    colorVar: "--franky",
    accentClass: "crew-franky",
  },
  {
    id: "afternoon-snack",
    title: "Café da tarde com frutas",
    description: "Finalizar o dia",
    character: "Brook",
    image: brook,
    colorVar: "--brook",
    accentClass: "crew-brook",
  },
];

export const bonusCharacter = {
  character: "Usopp",
  image: usopp,
  colorVar: "--usopp",
};
