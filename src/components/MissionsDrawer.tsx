import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Plus, Trash2, Edit3, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ConfettiEffect from "@/components/ConfettiEffect";
import { useQuests } from "@/hooks/useQuests";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import CompletionTags from "@/components/CompletionTags";
import luffy from "@/assets/luffy.png";
import zoro from "@/assets/zoro.png";

const CHARACTER_ICONS: Record<string, string> = {
  Jinbe: "🌊",
  Robin: "📚",
  Sanji: "🍳",
  Nami: "🧭",
  Luffy: "🥩",
  Zoro: "⚔️",
  Chopper: "🍎",
  Franky: "🔧",
  Brook: "🎵",
  Usopp: "🎯",
};

export default function MissionsDrawer() {
  const { quests: missions, loading, addQuest, editQuest, removeQuest, toggleQuest } = useQuests();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [tagInfo, setTagInfo] = useState({ show: false, x: 0, y: 0 });
  const [showConfetti, setShowConfetti] = useState(false);
  const { playComplete, playUncheck } = useSoundEffects();

  const cyan = "#00FFFF";
  const doneCount = missions.filter((m) => m.done).length;
  const allDone = missions.length > 0 && doneCount === missions.length;

  // Confete só quando a pessoa termina agora, não ao abrir a página já completa
  const prevAllDone = useRef<boolean | null>(null);
  useEffect(() => {
    if (loading) return;
    if (allDone && prevAllDone.current === false) {
      setShowConfetti(false);
      setTimeout(() => setShowConfetti(true), 50);
    }
    prevAllDone.current = allDone;
  }, [allDone, loading]);
  const progressPct = missions.length > 0 ? Math.round((doneCount / missions.length) * 100) : 0;

  const toggleDone = (id: string, wasDone: boolean, e: React.MouseEvent) => {
    const { clientX: x, clientY: y } = e;
    if (wasDone) {
      playUncheck();
    } else {
      playComplete();
      setTagInfo({ show: false, x: 0, y: 0 });
      setTimeout(() => setTagInfo({ show: true, x, y }), 10);
    }
    toggleQuest(id);
  };

  const startEdit = (m: { id: string; title: string; description: string }) => {
    setEditingId(m.id);
    setEditTitle(m.title);
    setEditDesc(m.description);
  };

  const saveEdit = async () => {
    if (!editingId || !editTitle.trim()) return;
    if (await editQuest(editingId, editTitle, editDesc)) setEditingId(null);
  };

  const addMission = async () => {
    if (!newTitle.trim()) return;
    if (!(await addQuest(newTitle, newDesc))) return; // falhou: mantém o texto digitado
    setNewTitle("");
    setNewDesc("");
    setShowAdd(false);
  };

  return (
    <>
      <CompletionTags show={tagInfo.show} x={tagInfo.x} y={tagInfo.y} />
      <ConfettiEffect active={showConfetti} />
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="sm" className="font-display tracking-wide" style={{ color: cyan }}>
            🏴‍☠️ Quests
          </Button>
        </SheetTrigger>
        <SheetContent
          side="right"
          className="w-[340px] sm:w-[420px] border-l overflow-y-auto p-0"
          style={{
            backgroundColor: "rgba(8, 20, 45, 0.96)",
            borderColor: `${cyan}55`,
            boxShadow: `inset 0 0 60px -20px ${cyan}15, -4px 0 30px -10px ${cyan}20`,
          }}
        >
          <div className="absolute inset-y-0 left-0 w-[2px]" style={{ background: `linear-gradient(to bottom, transparent, ${cyan}60, transparent)` }} />

          <div className="relative px-6 pt-6 pb-4">
            <Avatar className="absolute top-4 left-4 h-10 w-10 ring-2" style={{ ["--tw-ring-color" as string]: cyan }}>
              <AvatarImage src={luffy} alt="Luffy" />
              <AvatarFallback>L</AvatarFallback>
            </Avatar>
            <Avatar className="absolute top-4 right-12 h-10 w-10 ring-2" style={{ ["--tw-ring-color" as string]: cyan }}>
              <AvatarImage src={zoro} alt="Zoro" />
              <AvatarFallback>Z</AvatarFallback>
            </Avatar>

            <SheetHeader className="pt-8">
              <SheetTitle className="font-display text-2xl tracking-wider text-center" style={{ color: cyan }}>
                ⚔️ Quests
              </SheetTitle>
            </SheetHeader>

            <div className="mt-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-display tracking-wide" style={{ color: `${cyan}cc` }}>
                  Progresso do dia
                </span>
                <span className="text-xs font-semibold" style={{ color: cyan }}>
                  {doneCount}/{missions.length} — {progressPct}%
                </span>
              </div>
              <div className="h-3 w-full rounded-full overflow-hidden" style={{ backgroundColor: "rgba(0,255,255,0.08)" }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${cyan}90, ${cyan}, ${cyan}90)`,
                    backgroundSize: "200% 100%",
                  }}
                  initial={{ width: "0%" }}
                  animate={{
                    width: `${progressPct}%`,
                    backgroundPosition: ["0% 0%", "100% 0%", "0% 0%"],
                  }}
                  transition={{
                    width: { duration: 0.5, ease: "easeOut" },
                    backgroundPosition: { duration: 3, repeat: Infinity, ease: "linear" },
                  }}
                />
              </div>
            </div>
          </div>

          <div className="px-5 pb-6 space-y-3">
            <AnimatePresence>
              {missions.map((m, i) => (
                <motion.div
                  key={m.id}
                  className="relative rounded-2xl p-4"
                  style={{
                    backgroundColor: m.done ? "rgba(0,255,255,0.06)" : "rgba(12, 30, 60, 0.9)",
                    borderWidth: 1,
                    borderStyle: "solid",
                    borderColor: m.done ? `${cyan}40` : `${cyan}20`,
                  }}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 40 }}
                  transition={{ delay: i * 0.04, duration: 0.3 }}
                >
                  {editingId === m.id ? (
                    <div className="space-y-2">
                      <Input maxLength={120} value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="text-sm bg-transparent text-white" style={{ borderColor: `${cyan}40` }} />
                      <Textarea maxLength={500} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="text-xs min-h-[50px] bg-transparent text-white" style={{ borderColor: `${cyan}40` }} />
                      <Button size="sm" onClick={saveEdit} className="w-full" style={{ backgroundColor: cyan, color: "#0a1932" }}>
                        <Check className="h-3 w-3 mr-1" /> Salvar
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <div className="pt-0.5">
                        <Checkbox
                          checked={m.done}
                          aria-label={`Concluir ${m.title}`}
                          onClick={(e) => toggleDone(m.id, m.done, e)}
                          className="border-2"
                          style={{
                            borderColor: m.done ? cyan : `${cyan}60`,
                            backgroundColor: m.done ? cyan : "transparent",
                            color: m.done ? "#0a1932" : undefined,
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0" style={{ backgroundColor: `${cyan}12` }}>
                        <img src={m.image} alt={m.character} className="w-6 h-6 rounded-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-base">{CHARACTER_ICONS[m.character] || "⚓"}</span>
                          <p className={`text-sm font-semibold transition-all ${m.done ? "line-through opacity-60" : ""}`} style={{ color: m.done ? `${cyan}99` : "white" }}>
                            {m.title}
                          </p>
                        </div>
                        <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.5)" }}>{m.description}</p>
                        <p className="text-[10px] mt-1 font-display tracking-wide" style={{ color: `${cyan}80` }}>{m.character}</p>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <button aria-label={`Editar ${m.title}`} onClick={() => startEdit(m)} className="p-1.5 rounded-lg transition-colors hover:bg-white/10">
                          <Edit3 className="h-3.5 w-3.5" style={{ color: cyan }} />
                        </button>
                        <button aria-label={`Excluir ${m.title}`} onClick={() => removeQuest(m.id)} className="p-1.5 rounded-lg transition-colors hover:bg-red-500/20">
                          <Trash2 className="h-3.5 w-3.5 text-red-400" />
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {showAdd ? (
              <motion.div
                className="rounded-2xl p-4 space-y-2"
                style={{ backgroundColor: "rgba(12, 30, 60, 0.9)", borderWidth: 1, borderStyle: "solid", borderColor: `${cyan}40` }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Input maxLength={120} value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Título da quest" className="text-sm bg-transparent text-white placeholder:text-white/40" style={{ borderColor: `${cyan}30` }} />
                <Textarea maxLength={500} value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Descrição" className="text-xs min-h-[50px] bg-transparent text-white placeholder:text-white/40" style={{ borderColor: `${cyan}30` }} />
                <div className="flex gap-2">
                  <Button size="sm" onClick={addMission} className="flex-1" disabled={!newTitle.trim()} style={{ backgroundColor: cyan, color: "#0a1932" }}>
                    <Plus className="h-3 w-3 mr-1" /> Adicionar
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowAdd(false)} className="text-white/70 hover:text-white">
                    Cancelar
                  </Button>
                </div>
              </motion.div>
            ) : (
              <Button variant="outline" size="sm" className="w-full" style={{ borderColor: `${cyan}60`, color: cyan }} onClick={() => setShowAdd(true)}>
                <Plus className="h-4 w-4 mr-1" /> Nova Quest
              </Button>
            )}
            <Link to="/quests" className="block text-center text-sm underline pt-1" style={{ color: cyan }}>
              Ver em tela cheia
            </Link>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
