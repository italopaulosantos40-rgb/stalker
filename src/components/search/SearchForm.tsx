import React, { useState } from "react";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import { Search, Loader2 } from "lucide-react";

interface SearchFormProps {
  onSearch: (username: string) => void;
  isLoading: boolean;
}

export function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const [username, setUsername] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onSearch(username.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-2">
      <div className="relative flex-1">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-600" />
        <Input
          type="text"
          placeholder="ENTER USERNAME..."
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={isLoading}
          className="pl-12 h-14 bg-zinc-900/50 border-zinc-800 text-white placeholder:text-zinc-700 focus-visible:ring-zinc-700 focus-visible:border-zinc-700 rounded-none uppercase text-xs tracking-widest"
        />
      </div>
      <Button 
        type="submit" 
        disabled={isLoading || !username.trim()}
        className="h-14 px-10 bg-white text-black hover:bg-zinc-200 font-bold transition-all disabled:opacity-50 rounded-none uppercase text-xs tracking-widest"
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          "Search"
        )}
      </Button>
    </form>
  );
}
