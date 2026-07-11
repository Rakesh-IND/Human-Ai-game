import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { Loader2, CheckCircle2, XCircle, ArrowRight, Database } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import clsx from 'clsx'

export default function GameScreen({ session }) {
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isSeeding, setIsSeeding] = useState(false)
  
  const [guess, setGuess] = useState(null)
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const fetchNext = async () => {
    setLoading(true)
    setError(null)
    setGuess(null)
    setResult(null)
    
    try {
      const res = await fetch(`/api/play/next?user_id=${session.user.id}`)
      if (!res.ok) {
        if (res.status === 404) throw new Error("No more items to play right now. Check back later!")
        throw new Error("Failed to load next round")
      }
      const data = await res.json()
      setItem(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (session?.user?.id) {
      fetchNext()
    }
  }, [session])

  const handleSeed = async () => {
    setIsSeeding(true)
    try {
      await fetch('/api/seed', { method: 'POST' })
      await fetchNext()
    } catch (err) {
      setError("Failed to seed database.")
    } finally {
      setIsSeeding(false)
    }
  }

  if (!session) {
    return <Navigate to="/auth" replace />
  }

  const handleGuess = async (selectedGuess) => {
    if (guess || submitting) return
    setGuess(selectedGuess)
    setSubmitting(true)
    
    try {
      const res = await fetch(`/api/play/guess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: session.user.id,
          content_item_id: item.id,
          player_guess: selectedGuess
        })
      })
      if (!res.ok) throw new Error("Failed to submit guess")
      const data = await res.json()
      setResult(data)
    } catch (err) {
      setError(err.message)
      setGuess(null)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-1">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-500 mb-6" />
        <p className="text-slate-400 font-medium tracking-wide animate-pulse">Loading Next Round...</p>
      </div>
    )
  }

  if (error) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center flex-1 text-center">
        <div className="bg-slate-900/80 border border-slate-700/50 p-10 rounded-3xl max-w-lg w-full backdrop-blur-xl shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-orange-500"></div>
          <h3 className="text-2xl font-bold mb-4 text-white">Oops</h3>
          <p className="text-slate-400 mb-8 leading-relaxed">{error}</p>
          
          {error.includes("No more items") && (
            <div className="mb-6 bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-xl text-left">
              <p className="text-sm text-indigo-200 mb-4">It looks like the database is empty. You can inject mock data right now to start playing.</p>
              <button 
                onClick={handleSeed}
                disabled={isSeeding}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-semibold transition-all disabled:opacity-50"
              >
                {isSeeding ? <Loader2 className="w-5 h-5 animate-spin" /> : <Database className="w-5 h-5" />}
                Seed Database
              </button>
            </div>
          )}

          <button 
            onClick={fetchNext}
            className="w-full bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
          >
            Try Again
          </button>
        </div>
      </motion.div>
    )
  }

  if (!item) return null

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center max-w-4xl mx-auto w-full py-8"
    >
      <div className="w-full flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <span className="bg-slate-800/80 px-4 py-1.5 rounded-full text-xs font-bold text-indigo-300 uppercase tracking-widest border border-slate-700/50 shadow-inner">
            {item.type}
          </span>
        </div>
        <span className="text-slate-500 text-sm font-medium tracking-wide">
          Difficulty: <span className="text-slate-300 capitalize">{item.difficulty}</span>
        </span>
      </div>

      <div className="w-full bg-slate-900/60 border border-slate-800/80 rounded-[2rem] p-8 md:p-12 mb-8 min-h-[350px] flex items-center justify-center shadow-2xl backdrop-blur-xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none"></div>
        
        <div className="relative z-10 w-full flex justify-center">
          {item.type === 'text' && (
            <p className="text-2xl leading-relaxed text-slate-200 text-center font-medium max-w-2xl">
              "{item.content}"
            </p>
          )}
          {item.type === 'code' && (
            <pre className="w-full overflow-x-auto bg-[#0d1117] p-8 rounded-2xl border border-slate-800 shadow-inner">
              <code className="text-sm font-mono text-cyan-400 leading-loose">{item.content}</code>
            </pre>
          )}
          {['image', 'artwork'].includes(item.type) && (
            <img src={item.content} alt="Content" className="max-w-full h-auto rounded-xl max-h-[50vh] object-contain shadow-2xl border border-slate-800" />
          )}
          {item.type === 'voice' && (
            <audio controls className="w-full max-w-md custom-audio" src={item.content}>
              Your browser does not support the audio element.
            </audio>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div 
            key="guessing"
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-2 gap-6 w-full"
          >
            <button
              onClick={() => handleGuess('human')}
              disabled={submitting}
              className="group relative h-24 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 rounded-2xl font-bold text-2xl transition-all disabled:opacity-50 overflow-hidden backdrop-blur-sm"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative z-10 text-slate-300 group-hover:text-emerald-400 transition-colors">HUMAN</span>
            </button>
            
            <button
              onClick={() => handleGuess('ai')}
              disabled={submitting}
              className="group relative h-24 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 rounded-2xl font-bold text-2xl transition-all disabled:opacity-50 overflow-hidden backdrop-blur-sm"
            >
              <div className="absolute inset-0 bg-gradient-to-l from-indigo-500/0 to-indigo-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative z-10 text-slate-300 group-hover:text-indigo-400 transition-colors">AI</span>
            </button>
          </motion.div>
        ) : (
          <motion.div 
            key="result"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={clsx(
              "w-full p-8 rounded-[2rem] border backdrop-blur-xl shadow-2xl relative overflow-hidden",
              result.was_correct 
                ? "bg-emerald-950/30 border-emerald-500/30" 
                : "bg-red-950/30 border-red-500/30"
            )}
          >
            <div className={clsx(
              "absolute inset-0 opacity-10",
              result.was_correct ? "bg-gradient-to-r from-emerald-500 to-transparent" : "bg-gradient-to-r from-red-500 to-transparent"
            )}></div>
            
            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <motion.div 
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="shrink-0"
              >
                {result.was_correct ? (
                   <CheckCircle2 className="w-16 h-16 text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]" />
                ) : (
                   <XCircle className="w-16 h-16 text-red-400 drop-shadow-[0_0_15px_rgba(248,113,113,0.5)]" />
                )}
              </motion.div>
              
              <div className="flex-1">
                <h3 className={clsx(
                  "text-3xl font-extrabold mb-2",
                  result.was_correct ? "text-emerald-400" : "text-red-400"
                )}>
                  {result.was_correct ? "Nailed it!" : "Fooled you!"}
                </h3>
                <p className="text-slate-300 text-lg mb-4">
                  This content was created by <span className="font-bold text-white">{result.correct_answer === 'ai' ? 'an AI' : 'a Human'}</span>.
                </p>
                <div className="bg-black/30 border border-white/5 p-5 rounded-2xl text-slate-300 text-sm md:text-base leading-relaxed">
                  {result.explanation}
                </div>
              </div>
            </div>
            
            <div className="mt-8 flex justify-end relative z-10">
               <button 
                  onClick={fetchNext}
                  className="flex items-center gap-3 bg-white text-slate-900 hover:bg-slate-200 px-8 py-4 rounded-xl font-bold transition-transform hover:scale-105 active:scale-95 shadow-lg"
               >
                  Next Round
                  <ArrowRight className="w-5 h-5" />
               </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
