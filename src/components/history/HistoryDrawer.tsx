import { motion, AnimatePresence } from "motion/react";
import { X, Trash2, Clock, Search, Shield } from "lucide-react";
import { ScrollArea } from "../../../components/ui/scroll-area";

interface HistoryItem {
  username: string;
  timestamp: number;
  matches: number;
}

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onSelect: (username: string) => void;
  onClear: () => void;
  isLoggedIn: boolean;
}

export function HistoryDrawer({ isOpen, onClose, history, onSelect, onClear, isLoggedIn }: HistoryDrawerProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-zinc-950 border-l border-zinc-900 z-[101] flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-zinc-900 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-zinc-500" />
                <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-white">Search History</h2>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-zinc-500 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Content */}
            <ScrollArea className="flex-1">
              <div className="p-6 space-y-4">
                {!isLoggedIn ? (
                  <div className="py-20 text-center space-y-6">
                    <Shield className="h-8 w-8 text-zinc-800 mx-auto" />
                    <div className="space-y-2">
                      <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">Cloud Sync Disabled</p>
                      <p className="text-[9px] uppercase tracking-widest text-zinc-600 leading-relaxed max-w-[200px] mx-auto">
                        Login to save your search history and access it from any device.
                      </p>
                    </div>
                  </div>
                ) : history.length === 0 ? (
                  <div className="py-20 text-center space-y-4">
                    <Search className="h-8 w-8 text-zinc-800 mx-auto" />
                    <p className="text-[10px] uppercase tracking-widest text-zinc-600">No searches recorded yet</p>
                  </div>
                ) : (
                  history.map((item, index) => (
                    <motion.div
                      key={`${item.username}-${item.timestamp}`}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => onSelect(item.username)}
                      className="group p-4 border border-zinc-900 bg-zinc-900/20 hover:border-zinc-700 hover:bg-zinc-900/40 transition-all cursor-pointer relative overflow-hidden"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-black uppercase tracking-widest text-white">{item.username}</span>
                        <span className="text-[8px] text-zinc-600 font-bold uppercase">
                          {new Date(item.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-1 w-1 bg-white" />
                        <span className="text-[9px] uppercase tracking-widest text-zinc-500 font-bold">
                          {item.matches} Matches Found
                        </span>
                      </div>
                      <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Search className="h-3 w-3 text-white" />
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </ScrollArea>

            {/* Footer */}
            {isLoggedIn && history.length > 0 && (
              <div className="p-6 border-t border-zinc-900">
                <button
                  onClick={onClear}
                  className="w-full py-4 border border-zinc-900 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 hover:bg-zinc-900 hover:text-white transition-all flex items-center justify-center gap-2"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear History
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
