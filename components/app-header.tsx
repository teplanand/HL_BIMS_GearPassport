"use client";

import { Cog, LogIn, LogOut, User, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

interface AppHeaderProps {
  isLoggedIn: boolean;
  userLabel?: string | null;
  onLoginClick: () => void;
  onLogout: () => void;
}

export function AppHeader({ isLoggedIn, userLabel, onLoginClick, onLogout }: AppHeaderProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border">
      <div className="flex items-center justify-between px-4 py-3 max-w-2xl mx-auto">
        {/* Logo */}
        <div className="flex items-center gap-2" style={{maxWidth:'210px'}}>
           <img src="/elecon-logo.png" alt="Logo"   />
        </div>

        {/* Right side */}
        <div className="flex items-center gap-1.5">
          {/* Theme toggle */}
          <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label="Toggle theme"
            className="w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Auth button */}
          {isLoggedIn ? (
            <>
              <div className="flex items-center gap-1.5 bg-secondary rounded-full px-3 py-1.5">
                <User className="w-3.5 h-3.5 text-primary" />
                <span className="text-xs text-foreground font-medium">{userLabel || "User"}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={onLogout}
                className="text-muted-foreground hover:text-foreground h-8 px-2"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              onClick={onLoginClick}
              className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs h-8 gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5" />
              Login
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
