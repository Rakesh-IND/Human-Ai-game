import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { User, Activity, Loader2, Target, Hash } from 'lucide-react'
import { motion } from 'framer-motion'

export default function ProfilePage({ session }) {
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session) return

    const loadProfile = async () => {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()
        
      setProfile(profileData)

      try {
        const res = await fetch(`/api/leaderboard`)
        if (res.ok) {
          const lbData = await res.json()
          const myStats = lbData.find(p => p.display_name === profileData?.display_name)
          setStats(myStats || { played: 0, correct: 0, accuracy: 0 })
        }
      } catch (err) {
        console.error(err)
      }

      setLoading(false)
    }

    loadProfile()
  }, [session])

  if (!session) {
    return <Navigate to="/auth" replace />
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-1">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-500 mb-6" />
        <p className="text-slate-400 font-medium tracking-wide animate-pulse">Loading Profile...</p>
      </div>
    )
  }

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  }

  const statCardVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { type: "spring", bounce: 0.4 } }
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-3xl mx-auto w-full py-8"
    >
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-[2rem] overflow-hidden shadow-2xl backdrop-blur-xl relative">
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-cyan-500/20 border-b border-white/5"></div>
        
        <div className="px-8 pt-20 pb-8 relative z-10 flex flex-col md:flex-row items-center md:items-end gap-6 border-b border-slate-800/80">
          <div className="w-28 h-28 bg-slate-900 rounded-full flex items-center justify-center border-4 border-slate-800 shadow-xl overflow-hidden relative group">
            <div className="absolute inset-0 bg-indigo-500/20 group-hover:bg-indigo-500/40 transition-colors"></div>
            <User className="w-12 h-12 text-indigo-300 relative z-10" />
          </div>
          <div className="text-center md:text-left pb-2">
            <h1 className="text-3xl font-extrabold mb-1 text-white">{profile?.display_name || 'Anonymous'}</h1>
            <p className="text-indigo-300 font-medium">{session.user.email}</p>
          </div>
        </div>
        
        <div className="p-8">
          <h2 className="text-xl font-bold flex items-center gap-3 mb-8 text-slate-200">
            <Activity className="w-6 h-6 text-cyan-400" />
            Your Dashboard
          </h2>
          
          {stats ? (
            <motion.div 
              initial="hidden" 
              animate="visible" 
              variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-6"
            >
              <motion.div variants={statCardVariants} className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/50 flex flex-col items-center justify-center relative overflow-hidden group hover:bg-slate-800/60 transition-colors">
                <Hash className="w-6 h-6 text-indigo-400/50 absolute top-4 right-4" />
                <div className="text-5xl font-mono font-black text-white mb-2">{stats.played}</div>
                <div className="text-xs text-indigo-300 uppercase tracking-widest font-semibold">Rounds Played</div>
              </motion.div>
              
              <motion.div variants={statCardVariants} className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/50 flex flex-col items-center justify-center relative overflow-hidden group hover:bg-slate-800/60 transition-colors">
                <Target className="w-6 h-6 text-emerald-400/50 absolute top-4 right-4" />
                <div className="text-5xl font-mono font-black text-emerald-400 mb-2">{stats.correct}</div>
                <div className="text-xs text-emerald-200/70 uppercase tracking-widest font-semibold">Correct</div>
              </motion.div>

              <motion.div variants={statCardVariants} className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/50 flex flex-col items-center justify-center relative overflow-hidden group hover:bg-slate-800/60 transition-colors">
                <Activity className="w-6 h-6 text-cyan-400/50 absolute top-4 right-4" />
                <div className="text-5xl font-mono font-black text-cyan-400 mb-2">{stats.accuracy}<span className="text-3xl text-cyan-400/50">%</span></div>
                <div className="text-xs text-cyan-200/70 uppercase tracking-widest font-semibold">Accuracy</div>
              </motion.div>
            </motion.div>
          ) : (
            <p className="text-slate-500 text-center py-12">Play some games to see your stats here.</p>
          )}
        </div>
      </div>
    </motion.div>
  )
}
