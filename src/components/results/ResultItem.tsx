import { SearchResult } from "../../types";
import { ExternalLink, CheckCircle2, XCircle, AlertCircle, Loader2 } from "lucide-react";
import { Badge } from "../../../components/ui/badge";
import { motion } from "motion/react";

interface ResultItemProps {
  result: SearchResult;
  key?: string | number;
}

export function ResultItem({ result }: ResultItemProps) {
  const getStatusIcon = () => {
    switch (result.status) {
      case 'searching':
        return <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />;
      case 'found':
        return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
      case 'not_found':
        return <XCircle className="h-4 w-4 text-rose-400" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-amber-400" />;
    }
  };

  const getStatusBadge = () => {
    switch (result.status) {
      case 'searching':
        return <Badge variant="outline" className="bg-zinc-900/50 text-zinc-400 border-zinc-800">Buscando</Badge>;
      case 'found':
        return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">Encontrado</Badge>;
      case 'not_found':
        return <Badge variant="outline" className="bg-rose-500/10 text-rose-400 border-rose-500/20">Não existe</Badge>;
      case 'error':
        return <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/20">Erro</Badge>;
    }
  };

  const content = (
    <>
      <div className={`mb-2 transition-colors ${
        result.status === 'found' ? 'text-black' : 'text-zinc-500'
      }`}>
        {getStatusIcon()}
      </div>
      
      <span className={`font-black text-[9px] uppercase tracking-widest text-center leading-tight px-1 ${
        result.status === 'found' ? 'text-black' : 'text-zinc-400'
      }`}>
        {result.name}
      </span>
      
      <div className={`absolute bottom-2 text-[7px] uppercase tracking-tighter font-bold opacity-40 ${
        result.status === 'found' ? 'text-black' : 'text-zinc-600'
      }`}>
        {result.status === 'found' ? 'VIEW PROFILE' : result.status === 'searching' ? 'SCANNING' : 'NULL'}
      </div>

      {result.status === 'found' && (
        <div className="absolute top-2 right-2">
          <ExternalLink className="h-3 w-3 text-black opacity-50" />
        </div>
      )}
    </>
  );

  if (result.status === 'found') {
    return (
      <motion.a
        href={result.url}
        target="_blank"
        rel="noopener noreferrer"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="aspect-square flex flex-col items-center justify-center p-4 border border-white bg-white text-black transition-all relative cursor-pointer"
      >
        {content}
      </motion.a>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`aspect-square flex flex-col items-center justify-center p-4 border transition-all relative ${
        result.status === 'searching'
          ? 'bg-zinc-900/40 border-zinc-700 text-zinc-400'
          : 'bg-zinc-900/10 border-zinc-900 text-zinc-700'
      }`}
    >
      {content}
    </motion.div>
  );
}
