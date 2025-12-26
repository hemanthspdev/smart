import { useState } from "react";
import { useNotes } from "@/hooks/use-notes";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Plus, Trash2, StickyNote } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertNoteSchema } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";

export default function NotesPage() {
  const { notes, createNote, deleteNote } = useNotes();
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(insertNoteSchema),
    defaultValues: { title: "", content: "" }
  });

  const onSubmit = (data: any) => {
    createNote.mutate(data, {
      onSuccess: () => {
        setIsOpen(false);
        form.reset();
      }
    });
  };

  return (
    <Shell>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight">Notes</h1>
          <p className="text-muted-foreground mt-1">Capture ideas and quick thoughts.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl px-6 h-12 shadow-lg shadow-primary/20 hover:shadow-primary/30">
              <Plus className="w-5 h-5 mr-2" />
              New Note
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[525px]">
            <DialogHeader>
              <DialogTitle>Create Note</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Input placeholder="Note Title" {...form.register("title")} className="font-bold text-lg" />
                {form.formState.errors.title && (
                  <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Textarea 
                  placeholder="Write something..." 
                  {...form.register("content")} 
                  className="min-h-[200px] resize-none"
                />
                {form.formState.errors.content && (
                  <p className="text-xs text-destructive">{form.formState.errors.content.message}</p>
                )}
              </div>
              <DialogFooter>
                <Button type="submit" disabled={createNote.isPending}>
                  {createNote.isPending ? "Saving..." : "Save Note"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <AnimatePresence>
          {notes?.map((note, i) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.05 }}
              className="group relative bg-amber-100 dark:bg-yellow-900/20 border-none rounded-xl p-6 min-h-[200px] flex flex-col hover:shadow-xl transition-all duration-300"
            >
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-yellow-800 dark:text-yellow-500 hover:bg-yellow-500/20"
                  onClick={() => deleteNote.mutate(note.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              
              <h3 className="font-bold text-lg mb-3 text-yellow-950 dark:text-yellow-100 font-display line-clamp-1">{note.title}</h3>
              <p className="text-yellow-900/80 dark:text-yellow-100/70 text-sm whitespace-pre-wrap line-clamp-6 flex-1">
                {note.content}
              </p>
              
              <div className="mt-4 text-xs text-yellow-800/50 dark:text-yellow-100/30 font-medium">
                {new Date(note.createdAt!).toLocaleDateString()}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Empty State Card */}
        <div 
          onClick={() => setIsOpen(true)}
          className="cursor-pointer border-2 border-dashed border-border rounded-xl p-6 min-h-[200px] flex flex-col items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-all duration-300 bg-card/30"
        >
          <StickyNote className="w-8 h-8 mb-2 opacity-50" />
          <span className="font-medium">Create new note</span>
        </div>
      </div>
    </Shell>
  );
}
