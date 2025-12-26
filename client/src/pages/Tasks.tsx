import { useState } from "react";
import { useTasks } from "@/hooks/use-tasks";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Plus, Calendar, Trash2, CheckCircle, Circle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertTaskSchema } from "@shared/schema";
import { format, isToday } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

const formSchema = insertTaskSchema.extend({
  dueDate: z.string().optional().transform(str => str ? new Date(str).toISOString() : null),
});

export default function TasksPage() {
  const { tasks, isLoading, createTask, updateTask, deleteTask } = useTasks();
  const [filter, setFilter] = useState("all");
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      dueDate: "",
    }
  });

  const onSubmit = (data: any) => {
    createTask.mutate(data, {
      onSuccess: () => {
        setIsOpen(false);
        form.reset();
      }
    });
  };

  const filteredTasks = tasks?.filter(task => {
    if (filter === "completed") return task.completed;
    if (filter === "active") return !task.completed;
    if (filter === "today") return !task.completed && task.dueDate && isToday(new Date(task.dueDate));
    return true; // "all"
  });

  if (isLoading) return <Shell><div>Loading tasks...</div></Shell>;

  return (
    <Shell>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight">Tasks</h1>
          <p className="text-muted-foreground mt-1">Manage your daily goals and todos.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl px-6 h-12 shadow-lg shadow-primary/20 hover:shadow-primary/30">
              <Plus className="w-5 h-5 mr-2" />
              Add Task
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create New Task</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Input placeholder="Task title" {...form.register("title")} />
                {form.formState.errors.title && (
                  <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Input placeholder="Description (optional)" {...form.register("description")} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Select 
                  onValueChange={(val) => form.setValue("priority", val)} 
                  defaultValue="medium"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low Priority</SelectItem>
                    <SelectItem value="medium">Medium Priority</SelectItem>
                    <SelectItem value="high">High Priority</SelectItem>
                  </SelectContent>
                </Select>
                
                <Input type="date" {...form.register("dueDate")} />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={createTask.isPending}>
                  {createTask.isPending ? "Creating..." : "Create Task"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="all" onValueChange={setFilter} className="w-full">
        <TabsList className="bg-secondary p-1 rounded-xl mb-6">
          <TabsTrigger value="all" className="rounded-lg">All Tasks</TabsTrigger>
          <TabsTrigger value="today" className="rounded-lg">Today</TabsTrigger>
          <TabsTrigger value="active" className="rounded-lg">Active</TabsTrigger>
          <TabsTrigger value="completed" className="rounded-lg">Completed</TabsTrigger>
        </TabsList>

        <div className="space-y-3">
          <AnimatePresence>
            {filteredTasks?.map((task) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group flex items-center gap-4 p-4 rounded-xl bg-card border border-border hover:border-primary/50 transition-all duration-300"
              >
                <button
                  onClick={() => updateTask.mutate({ id: task.id, completed: !task.completed })}
                  className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                    ${task.completed ? 'bg-primary border-primary text-white' : 'border-muted-foreground hover:border-primary'}`}
                >
                  {task.completed && <CheckCircle className="w-4 h-4" />}
                </button>

                <div className="flex-1 min-w-0">
                  <h3 className={`font-medium truncate ${task.completed ? 'line-through text-muted-foreground' : ''}`}>
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className="text-sm text-muted-foreground truncate">{task.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  {task.dueDate && (
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>{format(new Date(task.dueDate), "MMM d")}</span>
                    </div>
                  )}
                  
                  <div className={`px-2 py-1 rounded text-xs font-medium capitalize
                    ${task.priority === 'high' ? 'bg-red-500/10 text-red-500' : 
                      task.priority === 'medium' ? 'bg-yellow-500/10 text-yellow-500' : 
                      'bg-green-500/10 text-green-500'}`}>
                    {task.priority}
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-destructive hover:bg-destructive/10"
                    onClick={() => deleteTask.mutate(task.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {!filteredTasks?.length && (
            <div className="text-center py-12 text-muted-foreground">
              <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 opacity-50" />
              </div>
              <p>No tasks found in this view.</p>
            </div>
          )}
        </div>
      </Tabs>
    </Shell>
  );
}
