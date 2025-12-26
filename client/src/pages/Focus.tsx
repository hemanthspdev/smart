import { useState, useEffect, useRef } from "react";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Play, Pause, RotateCcw, Coffee } from "lucide-react";
import { useFocus } from "@/hooks/use-focus";
import { motion } from "framer-motion";

export default function FocusPage() {
  const { createSession, sessions } = useFocus();
  
  // Timer state
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<"focus" | "break">("focus");
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === "focus" ? 25 * 60 : 5 * 60);
  };

  const switchMode = (newMode: "focus" | "break") => {
    setMode(newMode);
    setIsActive(false);
    setTimeLeft(newMode === "focus" ? 25 * 60 : 5 * 60);
  };

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      // Only save session if it was a focus session
      if (mode === "focus") {
        createSession.mutate({ durationMinutes: 25 });
        new Audio('/notification.mp3').play().catch(() => {}); // Optional sound
      }
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isActive, timeLeft, mode]);

  const progress = ((mode === "focus" ? 25 * 60 : 5 * 60) - timeLeft) / (mode === "focus" ? 25 * 60 : 5 * 60) * 100;

  return (
    <Shell>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-8rem)]">
        {/* Main Timer Area */}
        <div className="lg:col-span-2 flex items-center justify-center">
          <div className="w-full max-w-xl text-center">
            <div className="flex justify-center gap-4 mb-8">
              <Button 
                variant={mode === "focus" ? "default" : "secondary"}
                onClick={() => switchMode("focus")}
                className="rounded-full px-6"
              >
                Focus
              </Button>
              <Button 
                variant={mode === "break" ? "default" : "secondary"}
                onClick={() => switchMode("break")}
                className="rounded-full px-6"
              >
                Break
              </Button>
            </div>

            <div className="relative w-80 h-80 mx-auto mb-12 flex items-center justify-center">
              {/* Circular Progress Ring */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="160"
                  cy="160"
                  r="150"
                  className="stroke-secondary fill-none"
                  strokeWidth="8"
                />
                <circle
                  cx="160"
                  cy="160"
                  r="150"
                  className="stroke-primary fill-none transition-all duration-1000 ease-linear"
                  strokeWidth="8"
                  strokeDasharray={2 * Math.PI * 150}
                  strokeDashoffset={2 * Math.PI * 150 * (1 - progress / 100)}
                  strokeLinecap="round"
                />
              </svg>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-7xl font-bold font-mono tracking-tighter text-foreground">
                  {formatTime(timeLeft)}
                </span>
                <span className="text-muted-foreground mt-2 uppercase tracking-widest text-sm font-semibold">
                  {isActive ? "Running" : "Paused"}
                </span>
              </div>
            </div>

            <div className="flex justify-center gap-6">
              <Button
                size="lg"
                className="w-32 h-14 rounded-2xl text-lg font-semibold shadow-lg shadow-primary/25"
                onClick={toggleTimer}
              >
                {isActive ? <Pause className="mr-2" /> : <Play className="mr-2" />}
                {isActive ? "Pause" : "Start"}
              </Button>
              
              <Button
                size="lg"
                variant="secondary"
                className="w-14 h-14 rounded-2xl"
                onClick={resetTimer}
              >
                <RotateCcw />
              </Button>
            </div>
          </div>
        </div>

        {/* History Sidebar */}
        <div className="bg-card border-l border-border/50 -my-8 p-8 overflow-y-auto">
          <h2 className="text-xl font-bold font-display mb-6">Session History</h2>
          
          <div className="space-y-4">
            {sessions?.slice(0, 10).map((session, i) => (
              <motion.div 
                key={session.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 border border-white/5"
              >
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                  <Coffee className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-medium">Focus Session</h4>
                  <p className="text-xs text-muted-foreground">
                    {new Date(session.completedAt!).toLocaleDateString()} • {session.durationMinutes} mins
                  </p>
                </div>
              </motion.div>
            ))}
            {!sessions?.length && (
              <p className="text-muted-foreground text-center py-8">No completed sessions yet.</p>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
