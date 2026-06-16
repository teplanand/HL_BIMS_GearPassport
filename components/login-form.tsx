"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff, Lock, Mail, ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { ApiError } from "@/lib/api/client";

interface LoginFormProps {
  onLogin: () => void;
  onBack: () => void;
}

export function LoginForm({ onLogin, onBack }: LoginFormProps) {
  const { login } = useAuth();
  const isDevelopment = process.env.NODE_ENV !== "production";
  const [username, setUsername] = useState(isDevelopment ? "TPLSR0140" : "");
  const [password, setPassword] = useState(isDevelopment ? "elecon" : "");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (session) => {
      toast({
        title: "Login successful",
        description: session.user?.name
          ? `Welcome back, ${session.user.name}.`
          : "Authentication token saved successfully.",
      });
      onLogin();
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof ApiError
          ? mutationError.message
          : "Unable to sign in right now. Please try again.";

      setError(message);
      toast({
        title: "Login failed",
        description: message,
        variant: "destructive",
      });
    },
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!username || !password) {
      setError("Please enter username and password.");
      return;
    }

    loginMutation.mutate({
      username: username.trim(),
      password,
    });
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <div className="flex items-center px-4 pt-5 pb-3 max-w-md mx-auto w-full">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </div>

      <div className="flex-1 flex flex-col justify-center px-4 max-w-md mx-auto w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <div style={{maxWidth:'300px'}} className="inline-flex items-center justify-center     mb-4">
             <img src="/elecon-logo.png" alt="Elecon Logo"   />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Welcome Back</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Login to access restricted product documents
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">
              Username
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder={isDevelopment ? "TPLSR0140" : "Enter username"}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type={showPass ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-9 pr-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-primary"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-destructive/10 border border-destructive/30 rounded-lg px-3 py-2">
              <p className="text-destructive text-xs">{error}</p>
            </div>
          )}

          <Button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11"
          >
            {loginMutation.isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Signing in...
              </span>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>

        {isDevelopment && (
          <div className="mt-4 bg-primary/5 border border-primary/20 rounded-xl px-4 py-3">
            <p className="text-xs text-muted-foreground">
              <span className="text-primary font-semibold">Login credentials: </span>
              TPLSR0140 &nbsp;/&nbsp; elecon
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
