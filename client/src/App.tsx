import { useState } from 'react';
import { Music, Send, Loader2, Check, Copy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [lyrics, setLyrics] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleAdapt = async () => {
    if (!lyrics.trim()) return;
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/adapt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lyrics }),
      });
      const data = await response.json();
      if (data.result) {
        setResult(data.result);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 font-sans">
      <header className="max-w-4xl mx-auto mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <Music className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Version</h1>
            <p className="text-slate-400 text-sm italic">O seu adaptador profissional de letras</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Input Section */}
        <section className="space-y-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-300">
              Letra Original (Inglês)
            </label>
            <textarea
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
              placeholder="Cole aqui a letra original..."
              className="w-full h-64 bg-slate-900 border border-slate-800 rounded-xl p-4 text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none font-mono text-sm"
            />
          </div>
          <button
            onClick={handleAdapt}
            disabled={isLoading || !lyrics.trim()}
            className={cn(
              "w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98]",
              isLoading 
                ? "bg-slate-800 text-slate-500 cursor-not-allowed" 
                : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
            )}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
            {isLoading ? 'Adaptando...' : 'Adaptar para Português'}
          </button>
        </section>

        {/* Output Section */}
        <section className="bg-slate-900/50 border border-slate-800 rounded-2xl relative overflow-hidden flex flex-col h-[400px] md:h-auto">
          <div className="p-4 border-bottom border-slate-800 flex items-center justify-between bg-slate-900/80 sticky top-0 z-10 backdrop-blur-sm">
            <span className="text-sm font-semibold text-slate-300">Resultado da Adaptação</span>
            {result && (
              <button 
                onClick={copyToClipboard}
                className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 font-mono text-sm space-y-6">
            <AnimatePresence mode="wait">
              {!result ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center text-slate-600 space-y-2 text-center px-8"
                >
                  <Music className="w-12 h-12 opacity-10 mb-2" />
                  <p>A versão adaptada aparecerá aqui mantendo a métrica original.</p>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="whitespace-pre-wrap text-slate-200"
                >
                  {result}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      <footer className="max-w-4xl mx-auto mt-12 text-center">
        <p className="text-slate-600 text-[10px] uppercase tracking-widest font-bold">
          Prioriza: Sonoridade • Fonética • Métrica • Fluidez
        </p>
      </footer>
    </div>
  );
}
