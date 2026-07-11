import { Link } from 'react-router-dom'
import { BrainCircuit, Play } from 'lucide-react'
import { motion } from 'framer-motion'

export default function LandingPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } }
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col items-center justify-center flex-1 text-center max-w-4xl mx-auto py-12 px-4"
    >
      <motion.div variants={itemVariants} className="relative mb-8">
        <div className="absolute inset-0 bg-indigo-500 blur-3xl opacity-20 rounded-full"></div>
        <div className="bg-slate-900/50 p-6 rounded-full border border-indigo-500/20 backdrop-blur-xl relative shadow-[0_0_40px_-10px_rgba(99,102,241,0.3)]">
          <BrainCircuit className="w-20 h-20 text-indigo-400" />
        </div>
      </motion.div>
      
      <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-6 text-white drop-shadow-sm">
        Can you tell what's <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400">real</span>?
      </motion.h1>
      
      <motion.p variants={itemVariants} className="text-xl text-slate-400 mb-12 max-w-2xl leading-relaxed">
        Test your intuition against the machine. We'll show you an image, a snippet of code, text, or audio. Your job is simple: decide if it was created by a <span className="text-slate-200 font-semibold">Human</span> or an <span className="text-indigo-300 font-semibold">AI</span>.
      </motion.p>

      <motion.div variants={itemVariants} className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 rounded-full blur opacity-40 group-hover:opacity-75 transition duration-500 group-hover:duration-200"></div>
        <Link 
          to="/play" 
          className="relative inline-flex items-center justify-center gap-3 px-10 py-5 bg-slate-900 text-white rounded-full font-bold text-xl transition-transform hover:scale-105 active:scale-95 border border-slate-700/50 hover:border-slate-500/50 overflow-hidden"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-cyan-500/20 opacity-0 group-hover:opacity-100 transition-opacity"></span>
          <Play className="w-6 h-6 fill-white" />
          <span className="relative z-10">Start Playing</span>
        </Link>
      </motion.div>

      <motion.div variants={itemVariants} className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
        <div className="bg-slate-900/40 p-8 rounded-3xl border border-slate-800 backdrop-blur-md hover:bg-slate-800/40 transition-colors">
          <h3 className="font-semibold text-xl mb-3 text-slate-200">5 Content Types</h3>
          <p className="text-slate-400">Images, Text, Code, Voice, and Artwork. A truly multimodal challenge.</p>
        </div>
        <div className="bg-slate-900/40 p-8 rounded-3xl border border-slate-800 backdrop-blur-md hover:bg-slate-800/40 transition-colors">
          <h3 className="font-semibold text-xl mb-3 text-slate-200">Global Leaderboard</h3>
          <p className="text-slate-400">Compete against players worldwide to see who has the best detector.</p>
        </div>
        <div className="bg-slate-900/40 p-8 rounded-3xl border border-slate-800 backdrop-blur-md hover:bg-slate-800/40 transition-colors">
          <h3 className="font-semibold text-xl mb-3 text-slate-200">Learn the Tells</h3>
          <p className="text-slate-400">Detailed explanations after every round help you spot AI generations better.</p>
        </div>
      </motion.div>
    </motion.div>
  )
}
