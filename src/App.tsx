import { useState, useEffect, useRef } from 'react'
import { 
  BookOpen, Trophy, Home, FileText, Cpu, 
  Calculator, PieChart, TrendingUp, ShoppingBag, Landmark, 
  Send, X, Bot, Sparkles, ChevronRight, Star, Flame, Zap,
  CheckCircle2, Clock, Award, BarChart3, GraduationCap, Pencil
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const subjects = [
  { id: 'maths', name: 'Mathematics', icon: Calculator, color: 'from-blue-500 to-cyan-400', mastery: 65, topics: ['Algebra', 'Geometry', 'Trigonometry'], hasTool: true },
  { id: 'english', name: 'English Language', icon: BookOpen, color: 'from-purple-500 to-pink-400', mastery: 42, topics: ['Essay Writing', 'Comprehension', 'Oral English'], hasTool: false },
  { id: 'business', name: 'Business Management', icon: TrendingUp, color: 'from-orange-500 to-yellow-400', mastery: 80, topics: ['Management Process', 'Ownership', 'Marketing'], hasTool: false },
  { id: 'accounting', name: 'Financial Accounting', icon: PieChart, color: 'from-emerald-500 to-teal-400', mastery: 30, topics: ['Double Entry', 'Balance Sheets', 'Partnership'], hasTool: true },
  { id: 'economics', name: 'Economics', icon: Landmark, color: 'from-red-500 to-orange-400', mastery: 55, topics: ['Microeconomics', 'Macroeconomics', 'Supply & Demand'], hasTool: true },
  { id: 'ict', name: 'ICT', icon: Cpu, color: 'from-indigo-500 to-purple-400', mastery: 90, topics: ['Hardware', 'Software', 'Networking'], hasTool: false },
  { id: 'commerce', name: 'Commerce', icon: ShoppingBag, color: 'from-amber-600 to-yellow-500', mastery: 72, topics: ['Trade', 'Advertising', 'Banking'], hasTool: false },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [selectedSubject, setSelectedSubject] = useState<any>(null)
  const [chatOpen, setChatOpen] = useState(false)
  const [messages, setMessages] = useState<any[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [xp, setXp] = useState(2450)
  const [streak] = useState(5)
  const [calcValue, setCalcValue] = useState('0')
  const [sessionMode, setSessionMode] = useState<'tutor' | 'examiner'>('tutor')
  const [showTool, setShowTool] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const hapticFeedback = () => {
    try {
      if ('vibrate' in navigator) {
        navigator.vibrate(10)
      }
    } catch (e) {
      // Haptic feedback not supported or blocked
    }
  }

  const startTutorSession = (subject: any, initialMsg?: string) => {
    hapticFeedback()
    setSelectedSubject(subject)
    setChatOpen(true)
    setSessionMode('tutor')
    setShowTool(false)
    setCalcValue('0')
    const greeting = initialMsg || `Hello Dawda! I'm your ${subject.name} tutor. I've been reviewing your WASSCE syllabus for Gambia. What topic should we tackle today?`
    setMessages([{ role: 'assistant', content: greeting }])
  }

  const handleSendMessage = async () => {
    if (!input.trim() || loading) return
    hapticFeedback()
    
    const userMsg = { role: 'user', content: input }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    setXp(prev => prev + 15)

    try {
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: input,
          subject: selectedSubject?.name,
          mode: sessionMode
        })
      })
      const data = await response.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: "My connection to the cloud is a bit shaky. Please make sure the backend is running!" }])
    } finally {
      setLoading(false)
    }
  }

  const handleCalc = (val: string) => {
    hapticFeedback()
    if (val === 'C') setCalcValue('0')
    else if (val === '=') {
      try {
        setCalcValue(eval(calcValue).toString())
      } catch {
        setCalcValue('Error')
      }
    } else {
      setCalcValue(prev => prev === '0' ? val : prev + val)
    }
  }

  // Simple markdown table renderer
  const renderMessage = (content: string) => {
    // Check if the message contains a markdown table
    if (content.includes('|') && content.includes('---')) {
      const lines = content.split('\n')
      const tableStart = lines.findIndex(l => l.includes('|'))
      const tableEnd = lines.findIndex((l, i) => i > tableStart && !l.includes('|'))
      
      if (tableStart !== -1) {
        const before = lines.slice(0, tableStart).join('\n')
        const tableLines = lines.slice(tableStart, tableEnd === -1 ? lines.length : tableEnd)
        const after = tableEnd === -1 ? '' : lines.slice(tableEnd).join('\n')
        
        // Parse table
        const rows = tableLines.filter(l => !l.includes('---'))
        const headers = rows[0]?.split('|').filter(c => c.trim())
        const dataRows = rows.slice(1).map(r => r.split('|').filter(c => c.trim()))
        
        return (
          <div>
            {before && <p className="mb-2">{before}</p>}
            <div className="overflow-x-auto my-3">
              <table className="w-full text-[10px] border-collapse bg-black/20 rounded-lg overflow-hidden">
                <thead>
                  <tr className="bg-white/5">
                    {headers?.map((h, i) => (
                      <th key={i} className="p-2 text-left font-black uppercase tracking-wider border-b border-white/10">{h.trim()}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dataRows.map((row, i) => (
                    <tr key={i} className="border-b border-white/5">
                      {row.map((cell, j) => (
                        <td key={j} className="p-2 font-mono">{cell.trim()}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {after && <p className="mt-2">{after}</p>}
          </div>
        )
      }
    }
    return <p className="whitespace-pre-wrap">{content}</p>
  }

  return (
    <div className="min-h-screen pb-24 text-white bg-[#0f172a] font-sans selection:bg-blue-500/30">
      {/* Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[70%] h-[70%] bg-blue-600/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[70%] h-[70%] bg-purple-600/10 rounded-full blur-[120px] animate-pulse delay-1000" />
      </div>

      <AnimatePresence mode="wait">
        {!chatOpen ? (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full"
          >
            {/* Header */}
            <header className="sticky top-0 z-40 px-6 py-4 glass border-b border-white/5">
              <div className="flex items-center justify-between mx-auto max-w-lg">
                <div>
                  <h1 className="text-xl font-black tracking-tight bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent cursor-pointer" onClick={() => setActiveTab('home')}>WASSCE MASTERY</h1>
                  <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Gambia Finals 2026</p>
                </div>
                <div className="flex items-center gap-3">
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    onClick={() => setActiveTab('user')}
                    className="px-3 py-1.5 text-[10px] font-black rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3 h-3 fill-current" />
                    LV. {Math.floor(xp / 200)} • {xp} XP
                  </motion.div>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 p-0.5 border border-white/20 shadow-lg cursor-pointer" onClick={() => setActiveTab('user')}>
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Profile" className="w-full h-full rounded-full" />
                  </div>
                </div>
              </div>
            </header>

            {/* Main Content */}
            <main className="px-6 mt-6 space-y-6 mx-auto max-w-lg">
              {/* Home Tab */}
              {activeTab === 'home' && (
                <>
                  <section className="space-y-1">
                    <h2 className="text-2xl font-black tracking-tight">Hello, Dawda 👋</h2>
                    <p className="text-white/50 text-sm font-medium">You're crushing your study goals!</p>
                  </section>

                  {/* Streak Card */}
                  <section className="glass-card flex items-center justify-between p-5 border-l-4 border-l-orange-500">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center shadow-[0_0_20px_rgba(249,115,22,0.4)]">
                        <Flame className="text-white w-6 h-6 fill-current" />
                      </div>
                      <div>
                        <p className="text-sm font-black uppercase tracking-wide">{streak} Day Streak</p>
                        <p className="text-[10px] text-white/50 font-bold uppercase tracking-wider">Top 5% in Gambia</p>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      {[1, 1, 1, 1, 1, 0, 0].map((active, i) => (
                        <div key={i} className={cn("w-2 h-8 rounded-full transition-all duration-500", active ? "bg-orange-500" : "bg-white/10")} />
                      ))}
                    </div>
                  </section>

                  {/* Subjects Grid */}
                  <section className="space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-widest text-white/40">Subject Mastery</h3>
                    <div className="grid grid-cols-1 gap-3">
                      {subjects.map((sub, i) => (
                        <motion.div
                          key={sub.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => startTutorSession(sub)}
                          className="glass-card group relative p-5 border-white/5 cursor-pointer"
                        >
                          <div className="flex items-center gap-5 relative z-10">
                            <div className={cn("w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-xl border border-white/10 group-hover:scale-110 transition-transform", sub.color)}>
                              <sub.icon className="w-7 h-7 text-white" />
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-center mb-1">
                                <h4 className="font-black text-sm uppercase tracking-tight">{sub.name}</h4>
                                <span className="text-[10px] font-black text-white/30 tracking-widest">{sub.mastery}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${sub.mastery}%` }}
                                  className={cn("h-full bg-gradient-to-r", sub.color)} 
                                />
                              </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-white/60 transition-colors" />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </section>
                </>
              )}

              {/* Mock Exams Tab */}
              {activeTab === 'exams' && (
                <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                  <header>
                    <h2 className="text-2xl font-black">Mock Exams</h2>
                    <p className="text-white/50 text-sm">Simulated WASSCE Gambia Finals</p>
                  </header>
                  <div className="glass-card bg-gradient-to-br from-blue-600/20 to-indigo-600/20 border-blue-500/20 p-6">
                    <div className="flex flex-col items-center text-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center">
                        <Star className="text-blue-400 w-8 h-8 fill-current" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black">Generate Full Mock</h3>
                        <p className="text-xs text-white/50 mt-1 max-w-[200px]">Dawda will create a full WASSCE-style paper based on your weakest areas.</p>
                      </div>
                      <button 
                        onClick={() => {
                          setSelectedSubject({ name: 'Mock Examiner', icon: Star, color: 'from-blue-600 to-indigo-600' })
                          setSessionMode('examiner')
                          setChatOpen(true)
                          setMessages([{ role: 'assistant', content: "Welcome to your Mock Exam session! I'll pose 5 WASSCE-style questions. Type 'START' when ready." }])
                        }}
                        className="w-full py-3 bg-blue-600 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-blue-600/20"
                      >
                        Start Session
                      </button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-[10px] font-black uppercase text-white/30 tracking-widest">Recent Performance</h3>
                    {[
                      { name: 'Mathematics P2', date: '2 days ago', score: 'B2 (72%)', color: 'text-blue-400' },
                      { name: 'Accounting P1', date: 'Yesterday', score: 'A1 (85%)', color: 'text-emerald-400' }
                    ].map((exam, i) => (
                      <div key={i} className="glass-card flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className={cn("w-5 h-5", exam.color)} />
                          <div>
                            <p className="text-sm font-bold">{exam.name}</p>
                            <p className="text-[10px] text-white/40">{exam.date}</p>
                          </div>
                        </div>
                        <span className={cn("font-black text-sm", exam.color)}>{exam.score}</span>
                      </div>
                    ))}
                  </div>
                </motion.section>
              )}

              {/* Profile / XP Tab */}
              {activeTab === 'user' && (
                <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                  <div className="flex flex-col items-center gap-4">
                    <div className="relative">
                      <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 p-1 border-2 border-white/10 shadow-2xl overflow-hidden">
                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Profile" className="w-full h-full rounded-full" />
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center border-4 border-[#0f172a]">
                        <Flame className="w-4 h-4 text-white fill-current" />
                      </div>
                    </div>
                    <div className="text-center">
                      <h2 className="text-2xl font-black tracking-tight">Dawda</h2>
                      <p className="text-white/40 text-xs font-black uppercase tracking-widest">Level {Math.floor(xp / 200)} Scholar</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="glass-card flex flex-col items-center justify-center p-4 gap-2">
                      <Zap className="text-blue-400 w-6 h-6 fill-current" />
                      <p className="text-xl font-black">{xp}</p>
                      <p className="text-[8px] font-black uppercase text-white/30 tracking-widest">Total XP</p>
                    </div>
                    <div className="glass-card flex flex-col items-center justify-center p-4 gap-2">
                      <Trophy className="text-orange-400 w-6 h-6" />
                      <p className="text-xl font-black">12</p>
                      <p className="text-[8px] font-black uppercase text-white/30 tracking-widest">Badges Earned</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-[10px] font-black uppercase text-white/30 tracking-widest">Scholar Achievements</h3>
                    {[
                      { name: 'Night Owl', desc: 'Studied after 10 PM for 3 days', icon: Clock, color: 'from-purple-500 to-indigo-600' },
                      { name: 'Maths Pro', desc: 'Reached 60% mastery in Maths', icon: BarChart3, color: 'from-blue-500 to-cyan-500' },
                      { name: 'Ledger Legend', desc: 'Completed 10 Accounting problems', icon: Award, color: 'from-emerald-500 to-teal-500' }
                    ].map((ach, i) => (
                      <div key={i} className="glass-card flex items-center gap-4">
                        <div className={cn("w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-lg", ach.color)}>
                          <ach.icon className="text-white w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-sm font-black tracking-tight">{ach.name}</p>
                          <p className="text-[10px] text-white/40 font-medium">{ach.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.section>
              )}
            </main>
          </motion.div>
        ) : (
          /* Chat UI Overlay with Embedded Tools */
          <motion.div 
            key="chat"
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-0 z-[100] bg-[#0f172a] flex flex-col"
          >
            {/* Chat Header with Mode Toggle */}
            <header className="p-4 glass border-b border-white/5 flex items-center justify-between shadow-2xl">
              <div className="flex items-center gap-3">
                <div className={cn("w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-lg border border-white/10", selectedSubject?.color || 'from-blue-600 to-indigo-700')}>
                  {selectedSubject?.icon ? <selectedSubject.icon className="text-white w-5 h-5" /> : <Bot className="text-white w-5 h-5" />}
                </div>
                <div>
                  <h2 className="font-black text-xs uppercase tracking-tight">{selectedSubject?.name || 'AI Tutor'}</h2>
                  {/* Mode Toggle */}
                  <div className="flex items-center gap-2 mt-1">
                    <button 
                      onClick={() => setSessionMode('tutor')}
                      className={cn("text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full transition-all", sessionMode === 'tutor' ? "bg-blue-500 text-white" : "bg-white/5 text-white/40")}
                    >
                      <GraduationCap className="w-3 h-3 inline mr-1" />Tutor
                    </button>
                    <button 
                      onClick={() => setSessionMode('examiner')}
                      className={cn("text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full transition-all", sessionMode === 'examiner' ? "bg-orange-500 text-white" : "bg-white/5 text-white/40")}
                    >
                      <Pencil className="w-3 h-3 inline mr-1" />Examiner
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {/* Tool Toggle (only for subjects with tools) */}
                {selectedSubject?.hasTool && (
                  <button 
                    onClick={() => setShowTool(!showTool)}
                    className={cn("w-9 h-9 rounded-full flex items-center justify-center transition-colors", showTool ? "bg-blue-500 text-white" : "bg-white/5 text-white/40 hover:bg-white/10")}
                    aria-label="Toggle Tool"
                  >
                    <Calculator className="w-4 h-4" />
                  </button>
                )}
                <button 
                  onClick={() => {
                    hapticFeedback()
                    setChatOpen(false)
                  }} 
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
                  aria-label="Close Chat"
                >
                  <X className="w-4 h-4 text-white/60" />
                </button>
              </div>
            </header>

            {/* Embedded Tool Panel (Collapsible) */}
            <AnimatePresence>
              {showTool && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-b border-white/5"
                >
                  <div className="p-4 bg-black/20">
                    {/* Calculator for Maths/Econ/Accounting */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-black uppercase text-white/40 tracking-widest">Study Calculator</span>
                      <span className="text-[8px] font-bold text-white/20">v1.0</span>
                    </div>
                    <div className="bg-black/30 rounded-xl p-3 text-right mb-3 border border-white/5">
                      <div className="text-xl font-black tracking-tight font-mono">{calcValue}</div>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', 'C', '=', '+'].map(btn => (
                        <button 
                          key={btn} 
                          onClick={() => handleCalc(btn)}
                          className={cn(
                            "py-2 rounded-lg font-black text-xs active:scale-90 transition-all",
                            btn === '=' ? "bg-blue-600 text-white" : 
                            btn === 'C' ? "bg-red-500/20 text-red-400" :
                            "bg-white/5 hover:bg-white/10 text-white/70"
                          )}
                        >
                          {btn}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
              {messages.map((msg, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 15, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  key={i} 
                  className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}
                >
                  <div className={cn(
                    "max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed font-medium",
                    msg.role === 'user' 
                      ? "bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-tr-none shadow-[0_10px_30px_rgba(37,99,235,0.4)]" 
                      : "bg-white/5 border border-white/10 text-white/90 rounded-tl-none backdrop-blur-3xl shadow-xl"
                  )}>
                    {renderMessage(msg.content)}
                  </div>
                </motion.div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/10 p-3 rounded-2xl rounded-tl-none">
                    <div className="flex gap-1.5">
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce delay-150" />
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce delay-300" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} className="h-4" />
            </div>

            {/* Chat Input */}
            <div className="p-4 bg-[#0f172a]/80 backdrop-blur-3xl border-t border-white/5">
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 p-1.5 rounded-full mx-auto max-w-lg shadow-2xl">
                <input 
                  autoFocus
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder={sessionMode === 'examiner' ? "Type your answer..." : `Ask about ${selectedSubject?.name.split(' ')[0]}...`}
                  className="flex-1 bg-transparent px-4 py-2 text-sm outline-none placeholder:text-white/20"
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={loading}
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-50 shadow-lg"
                >
                  <Send className="w-4 h-4 text-white fill-current" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!chatOpen && (
        <nav className="fixed bottom-0 left-0 right-0 glass px-6 py-4 border-t border-white/5 z-50 rounded-t-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
          <div className="flex items-center justify-between max-w-lg mx-auto">
            {[
              { id: 'home', icon: Home, label: 'Home' },
              { id: 'exams', icon: FileText, label: 'Mock' },
              { id: 'user', icon: Trophy, label: 'XP' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  hapticFeedback()
                  setActiveTab(item.id)
                }}
                className={cn(
                  "flex flex-col items-center gap-1.5 transition-all duration-300 flex-1", 
                  activeTab === item.id ? "text-blue-400 -translate-y-1" : "text-white/20 hover:text-white/50"
                )}
              >
                <item.icon className={cn("w-5 h-5", activeTab === item.id && "fill-current")} />
                <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                {activeTab === item.id && (
                  <motion.div layoutId="nav-glow" className="absolute -bottom-2 w-1.5 h-1.5 bg-blue-400 rounded-full shadow-[0_0_15px_rgba(59,130,246,1)]" />
                )}
              </button>
            ))}
          </div>
        </nav>
      )}
    </div>
  )
}
