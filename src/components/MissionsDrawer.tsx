import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Edit3, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { quests } from "@/data/quests";

interface MissionItem {
  id: string;
  title: string;
  description: string;
}

export default function MissionsDrawer() {
  const [missions, setMissions] = useState<MissionItem[]>(
    quests.map((q) => ({ id: q.id, title: q.title, description: q.description }))
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const startEdit = (m: MissionItem) => {
    setEditingId(m.id);
    setEditTitle(m.title);
    setEditDesc(m.description);
  };

  const saveEdit = () => {
    setMissions((prev) =>
      prev.map((m) => (m.id === editingId ? { ...m, title: editTitle, description: editDesc } : m))
    );
    setEditingId(null);
  };

  const addMission = () => {
    if (!newTitle.trim()) return;
    setMissions((prev) => [...prev, { id: crypto.randomUUID(), title: newTitle, description: newDesc }]);
    setNewTitle("");
    setNewDesc("");
    setShowAdd(false);
  };

  const removeMission = (id: string) => {
    setMissions((prev) => prev.filter((m) => m.id !== id));
  };

  const cyanColor = "#00FFFF";

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm">🏴‍☠️ Missões</Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[340px] sm:w-[400px] border-l overflow-y-auto"
        style={{
          backgroundColor: "rgba(10, 25, 50, 0.95)",
          borderColor: cyanColor,
        }}
      >
        <SheetHeader>
          <SheetTitle
            className="font-display text-2xl tracking-wider"
            style={{ color: cyanColor }}
          >
            ⚔️ Missões
          </SheetTitle>
        </SheetHeader>

        <div className="mt-4 space-y-3 pr-1">
          <AnimatePresence>
            {missions.map((m, i) => (
              <motion.div
                key={m.id}
                className="relative rounded-2xl p-4 shadow-md"
                style={{
                  backgroundColor: "rgba(15, 35, 65, 0.9)",
                  borderWidth: 1,
                  borderStyle: "solid",
                  borderColor: `${cyanColor}33`,
                }}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 40 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
              >
                {editingId === m.id ? (
                  <div className="space-y-2">
                    <Input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="text-sm bg-transparent border-cyan-400/30 text-white"
                    />
                    <Textarea
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="text-xs min-h-[60px] bg-transparent border-cyan-400/30 text-white"
                    />
                    <Button
                      size="sm"
                      onClick={saveEdit}
                      className="w-full"
                      style={{ backgroundColor: cyanColor, color: "#0a1932" }}
                    >
                      <Check className="h-3 w-3 mr-1" /> Salvar
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-white">{m.title}</p>
                      <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.6)" }}>{m.description}</p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => startEdit(m)}
                        className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
                      >
                        <Edit3 className="h-3.5 w-3.5" style={{ color: cyanColor }} />
                      </button>
                      <button
                        onClick={() => removeMission(m.id)}
                        className="p-1.5 rounded-lg transition-colors hover:bg-red-500/20"
                      >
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
              style={{
                backgroundColor: "rgba(15, 35, 65, 0.9)",
                borderWidth: 1,
                borderStyle: "solid",
                borderColor: `${cyanColor}55`,
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Título da missão"
                className="text-sm bg-transparent border-cyan-400/30 text-white placeholder:text-white/40"
              />
              <Textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Descrição"
                className="text-xs min-h-[50px] bg-transparent border-cyan-400/30 text-white placeholder:text-white/40"
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={addMission}
                  className="flex-1"
                  disabled={!newTitle.trim()}
                  style={{ backgroundColor: cyanColor, color: "#0a1932" }}
                >
                  <Plus className="h-3 w-3 mr-1" /> Adicionar
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setShowAdd(false)} className="text-white/70 hover:text-white">
                  Cancelar
                </Button>
              </div>
            </motion.div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              style={{ borderColor: cyanColor, color: cyanColor }}
              onClick={() => setShowAdd(true)}
            >
              <Plus className="h-4 w-4 mr-1" /> Nova Missão
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
