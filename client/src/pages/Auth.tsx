import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Rocket, Shield, Zap } from "lucide-react";
import { useLocation } from "wouter";
import { insertUserSchema } from "@shared/schema";

// Form schemas
const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = insertUserSchema;

export default function AuthPage({ isRegister = false }: { isRegister?: boolean }) {
  const [, setLocation] = useLocation();
  const { loginMutation, registerMutation, user } = useAuth();
  
  // Redirect if already logged in
  if (user) {
    setLocation("/");
    return null;
  }

  return (
    <div className="min-h-screen w-full flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-[#2E1065] via-[#5B21B6] to-[#7C3AED] p-12 flex-col justify-between relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-purple-900 blur-3xl" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center border border-white/10">
              <span className="text-white font-bold text-xl">M</span>
            </div>
            <span className="text-white font-display font-bold text-2xl tracking-tight">MySpace</span>
          </div>

          <h1 className="text-5xl font-display font-bold text-white mb-6 leading-tight">
            Elevate your <br />
            productivity game.
          </h1>
          <p className="text-purple-100 text-lg max-w-md leading-relaxed">
            The all-in-one workspace designed to help you focus, organize, and achieve more every single day.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-6">
          {[
            { icon: CheckCircle2, title: "Smart Tasks", desc: "Organize with priority" },
            { icon: Zap, title: "Focus Mode", desc: "Boost concentration" },
            { icon: Rocket, title: "Analytics", desc: "Track your progress" },
            { icon: Shield, title: "Secure", desc: "Your data is safe" },
          ].map((item, i) => (
            <div key={i} className="flex gap-4 p-4 rounded-xl bg-white/5 backdrop-blur border border-white/10">
              <item.icon className="w-8 h-8 text-purple-300" />
              <div>
                <h3 className="text-white font-bold">{item.title}</h3>
                <p className="text-purple-200 text-xs">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 bg-background flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold font-display tracking-tight text-foreground">
              {isRegister ? "Create an account" : "Welcome back"}
            </h2>
            <p className="mt-2 text-muted-foreground">
              {isRegister 
                ? "Start your journey to better productivity today." 
                : "Enter your credentials to access your workspace."}
            </p>
          </div>

          {isRegister ? (
            <RegisterForm onSubmit={(data) => registerMutation.mutate(data)} isPending={registerMutation.isPending} />
          ) : (
            <LoginForm onSubmit={(data) => loginMutation.mutate(data)} isPending={loginMutation.isPending} />
          )}

          <div className="text-center text-sm">
            <span className="text-muted-foreground">
              {isRegister ? "Already have an account? " : "Don't have an account? "}
            </span>
            <Button 
              variant="link" 
              className="p-0 h-auto font-semibold text-primary"
              onClick={() => setLocation(isRegister ? "/signin" : "/signup")}
            >
              {isRegister ? "Sign in" : "Sign up"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoginForm({ onSubmit, isPending }: { onSubmit: (data: any) => void, isPending: boolean }) {
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" }
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <Input 
          id="username" 
          placeholder="Enter your username" 
          {...form.register("username")} 
          className="h-12 bg-secondary border-transparent focus:bg-background focus:border-primary transition-all"
        />
        {form.formState.errors.username && (
          <p className="text-xs text-destructive">{form.formState.errors.username.message}</p>
        )}
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input 
          id="password" 
          type="password" 
          placeholder="••••••••" 
          {...form.register("password")}
          className="h-12 bg-secondary border-transparent focus:bg-background focus:border-primary transition-all"
        />
        {form.formState.errors.password && (
          <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
        )}
      </div>

      <Button 
        type="submit" 
        className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
        disabled={isPending}
      >
        {isPending ? "Signing in..." : "Sign In"}
      </Button>
    </form>
  );
}

function RegisterForm({ onSubmit, isPending }: { onSubmit: (data: any) => void, isPending: boolean }) {
  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", username: "", password: "" }
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Full Name</Label>
        <Input 
          id="name" 
          placeholder="John Doe" 
          {...form.register("name")}
          className="h-12 bg-secondary border-transparent focus:bg-background focus:border-primary transition-all"
        />
        {form.formState.errors.name && (
          <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <Input 
          id="username" 
          placeholder="johndoe" 
          {...form.register("username")}
          className="h-12 bg-secondary border-transparent focus:bg-background focus:border-primary transition-all"
        />
        {form.formState.errors.username && (
          <p className="text-xs text-destructive">{form.formState.errors.username.message}</p>
        )}
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input 
          id="password" 
          type="password" 
          placeholder="••••••••" 
          {...form.register("password")}
          className="h-12 bg-secondary border-transparent focus:bg-background focus:border-primary transition-all"
        />
        {form.formState.errors.password && (
          <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
        )}
      </div>

      <Button 
        type="submit" 
        className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
        disabled={isPending}
      >
        {isPending ? "Creating account..." : "Create Account"}
      </Button>
    </form>
  );
}
