import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import LandingPage from './pages/LandingPage'
import GameScreen from './pages/GameScreen'
import LeaderboardPage from './pages/LeaderboardPage'
import AuthPage from './pages/AuthPage'
import ProfilePage from './pages/ProfilePage'
import { BrainCircuit, LogOut, User, Trophy } from 'lucide-react'
import { supabase } from './lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import clsx from 'clsx'

function App() {
  const [session, setSession] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-indigo-500/30 bg-[#020617] text-slate-200 overflow-x-hidden relative">
      {/* Background Glow Effects */}
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-cyan-900/20 rounded-full blur-[120px] pointer-events-none"></div>

      <header className="border-b border-white/5 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-50 shadow-2xl">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="bg-indigo-500/10 p-2 rounded-xl border border-indigo-500/20 group-hover:bg-indigo-500/20 transition-colors">
              <BrainCircuit className="w-6 h-6 text-indigo-400" />
            </div>
            <span className="text-xl font-black tracking-tight text-white group-hover:text-indigo-100 transition-colors">
              Human or AI?
            </span>
          </Link>
          
          <nav className="flex items-center gap-2 sm:gap-6 text-sm font-semibold">
            <Link to="/leaderboard" className="hidden sm:flex items-center gap-2 text-slate-300 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-slate-800/50">
              <Trophy className="w-4 h-4" />
              Leaderboard
            </Link>
            
            {session ? (
              <div className="flex items-center gap-2 sm:gap-4 ml-4 pl-4 border-l border-slate-800">
                <Link to="/profile" className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-slate-800/50">
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">Profile</span>
                </Link>
                <button onClick={handleLogout} className="flex items-center gap-2 text-slate-400 hover:text-red-400 transition-colors px-3 py-2 rounded-lg hover:bg-red-500/10 hover:border-red-500/20 border border-transparent">
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Log Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4 ml-4">
                <Link to="/auth" className="text-slate-300 hover:text-white transition-colors font-medium">
                  Log In
                </Link>
                <Link to="/auth" className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl transition-all shadow-[0_0_15px_-3px_rgba(79,70,229,0.4)] hover:shadow-[0_0_20px_-3px_rgba(79,70,229,0.6)] font-bold">
                  Play Now
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 relative z-10">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/play" element={<GameScreen session={session} />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/profile" element={<ProfilePage session={session} />} />
          </Routes>
        </AnimatePresence>
      </main>
      
      <footer className="border-t border-white/5 py-8 mt-auto text-center text-slate-500 text-sm backdrop-blur-md relative z-10">
        <p>Created for the Human or AI Challenge</p>
      </footer>
    </div>
  )
}

export default App
