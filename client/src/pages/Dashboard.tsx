import { useAuth } from "@/hooks/use-auth";
import { useTasks } from "@/hooks/use-tasks";
import { useFocus } from "@/hooks/use-focus";
import { Shell } from "@/components/layout/Shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Clock, Zap, Flame, CloudSun } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { user } = useAuth();
  const { tasks } = useTasks();
  const { sessions } = useFocus();

  const totalTasks = tasks?.length || 0;
  const completedTasks = tasks?.filter(t => t.completed).length || 0;
  const totalFocusMinutes = sessions?.reduce((acc, s) => acc + s.durationMinutes, 0) || 0;
  const totalFocusHours = (totalFocusMinutes / 60).toFixed(1);

  // Simple streak calculation logic (for demo purposes)
  const streak = sessions?.length ? Math.min(sessions.length, 7) : 0;

  const stats = [
    { 
      label: "Total Tasks", 
      value: totalTasks, 
      icon: CheckCircle2, 
      color: "text-blue-500", 
      bg: "bg-blue-500/10" 
    },
    { 
      label: "Focus Hours", 
      value: totalFocusHours, 
      icon: Clock, 
      color: "text-purple-500", 
      bg: "bg-purple-500/10" 
    },
    { 
      label: "Productivity", 
      value: totalTasks ? Math.round((completedTasks / totalTasks) * 100) + "%" : "0%", 
      icon: Zap, 
      color: "text-yellow-500", 
      bg: "bg-yellow-500/10" 
    },
    { 
      label: "Day Streak", 
      value: streak, 
      icon: Flame, 
      color: "text-orange-500", 
      bg: "bg-orange-500/10" 
    },
  ];

  return (
    <Shell>
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-display tracking-tight text-foreground">
          Good Evening, <span className="text-primary">{user?.name}</span>
        </h1>
        <p className="text-muted-foreground mt-2">Here's what's happening in your workspace today.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="border-border/50 bg-card/50 backdrop-blur hover:bg-card hover:border-border transition-all duration-300">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                  <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
                </div>
                <div className={`p-3 rounded-xl ${stat.bg}`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-8">
          {/* Weather Widget (Mock) */}
          <Card className="bg-gradient-to-r from-blue-600 to-cyan-500 border-none text-white overflow-hidden relative">
            <div className="absolute right-0 top-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <CardContent className="p-8 relative z-10 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium opacity-90">{format(new Date(), "EEEE, MMMM do")}</h3>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-5xl font-bold font-display">72°</span>
                  <span className="text-lg opacity-80">Sunny</span>
                </div>
                <p className="mt-4 opacity-80 max-w-sm">Perfect weather for a productive focus session. Don't forget to take a break outside!</p>
              </div>
              <CloudSun className="w-24 h-24 opacity-80" />
            </CardContent>
          </Card>

          {/* Recent Tasks */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold font-display">Recent Tasks</h2>
            </div>
            <div className="space-y-3">
              {tasks?.slice(0, 3).map((task) => (
                <div key={task.id} className="p-4 rounded-xl bg-card border border-border flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${task.priority === 'high' ? 'bg-red-500' : task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}`} />
                  <div className="flex-1">
                    <h4 className={`font-medium ${task.completed ? 'line-through text-muted-foreground' : ''}`}>{task.title}</h4>
                    <p className="text-xs text-muted-foreground">{task.description || "No description"}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {task.dueDate ? format(new Date(task.dueDate), "MMM d") : "No date"}
                  </span>
                </div>
              ))}
              {!tasks?.length && (
                <div className="text-center py-8 text-muted-foreground bg-card/30 rounded-xl border border-dashed border-border">
                  No tasks found. Time to relax or plan ahead!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-8">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Quick Focus</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <div className="w-40 h-40 rounded-full border-4 border-primary/20 flex items-center justify-center relative mb-6">
                <div className="text-3xl font-bold font-mono">25:00</div>
                <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-primary border-t-transparent animate-spin-slow opacity-0" />
              </div>
              <p className="text-center text-sm text-muted-foreground mb-6">
                Ready to dive deep? Start a standard 25-minute Pomodoro session.
              </p>
              <a href="/focus" className="w-full">
                <button className="w-full py-3 rounded-xl font-semibold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all">
                  Start Session
                </button>
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </Shell>
  );
}
