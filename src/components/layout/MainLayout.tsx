import React from "react";

import { User, signOut, auth, googleProvider, signInWithPopup } from "../../lib/firebase";
import { LogOut, User as UserIcon } from "lucide-react";

interface MainLayoutProps {
  children: React.ReactNode;
  onOpenHistory?: () => void;
  user: User | null;
}

export function MainLayout({ children, onOpenHistory, user }: MainLayoutProps) {
  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-zinc-800 selection:text-white">
      {/* Header */}
      <header className="border-b border-zinc-900 py-4 px-6 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded flex items-center justify-center shadow-sm">
              <span className="text-black font-bold text-xl leading-none">S</span>
            </div>
            <h1 className="text-lg font-bold tracking-tight text-white">Stalker</h1>
          </div>
          <div className="flex items-center gap-4 md:gap-6">
            <nav className="hidden md:flex gap-6 text-xs font-medium uppercase tracking-widest text-zinc-500">
              <a href="#" className="hover:text-white transition-colors">OSINT</a>
              <a href="#" className="hover:text-white transition-colors">About</a>
            </nav>
            
            <div className="flex items-center gap-3 border-l border-zinc-900 pl-4 md:pl-6">
              {user ? (
                <>
                  <button 
                    onClick={onOpenHistory}
                    className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-all"
                  >
                    History
                  </button>
                  <div className="flex items-center gap-3">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={user.displayName || ""} className="w-6 h-6 rounded-full border border-zinc-800" />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-zinc-900 flex items-center justify-center border border-zinc-800">
                        <UserIcon className="h-3 w-3 text-zinc-600" />
                      </div>
                    )}
                    <button 
                      onClick={handleLogout}
                      className="text-zinc-500 hover:text-white transition-colors"
                      title="Logout"
                    >
                      <LogOut className="h-3 w-3" />
                    </button>
                  </div>
                </>
              ) : (
                <button 
                  onClick={handleLogin}
                  className="text-[10px] font-bold uppercase tracking-widest text-white border border-white/10 px-4 py-2 hover:bg-white hover:text-black transition-all"
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-4xl space-y-8">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-8 px-6 text-center text-[10px] uppercase tracking-[0.2em] text-zinc-600 bg-zinc-950">
        <div className="max-w-7xl mx-auto space-y-2">
          <p>© 2026 Stalker — Intelligence Tool</p>
          <p className="opacity-50">Use responsibly. Respect privacy laws.</p>
        </div>
      </footer>
    </div>
  );
}
