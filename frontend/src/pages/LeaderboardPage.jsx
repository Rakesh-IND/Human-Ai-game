import { useState, useEffect } from 'react'
import { Trophy, Medal, AlertCircle, Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import clsx from 'clsx'

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await fetch(`/api/leaderboard`)
        if (!res.ok) throw new Error("Failed to fetch leaderboard")
        const data = await res.json()
        setLeaders(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    
    fetchLeaderboard()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-1">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-500 mb-6" />
        <p className="text-slate-400 font-medium tracking-wide animate-pulse">Loading Global Rankings...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center flex-1">
        <div className="flex items-center gap-3 text-red-400 mb-4 bg-red-500/10 px-6 py-3 rounded-xl border border-red-500/20">
          <AlertCircle className="w-6 h-6" />
          <h3 className="font-bold text-lg">Error</h3>
        </div>
        <p className="text-slate-400">{error}</p>
      </div>
    )
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const rowVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 }
  }

  return (
    <div className="max-w-4xl mx-auto w-full py-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row items-center gap-6 mb-12"
      >
        <div className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 p-4 rounded-2xl border border-indigo-500/30 shadow-[0_0_30px_-5px_rgba(99,102,241,0.3)]">
          <Trophy className="w-10 h-10 text-indigo-400" />
        </div>
        <div className="text-center md:text-left">
          <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2">Global Leaderboard</h1>
          <p className="text-indigo-200">The world's best AI detectors.</p>
        </div>
      </motion.div>

      <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/50 text-slate-400 text-xs sm:text-sm uppercase tracking-widest border-b border-slate-800">
                <th className="py-5 px-6 font-semibold w-24 text-center">Rank</th>
                <th className="py-5 px-6 font-semibold">Player</th>
                <th className="py-5 px-6 font-semibold text-right">Accuracy</th>
                <th className="py-5 px-6 font-semibold text-right">Correct</th>
              </tr>
            </thead>
            <motion.tbody 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="divide-y divide-slate-800/50"
            >
              {leaders.length === 0 && (
                <tr>
                  <td colSpan="4" className="py-12 text-center text-slate-500 text-lg">
                    No games played yet. Be the first to top the charts!
                  </td>
                </tr>
              )}
              {leaders.map((player, index) => (
                <motion.tr 
                  variants={rowVariants}
                  key={player.display_name + index} 
                  className={clsx(
                    "transition-colors hover:bg-slate-800/40 group",
                    index === 0 && "bg-amber-500/5",
                    index === 1 && "bg-slate-300/5",
                    index === 2 && "bg-orange-500/5"
                  )}
                >
                  <td className="py-5 px-6 text-center relative">
                    {index === 0 && (
                      <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/0 via-yellow-500/5 to-yellow-500/0 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    )}
                    <div className="flex justify-center relative z-10">
                      {index === 0 && <Medal className="w-7 h-7 text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]" />}
                      {index === 1 && <Medal className="w-7 h-7 text-slate-300 drop-shadow-[0_0_10px_rgba(203,213,225,0.5)]" />}
                      {index === 2 && <Medal className="w-7 h-7 text-amber-600 drop-shadow-[0_0_10px_rgba(217,119,6,0.5)]" />}
                      {index > 2 && <span className="text-slate-500 font-mono text-lg font-medium">{index + 1}</span>}
                    </div>
                  </td>
                  <td className="py-5 px-6 relative">
                    <span className={clsx(
                      "font-semibold text-lg relative z-10",
                      index === 0 ? "text-yellow-400" : index === 1 ? "text-slate-200" : index === 2 ? "text-amber-500" : "text-slate-300"
                    )}>
                      {player.display_name}
                    </span>
                  </td>
                  <td className="py-5 px-6 text-right relative z-10">
                    <span className={clsx(
                      "px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm inline-block",
                      player.accuracy >= 80 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                      player.accuracy >= 50 ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                      "bg-red-500/10 text-red-400 border border-red-500/20"
                    )}>
                      {player.accuracy}%
                    </span>
                  </td>
                  <td className="py-5 px-6 text-right relative z-10">
                    <div className="text-slate-200 font-mono font-bold text-lg">
                      {player.correct} <span className="text-slate-600 text-sm font-normal">/ {player.played}</span>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
