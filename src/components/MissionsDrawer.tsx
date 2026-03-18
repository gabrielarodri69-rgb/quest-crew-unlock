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

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm">🏴‍☠️ Missões</Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[340px] sm:w-[400px] border-l-0 bg-gradient-to-b from-[hsl(217,91%,60%,0.15)] to-[hsl(210,40%,98%,0.95)] backdrop-blur-xl rounded-l-3xl shadow-[inset_0_0_60px_rgba(255,255,255,0.3),_-8px_0_30px_rgba(59,130,246,0.15)] overflow-y-auto"
      >
        <SheetHeader>
          <SheetTitle className="font-display text-2xl tracking-wider" style={{ color: "#FFD700" }}>
            ⚔️ Missões
          </SheetTitle>
        </SheetHeader>

        <div className="mt-4 space-y-3 pr-1">
          <AnimatePresence>
            {missions.map((m, i) => (
              <motion.div
                key={m.id}
                className="relative bg-card/90 backdrop-blur-sm rounded-2xl border border-primary/20 p-4 shadow-md hover:shadow-lg hover:shadow-primary/10 transition-all duration-300"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 40 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
              >
                {editingId === m.id ? (
                  <div className="space-y-2">
                    <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="text-sm" />
                    <Textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="text-xs min-h-[60px]" />
                    <Button size="sm" onClick={saveEdit} className="w-full">
                      <Check className="h-3 w-3 mr-1" /> Salvar
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">{m.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">{m.description}</p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => startEdit(m)} className="p-1.5 rounded-lg hover:bg-accent transition-colors">
                          <Edit3 className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                        <button onClick={() => removeMission(m.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors">
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {showAdd ? (
            <motion.div
              className="bg-card/90 backdrop-blur-sm rounded-2xl border border-primary/30 p-4 space-y-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Título da missão" className="text-sm" />
              <Textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Descrição" className="text-xs min-h-[50px]" />
              <div className="flex gap-2">
                <Button size="sm" onClick={addMission} className="flex-1" disabled={!newTitle.trim()}>
                  <Plus className="h-3 w-3 mr-1" /> Adicionar
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setShowAdd(false)}>Cancelar</Button>
              </div>
            </motion.div>
          ) : (
            <Button variant="outline" size="sm" className="w-full" onClick={() => setShowAdd(true)}>
              <Plus className="h-4 w-4 mr-1" /> Nova Missão
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
