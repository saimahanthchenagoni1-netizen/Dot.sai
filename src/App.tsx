import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  ArrowUp, 
  SquarePen, 
  Trash2, 
  Copy, 
  Check, 
  Search, 
  Moon, 
  Sun,
  Pencil,
  X,
  FileText,
  Image as ImageIcon,
  BookOpen,
  Notebook,
  Settings,
  HelpCircle,
  Menu
} from 'lucide-react';

// Multi-color beautiful gradient 4-point Sparkle emblem
function SparkleEmblem() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2C12 2 12.5 8.5 14.5 10.5C16.5 12.5 22 13 22 13C22 13 16.5 13.5 14.5 15.5C12.5 17.5 12 24 12 24C12 24 11.5 17.5 9.5 15.5C7.5 13.5 2 13 2 13C2 13 7.5 12.5 9.5 10.5C11.5 8.5 12 2 12 2Z" fill="url(#sparkle-grad)" />
      <defs>
        <linearGradient id="sparkle-grad" x1="2" y1="2" x2="22" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4285F4" />
          <stop offset="50%" stopColor="#9B72CB" />
          <stop offset="100%" stopColor="#D96570" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// Custom absolute bubble-free list markers
function HollowMark({ size = 10, className = "" }) {
  return (
    <svg 
      className={`stroke-current fill-none stroke-2 inline-block ${className}`}
      width={size} 
      height={size} 
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r="7" />
    </svg>
  );
}

// Simple parser for formatting inline markdown accents like code bits or bold weights
function parseInlineHighlighting(raw: string, theme: 'dark' | 'light'): string {
  let html = raw.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  const codeStyle = theme === 'light' 
    ? 'px-1 py-0.5 bg-zinc-150 text-zinc-900 rounded font-mono text-[11.5px]'
    : 'px-1 py-0.5 bg-zinc-800 text-zinc-100 rounded font-mono text-[11.5px]';
  html = html.replace(/`(.*?)`/g, `<code class="${codeStyle}">$1</code>`);
  return html;
}

// Gorgeous bubble-free list item formatting
function FormattedMessage({ text, theme }: { text: string; theme: 'dark' | 'light' }) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const pieces = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className={`space-y-3.5 text-[14.5px] leading-relaxed font-sans ${theme === 'light' ? 'text-zinc-805' : 'text-stone-300'}`}>
      {pieces.map((piece, pIdx) => {
        if (piece.startsWith('```')) {
          const match = piece.match(/```(\w*)\n([\s\S]*?)```/);
          const blockLang = match ? match[1] : 'code';
          const codeBody = match ? match[2] : piece.slice(3, -3);

          return (
            <div 
              key={pIdx} 
              className={`my-4 rounded-xl border ${
                theme === 'light' 
                  ? 'border-zinc-200 bg-zinc-50' 
                  : 'border-white/5 bg-zinc-950/60'
              } overflow-hidden text-xs font-mono`}
            >
              <div className={`flex items-center justify-between px-4 py-2 ${theme === 'light' ? 'bg-zinc-100 text-zinc-500' : 'bg-zinc-900/40 text-stone-400'} border-b border-white/5 text-[10px]`}>
                <span className="uppercase tracking-widest font-semibold">{blockLang || 'code'}</span>
                <button
                  onClick={() => handleCopy(codeBody, pIdx)}
                  className={`flex items-center gap-1 transition-transform active:scale-95 duration-100 ${theme === 'light' ? 'hover:text-black' : 'hover:text-white'}`}
                >
                  {copiedIndex === pIdx ? (
                    <>
                      <Check size={11} className="text-emerald-500" />
                      <span className="text-emerald-555 font-semibold">Copied</span>
                    </>
                  ) : (
                    <span className="opacity-80">Copy</span>
                  )}
                </button>
              </div>
              <pre className={`p-4 overflow-x-auto text-left leading-normal select-all ${theme === 'light' ? 'text-zinc-900 bg-zinc-100/20' : 'text-stone-300 bg-black/40'}`}>
                <code>{codeBody}</code>
              </pre>
            </div>
          );
        }

        const linesList = piece.split('\n');
        return linesList.map((lineStr, lineIdx) => {
          const trimmed = lineStr.trim();

          if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            return (
              <div key={`${pIdx}-${lineIdx}`} className="flex items-start gap-2.5 pl-1.5 my-1.5">
                <HollowMark size={6} className="text-zinc-400 shrink-0 mt-[9px]" />
                <span dangerouslySetInnerHTML={{ __html: parseInlineHighlighting(trimmed.slice(2), theme) }} />
              </div>
            );
          }

          const numberedMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
          if (numberedMatch) {
            return (
              <div key={`${pIdx}-${lineIdx}`} className="flex items-start gap-2.5 pl-1.5 my-1.5">
                <span className="text-zinc-400 font-mono text-[11px] font-bold shrink-0 mt-[3px]">{numberedMatch[1]}.</span>
                <span dangerouslySetInnerHTML={{ __html: parseInlineHighlighting(numberedMatch[2], theme) }} />
              </div>
            );
          }

          if (trimmed === '') {
            return <div key={`${pIdx}-${lineIdx}`} className="h-2" />;
          }

          return (
            <p 
              key={`${pIdx}-${lineIdx}`} 
              className={theme === 'light' ? 'text-zinc-800' : 'text-stone-300'}
              dangerouslySetInnerHTML={{ __html: parseInlineHighlighting(lineStr, theme) }} 
            />
          );
        });
      })}
    </div>
  );
}

// Fast typewriter streamer
function TypewriterResponse({ text, theme, onComplete }: { text: string; theme: 'dark' | 'light'; onComplete?: () => void }) {
  const [revealed, setRevealed] = useState('');

  useEffect(() => {
    if (!text) {
      onComplete?.();
      return;
    }

    let pointer = 0;
    const increment = Math.max(1, Math.ceil(text.length / 50));
    const delay = 10; 

    const clock = setInterval(() => {
      pointer += increment;
      if (pointer >= text.length) {
        setRevealed(text);
        clearInterval(clock);
        onComplete?.();
      } else {
        setRevealed(text.substring(0, pointer));
      }
    }, delay);

    return () => clearInterval(clock);
  }, [text, onComplete]);

  return <FormattedMessage text={revealed} theme={theme} />;
}

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  simulated?: boolean;
  attachments?: { id: string; name: string; type: string; url?: string }[];
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  timestamp: string;
}

export default function App() {
  // Onboarding credentials state
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [userName, setUserName] = useState('');
  const [userDOB, setUserDOB] = useState('');
  const [tempName, setTempName] = useState('');
  const [tempDOB, setTempDOB] = useState('');

  // Conversation memory
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  // Time-aware and randomize greeting state
  const [timeGreeting, setTimeGreeting] = useState('');
  const [mainPrompt, setMainPrompt] = useState('what can we work on?');

  const refreshGreeting = (explicitName?: string) => {
    const hour = new Date().getHours();
    let greetingStr = 'Hello';
    if (hour >= 5 && hour < 12) {
      greetingStr = 'Good morning';
    } else if (hour >= 12 && hour < 17) {
      greetingStr = 'Good afternoon';
    } else if (hour >= 17 && hour < 22) {
      greetingStr = 'Good evening';
    } else {
      greetingStr = 'Good night';
    }

    const prompts = [
      'What should we focus on?',
      'what can we work on?',
      'How can I help you today?',
      'What are we building next?',
      'What is on your mind today?'
    ];
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];

    const resolvedName = explicitName !== undefined ? explicitName : userName;
    setTimeGreeting(`${greetingStr}, ${resolvedName || 'Sai'}`);
    setMainPrompt(randomPrompt);
  };

  // Styling toggle
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  // Files draft attachments state
  const [attachments, setAttachments] = useState<{ id: string; name: string; type: string; url?: string }[]>([]);

  // Sliding drawer (defaulting open to show history directly in the sidebar)
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typedMessageIds, setTypedMessageIds] = useState<Record<string, boolean>>({});

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const filesArray: File[] = Array.from(e.target.files);
    const newAttachments = filesArray.map((f: File) => ({
      id: String(Date.now() + Math.random()),
      name: f.name,
      type: f.type.startsWith('image/') ? 'image' : 'file',
      url: f.type.startsWith('image/') ? URL.createObjectURL(f) : undefined
    }));
    setAttachments(prev => [...prev, ...newAttachments]);
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  // Auto-scroll inside chat lists
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  // Read storage coordinates
  useEffect(() => {
    const savedName = localStorage.getItem('dot_username');
    const savedDOB = localStorage.getItem('dot_userdob');
    const savedOnboarded = localStorage.getItem('dot_onboarded');
    const savedBg = localStorage.getItem('dot_theme');
    const savedSessions = localStorage.getItem('dot_chat_sessions');

    let activeName = '';
    if (savedOnboarded === 'true' && savedName && savedDOB) {
      setUserName(savedName);
      setUserDOB(savedDOB);
      setIsOnboarded(true);
      activeName = savedName;
    } else {
      // Auto default to guest name if none exists yet, but still prompt
    }
    
    if (savedBg === 'light' || savedBg === 'dark') {
      setTheme(savedBg);
    } else {
      setTheme('dark'); // Matches requested design perfectly
    }

    if (savedSessions) {
      try {
        const parsed = JSON.parse(savedSessions);
        // Guarantee only non-empty historic dialogue logs show
        const validSessions = parsed.filter((s: ChatSession) => s.messages && s.messages.length > 0);
        setChatHistory(validSessions);
      } catch (e) {
        console.warn("Could not load archive database logs:", e);
      }
    }

    // Always restart with a fresh clean chat workspace on reload!
    setMessages([]);
    setCurrentSessionId(null);
    refreshGreeting(activeName);
  }, []);

  const saveHistoryList = (newList: ChatSession[]) => {
    // Only save logs with non-empty dialogue list
    const validList = newList.filter(s => s.messages && s.messages.length > 0);
    localStorage.setItem('dot_chat_sessions', JSON.stringify(validList));
    setChatHistory(validList);
  };

  const submitOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempName.trim() && tempDOB.trim()) {
      const formattedName = tempName.trim();
      const formattedDOB = tempDOB.trim();
      
      localStorage.setItem('dot_username', formattedName);
      localStorage.setItem('dot_userdob', formattedDOB);
      localStorage.setItem('dot_onboarded', 'true');
      
      setUserName(formattedName);
      setUserDOB(formattedDOB);
      setIsOnboarded(true);
      refreshGreeting(formattedName);
    }
  };

  const performLogout = () => {
    if (confirm("Would you like to wipe current session state and recalibrate credentials?")) {
      localStorage.removeItem('dot_username');
      localStorage.removeItem('dot_userdob');
      localStorage.removeItem('dot_onboarded');
      localStorage.removeItem('dot_chat_sessions');
      setIsOnboarded(false);
      setMessages([]);
      setChatHistory([]);
      setCurrentSessionId(null);
      setTempName('');
      setTempDOB('');
      setSidebarOpen(false);
    }
  };

  const toggleTheme = () => {
    const nextBg = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextBg);
    localStorage.setItem('dot_theme', nextBg);
  };

  const startNewChat = () => {
    setMessages([]);
    setCurrentSessionId(null);
    setInputValue('');
    refreshGreeting();
    if (inputRef.current) inputRef.current.focus();
  };

  const deleteSession = (sessId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = chatHistory.filter(s => s.id !== sessId);
    saveHistoryList(updated);
    if (currentSessionId === sessId) {
      setMessages([]);
      setCurrentSessionId(null);
    }
  };

  const loadSession = (session: ChatSession) => {
    setCurrentSessionId(session.id);
    setMessages(session.messages);
    
    // Bypass type streamers for loaded content
    const newlyTyped: Record<string, boolean> = {};
    session.messages.forEach(m => {
      if (m.role === 'model') {
        newlyTyped[m.id] = true;
      }
    });
    setTypedMessageIds(prev => ({ ...prev, ...newlyTyped }));
  };

  const backupConversationSession = (currentMessages: Message[]) => {
    if (currentMessages.length === 0) return;

    const firstUserText = currentMessages.find(m => m.role === 'user')?.text || "General Dialogue";
    const shortTitle = firstUserText.length > 28 ? firstUserText.slice(0, 28) + "..." : firstUserText;
    
    const sessId = currentSessionId || String(Date.now());
    let list: ChatSession[] = [];

    const index = chatHistory.findIndex(s => s.id === sessId);
    if (index > -1) {
      list = [...chatHistory];
      list[index] = {
        ...list[index],
        messages: currentMessages,
        timestamp: new Date().toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
      };
    } else {
      const newItem: ChatSession = {
        id: sessId,
        title: shortTitle,
        messages: currentMessages,
        timestamp: new Date().toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
      };
      list = [newItem, ...chatHistory];
      setCurrentSessionId(sessId);
    }

    saveHistoryList(list);
  };

  const handleSendMessage = async (textOverride?: string) => {
    const targetText = textOverride !== undefined ? textOverride : inputValue;
    if (!targetText.trim() && attachments.length === 0) return;

    if (textOverride === undefined) {
      setInputValue('');
    }

    const currentAttachments = [...attachments];
    setAttachments([]);

    let combinedText = targetText;
    if (currentAttachments.length > 0) {
      const descriptions = currentAttachments.map(a => `${a.type === 'image' ? 'Image' : 'File'}: "${a.name}"`).join(', ');
      combinedText = `${targetText}\n\n[Uploaded attachments: ${descriptions}]`;
    }

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage: Message = {
      id: String(Date.now()),
      role: 'user',
      text: targetText,
      timestamp,
      attachments: currentAttachments
    };

    const nextThread = [...messages, userMessage];
    setMessages(prev => [...prev, userMessage]);
    setIsThinking(true);

    try {
      const historyContext = messages.map(m => ({
        role: m.role,
        text: m.text
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: combinedText,
          history: historyContext,
          personality: 'core',
          name: userName
        })
      });

      const parsed = await response.json();
      setIsThinking(false);

      if (parsed.error) {
        throw new Error(parsed.error);
      }

      const botMessage: Message = {
        id: String(Date.now() + 1),
        role: 'model',
        text: parsed.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        simulated: parsed.simulated
      };

      const finalThread = [...nextThread, botMessage];
      setMessages(finalThread);
      backupConversationSession(finalThread);

    } catch (err: any) {
      setIsThinking(false);
      
      const textError = `Apologies ${userName || 'friend'}, I ran into an API problem. Please configure process.env.GEMINI_API_KEY inside the dashboard settings to activate my brain fully.`;
      
      const errorMessage: Message = {
        id: String(Date.now() + 1),
        role: 'model',
        text: textError,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const finalErrorThread = [...nextThread, errorMessage];
      setMessages(finalErrorThread);
      backupConversationSession(finalErrorThread);
    }
  };

  const filteredHistory = chatHistory.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Welcome / Onboarding module with minimalist aesthetic
  if (!isOnboarded) {
    return (
      <div className="min-h-screen w-full bg-[#090b0e] text-stone-200 flex flex-col items-center justify-center p-6 relative selection:bg-blue-500/20">
        <div className="absolute w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[100px] -top-32 pointer-events-none" />

        <motion.div 
          initial={{ opacity: 0, scale: 0.98, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm bg-[#111317] border border-white/5 p-8 rounded-[24px] shadow-2xl space-y-7 backdrop-blur-3xl z-10 text-center"
        >
          <div className="flex flex-col items-center space-y-3">
            <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center cursor-pointer shadow-lg shadow-white/10" />
            <div className="space-y-1">
              <h2 className="text-lg font-medium tracking-tight text-white font-sans">Initialize Dot</h2>
              <p className="text-xs text-stone-400">Please enter your profile to begin</p>
            </div>
          </div>

          <form onSubmit={submitOnboarding} className="space-y-4 pt-1 text-left">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-stone-400 uppercase block">
                Your Name
              </label>
              <input 
                autoFocus
                required
                type="text" 
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                className="w-full bg-white/[0.02] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-white/20 transition-all font-sans"
                placeholder="Name"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-stone-400 uppercase block">
                Date of Birth
              </label>
              <input 
                required
                type="date" 
                value={tempDOB}
                onChange={(e) => setTempDOB(e.target.value)}
                className="w-full bg-white/[0.02] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-stone-300 outline-none focus:border-white/20 transition-all font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-white text-black hover:bg-stone-100 transition duration-155 py-2.5 px-4 rounded-xl font-semibold text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 active:scale-[0.98] cursor-pointer mt-4"
            >
              <span>Begin Dialogue</span>
            </button>
          </form>

          <footer className="text-[10px] text-stone-500 font-mono tracking-wide">
            Your credentials stay locked safely within sandbox cookies.
          </footer>
        </motion.div>
      </div>
    );
  }

  // PRISTINE HIGH-FIDELITY APP SHELL MATCHING REFERENCE IMAGE
  return (
    <div className={`min-h-screen flex flex-row transition-colors duration-450 font-sans overflow-x-hidden relative ${
      theme === 'light' 
        ? 'bg-[#f7f8fa] text-zinc-900' 
        : 'bg-[#0d0e12] text-stone-200'
    }`}>
      
      {/* 
        ELITE SINGLE SIDEBAR Layout
        - Narrow, streamlined, pristine dark theme sidebar.
        - Contains only: Logo at top, New Chat button, and local historic conversations.
      */}
      <aside className={`w-[260px] shrink-0 flex flex-col justify-between py-6 px-4 z-30 relative border-r transition-all duration-350 select-none ${
        theme === 'light'
          ? 'bg-zinc-50 border-zinc-200 text-zinc-900'
          : 'bg-[#08090b] border-white/5 text-stone-300'
      }`}>
        <div className="flex flex-col h-full overflow-hidden space-y-6">
          {/* TOP HEADER: Logo and New Chat Pencil Icon on the right */}
          <div className="flex items-center justify-between">
            {/* Solid circular dot logo adapting correctly on light/dark mode */}
            <div 
              onClick={startNewChat}
              title="Dot Assistant"
              className={`w-5 h-5 rounded-full cursor-pointer transition-colors duration-300 shadow-md ${
                theme === 'light' ? 'bg-black' : 'bg-white'
              }`} 
            />

            {/* New Chat Icon Button (Pencil style) */}
            <button
              onClick={startNewChat}
              title="New Chat"
              className={`p-2 rounded-xl transition duration-150 active:scale-95 ${
                theme === 'light'
                  ? 'hover:bg-zinc-200 text-zinc-800'
                  : 'hover:bg-white/5 text-stone-300'
              }`}
            >
              <Pencil size={16} />
            </button>
          </div>

          {/* SEARCH HISTORY INPUT */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dialogues..."
              className={`w-full py-1.5 pl-8 pr-3 rounded-lg text-xs outline-none border transition-all ${
                theme === 'light'
                  ? 'bg-white border-zinc-200 text-zinc-950 placeholder-zinc-400'
                  : 'bg-[#13151a] border-[#222429] text-stone-100 placeholder-stone-600 focus:border-stone-800'
              }`}
            />
            <Search size={12} className="absolute left-2.5 top-2.5 text-stone-500 pointer-events-none" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-[10px] text-stone-500 hover:text-white"
              >
                ×
              </button>
            )}
          </div>

          {/* COMBINED HISTORIC DIALOG LIST */}
          <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-none pr-0.5">
            <div className="text-[10px] uppercase font-mono tracking-wider opacity-40 mb-2 px-1">
              History
            </div>
            {filteredHistory.length === 0 ? (
              <div className="text-[10.5px] font-mono opacity-40 p-4 text-center">
                No logs recorded
              </div>
            ) : (
              filteredHistory.map((sess) => {
                const isActive = sess.id === currentSessionId;
                return (
                  <div
                    key={sess.id}
                    onClick={() => loadSession(sess)}
                    className={`group w-full text-left p-2.5 rounded-lg transition-all duration-120 cursor-pointer flex items-center justify-between gap-2 border text-[11.5px] ${
                      isActive
                        ? theme === 'light'
                          ? 'bg-zinc-200/60 border-zinc-300 text-zinc-950 font-medium'
                          : 'bg-white/5 border-white/10 text-white font-medium'
                        : theme === 'light'
                          ? 'bg-transparent border-transparent hover:bg-zinc-200/30 text-zinc-650'
                          : 'bg-transparent border-transparent hover:bg-white/[0.02] text-stone-400'
                    }`}
                  >
                    <div className="overflow-hidden flex-1 truncate pr-1">
                      <span className="block truncate">{sess.title}</span>
                      <span className="text-[8px] opacity-40 block font-mono mt-0.5">{sess.timestamp}</span>
                    </div>

                    <button
                      onClick={(e) => deleteSession(sess.id, e)}
                      title="Delete dialogue log"
                      className="opacity-0 group-hover:opacity-100 p-1 rounded transition duration-150 text-stone-500 hover:text-red-500"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* BOTTOM SECTION: Profile configuration reset and theme switches */}
        <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs opacity-50 px-1">
          <button
            onClick={performLogout}
            title="Reset calibration settings"
            className="hover:underline flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-stone-400 hover:text-white"
          >
            <span>Reset Profile</span>
          </button>
          
          <button
            onClick={toggleTheme}
            title={theme === 'light' ? "Dark Mode" : "Light Mode"}
            className="p-1 rounded hover:bg-white/10 transition"
          >
            {theme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
          </button>
        </div>
      </aside>

      {/* 
        MAIN DIALOGUE WORKSPACE CONTAINER:
        - Free floating centered area.
        - Pristine top bar with a custom theme switcher on the right.
        - Floating top-right pen edit action to kick off new chats cleanly, matching the screenshot!
      */}
      <main className="flex-1 flex flex-col justify-between relative z-10 p-5 md:p-8 overflow-hidden min-h-screen">
        
        {/* TOP STATUS AND NEW CHAT BUTTONS (Pristine, no username header labels) */}
        <header className="flex items-center justify-between pb-3 relative z-20">
          <div className="flex items-center gap-2">
            <span className={`w-1.5 h-1.5 rounded-full ${isThinking ? 'bg-orange-400 animate-ping' : 'bg-[#4b91f9] animate-pulse'}`} />
            <span className={`text-[10px] font-mono tracking-wide uppercase opacity-35 ${theme === 'light' ? 'text-zinc-500' : 'text-stone-400'}`}>
              Ready
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Soft Sun/Moon toggler for lighting conditions */}
            <button
              onClick={toggleTheme}
              title={theme === 'light' ? "Obsidian Dark Theme" : "Linen light Theme"}
              className={`p-1.5 rounded-lg transition border text-xs flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 duration-120 ${
                theme === 'light'
                  ? 'bg-zinc-100 border-zinc-200 text-zinc-700 hover:bg-zinc-200 shadow-sm'
                  : 'bg-white/5 border-white/5 text-stone-300 hover:bg-white/10'
              }`}
            >
              {theme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
            </button>

            {/* Pristine high-fidelity Edit Pen button at top-right viewport matching screenshot profile */}
            <button
              onClick={startNewChat}
              title="New Chat"
              className={`p-2.5 rounded-xl border transition-all duration-150 hover:scale-105 active:scale-95 ${
                theme === 'light' 
                  ? 'bg-white border-zinc-250 hover:bg-zinc-50 text-zinc-800' 
                  : 'bg-[#17181c]/80 border-white/10 hover:border-white/20 text-stone-200'
              }`}
            >
              <Pencil size={15} />
            </button>
          </div>
        </header>

        {/* CENTER CONSOLE AND TEXT CONTAINER */}
        <div className="flex-1 flex flex-col relative max-w-2xl mx-auto w-full justify-between z-10">
          
          <AnimatePresence mode="wait">
            {messages.length === 0 ? (
              
              // 1. LANDING MAIN CONTENT - EXACT CLONE of the user's uploaded screenshot!
              <motion.div 
                key="landing-image-duplicate"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="flex-1 flex flex-col justify-center items-center py-6 text-center select-none"
              >
                {/* 
                  Center greeting styled exactly like the screenshot:
                  - "Hi NAME," with NAME styled in vibrant radiant blue.
                  - "what can we work on?" placed elegantly right below it.
                */}
                <div className="space-y-4 mb-10">
                  <h1 className="text-3xl md:text-[40px] font-normal tracking-tight font-sans leading-tight text-center">
                    <span className={theme === 'light' ? 'text-zinc-600' : 'text-[#ececec]'}>Hi </span>
                    <span className="text-[#3b82f6] font-medium">{userName}</span>
                    <span className={theme === 'light' ? 'text-zinc-600' : 'text-[#ececec]'}>,</span>
                    <br />
                    <span className={`font-sans tracking-tight ${theme === 'light' ? 'text-zinc-900 font-semibold' : 'text-[#fbfbfb] font-medium'}`}>
                      what can we work on?
                    </span>
                  </h1>
                </div>

                {/* Ambient dynamic blue glow effect backing the centered capsule, exactly like the image! */}
                <div className="relative w-full max-w-[560px] cursor-text">
                  
                  {/* Glowing background spotlight element */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[90px] bg-[#3b82f6]/10 rounded-full blur-[45px] pointer-events-none" />

                  {/* Wide Capsule Bar Container */}
                  <div 
                    onClick={() => inputRef.current?.focus()}
                    className={`relative rounded-[28px] border py-3 px-4 flex flex-col gap-2 transition-colors duration-200 ${
                      theme === 'light'
                        ? 'bg-white border-zinc-250 shadow-sm'
                        : 'bg-[#13151a] border-white/5'
                    }`}
                  >
                    {/* Visual draft chips displayed inside the input container */}
                    {attachments.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pb-2 border-b border-white/5">
                        {attachments.map((attach) => (
                          <div
                            key={attach.id}
                            className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[9px] uppercase tracking-wider font-mono ${
                              theme === 'light' 
                                ? 'bg-zinc-100 text-zinc-800 border border-zinc-200' 
                                : 'bg-[#191b20] text-stone-300 border border-white/5'
                            }`}
                          >
                            {attach.type === 'image' ? (
                              <ImageIcon size={10} className="text-blue-400" />
                            ) : (
                              <FileText size={10} className="text-amber-500" />
                            )}
                            <span className="max-w-[120px] truncate">{attach.name}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeAttachment(attach.id);
                              }}
                              className="hover:text-red-500 transition ml-1 cursor-pointer font-bold text-[11px]"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-3 w-full">
                      {/* Plus "+" Symbol icon on far left triggering input picker */}
                      <button 
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          document.getElementById('landing-file-picker')?.click();
                        }}
                        title="Upload photos or files"
                        className="text-stone-400 hover:text-white transition duration-100 p-1 shrink-0 cursor-pointer"
                      >
                        <Plus size={19} />
                      </button>

                      <input 
                        id="landing-file-picker"
                        type="file"
                        multiple
                        className="hidden"
                        onChange={handleFileChange}
                      />

                      {/* Central Text Input Field */}
                      <input 
                        ref={inputRef}
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleSendMessage();
                          }
                        }}
                        placeholder="Ask Dot..."
                        className={`flex-1 bg-transparent text-sm outline-none border-none py-1.5 focus:ring-0 ${
                          theme === 'light' ? 'text-zinc-900 placeholder-zinc-400' : 'text-stone-100 placeholder-stone-500'
                        }`}
                      />

                      {/* Up arrow circular trigger button on far right */}
                      <button
                        disabled={!inputValue.trim() && attachments.length === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSendMessage();
                        }}
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition duration-155 shrink-0 ${
                          inputValue.trim() || attachments.length > 0
                            ? theme === 'light'
                              ? 'bg-black text-white'
                              : 'bg-white text-black'
                            : theme === 'light'
                              ? 'bg-zinc-100 text-zinc-300 cursor-not-allowed'
                              : 'bg-[#1d1f23] text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        <ArrowUp size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Subtext description utilizing basic terms */}
                <p className={`text-[11px] max-w-sm leading-relaxed mt-7 opacity-50 font-sans ${theme === 'light' ? 'text-zinc-500' : 'text-stone-400'}`}>
                  Your conversation flows are securely stored locally inside your browser cache.
                </p>

                {/* Highly-minimalist suggestion pills */}
                <div className="flex flex-wrap justify-center gap-2 mt-8 max-w-md">
                  {[
                    { cmd: "How artificial intelligence is developed", text: "Explain algorithms" },
                    { cmd: "Write a short elegant haiku about water drops", text: "Create art" },
                    { cmd: "Give me three healthy recipes for quick lunches", text: "Show recipes" }
                  ].map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(p.cmd)}
                      className={`px-3 py-1.5 rounded-xl border text-[10px] transition duration-150 cursor-pointer active:scale-95 ${
                        theme === 'light'
                          ? 'bg-white hover:bg-zinc-100 border-zinc-200 text-zinc-800'
                          : 'bg-[#18191cb3] hover:bg-[#202125] border-white/5 text-stone-400'
                      }`}
                    >
                      {p.text}
                    </button>
                  ))}
                </div>

              </motion.div>
            ) : (
              
              // 2. CHAT STREAM MODE (Absolute Zero-Bubble Visual Lines)
              <div className="flex-1 overflow-y-auto py-4 space-y-7 scrollbar-none">
                {messages.map((msg) => {
                  const shouldTypeAnimate = msg.role === 'model' && !typedMessageIds[msg.id];

                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="py-1"
                    >
                      <div className="flex flex-col space-y-1.5">
                        
                        {/* Header metadata layout with solid adaptive speaker marker */}
                        <div className="flex items-center gap-2 h-4 select-none">
                          {msg.role === 'user' ? (
                            <>
                              <div className={`w-1.5 h-1.5 rounded-full ${theme === 'light' ? 'bg-zinc-400' : 'bg-stone-500'}`} />
                              <span className={`text-[9.5px] font-mono tracking-widest font-semibold uppercase ${
                                theme === 'light' ? 'text-zinc-400' : 'text-stone-500'
                              }`}>{userName}</span>
                            </>
                          ) : (
                            <>
                              <div className={`w-1.5 h-1.5 rounded-full ${theme === 'light' ? 'bg-black' : 'bg-white'}`} />
                              <span className={`text-[9.5px] font-mono tracking-widest font-semibold uppercase ${
                                theme === 'light' ? 'text-zinc-900 font-bold' : 'text-stone-200'
                              }`}>DOT</span>
                            </>
                          )}
                        </div>

                        {/* Text output strictly transparent - no ugly colored bubbles! */}
                        <div className="pl-3.5 text-[14.5px] leading-relaxed flex flex-col gap-2 items-start">
                          {msg.role === 'user' ? (
                            <p className={`whitespace-pre-wrap ${theme === 'light' ? 'text-zinc-950 font-sans' : 'text-stone-100 font-sans'}`}>
                              {msg.text}
                            </p>
                          ) : shouldTypeAnimate ? (
                            <TypewriterResponse 
                              text={msg.text} 
                              theme={theme} 
                              onComplete={() => {
                                setTypedMessageIds(prev => ({ ...prev, [msg.id]: true }));
                              }}
                            />
                          ) : (
                            <FormattedMessage text={msg.text} theme={theme} />
                          )}

                          {/* Render user attached file chips visually */}
                          {msg.role === 'user' && msg.attachments && msg.attachments.length > 0 && (
                            <div className="flex flex-wrap gap-2.5 mt-1">
                              {msg.attachments.map((attach, idx) => (
                                <div 
                                  key={attach.id || idx}
                                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10.5px] uppercase font-mono tracking-wider border select-none ${
                                    theme === 'light'
                                      ? 'bg-zinc-100 border-zinc-200 text-zinc-800'
                                      : 'bg-white/5 border-white/5 text-stone-300'
                                  }`}
                                >
                                  {attach.type === 'image' ? (
                                    <ImageIcon size={12} className="text-blue-400" />
                                  ) : (
                                    <FileText size={12} className="text-amber-500" />
                                  )}
                                  <span>{attach.name}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {msg.simulated && (
                            <div className="mt-2 text-[8px] uppercase tracking-wider font-bold text-zinc-500 flex items-center gap-1.5 opacity-55 select-none">
                              <span className="w-1 h-1 bg-zinc-500 rounded-full" />
                              <span>Offline backup stream</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {/* thinking processing animation loop */}
                {isThinking && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-1"
                  >
                    <div className="flex flex-col space-y-1.5">
                      <div className="flex items-center gap-2 select-none">
                        <motion.div 
                          animate={{
                            scale: [1, 1.3, 0.95, 1.2, 1],
                            opacity: [1, 0.45, 1, 0.35, 1]
                          }}
                          transition={{
                            repeat: Infinity,
                            duration: 0.6,
                            ease: "easeInOut"
                          }}
                          className={`w-2 h-2 rounded-full ${theme === 'light' ? 'bg-black' : 'bg-blue-400'}`}
                        />
                        <span className={`text-[9.5px] font-mono tracking-widest font-semibold uppercase ${
                          theme === 'light' ? 'text-zinc-950' : 'text-blue-400'
                        }`}>
                          Dot is typing...
                        </span>
                      </div>
                      <div className="pl-3.5 text-stone-500 font-mono text-[10px] select-none animate-pulse">
                        Analyzing guidelines context...
                      </div>
                    </div>
                  </motion.div>
                )}

                <div ref={chatEndRef} />
              </div>

            )}
          </AnimatePresence>

          {/* 
            CAPSULE BOTTOM INPUT (REMAIN PERSISTENT AFTER ENTERING CHAT MODE)
          */}
          {messages.length > 0 && (
            <section className={`rounded-[28px] p-2 flex flex-col gap-1.5 border transition-all duration-350 ${
              theme === 'light' 
                ? 'bg-zinc-100/80 border-zinc-250 text-zinc-800' 
                : 'bg-[#18191d]/85 border-white/5 text-stone-100 backdrop-blur-3xl'
            }`}>
              {/* Draft chips inside persistent capsule */}
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pb-2 border-b border-white/5 px-2 pt-1">
                  {attachments.map((attach) => (
                    <div 
                      key={attach.id}
                      className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[9px] uppercase tracking-wider font-mono ${
                        theme === 'light' 
                          ? 'bg-zinc-200 text-zinc-900 border border-zinc-300' 
                          : 'bg-[#2a2c33] text-stone-200 border border-white/5'
                      }`}
                    >
                      {attach.type === 'image' ? (
                        <ImageIcon size={10} className="text-blue-400" />
                      ) : (
                        <FileText size={10} className="text-amber-500" />
                      )}
                      <span className="max-w-[120px] truncate">{attach.name}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeAttachment(attach.id);
                        }}
                        className="hover:text-red-500 transition ml-1"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2 w-full">
                {/* Plus button triggering multi-file attachments */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    document.getElementById('active-file-picker')?.click();
                  }}
                  title="Upload photos or files"
                  className={`p-2 transition rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                    theme === 'light'
                      ? 'bg-zinc-200/50 hover:bg-zinc-250 text-zinc-700'
                      : 'bg-white/5 hover:bg-white/10 text-stone-400'
                  }`}
                >
                  <Plus size={15} />
                </button>

                <input 
                  id="active-file-picker"
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileChange}
                />

                <textarea
                  ref={inputRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  rows={1}
                  placeholder="Ask Dot..."
                  className={`flex-1 bg-transparent outline-none text-xs leading-normal py-1 px-1 border-0 resize-none max-h-24 scrollbar-none ${
                    theme === 'light' ? 'text-black placeholder-zinc-400' : 'text-stone-100 placeholder-stone-500'
                  }`}
                />

                <button
                  disabled={!inputValue.trim() && attachments.length === 0}
                  onClick={() => handleSendMessage()}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition duration-150 shrink-0 ${
                    inputValue.trim() || attachments.length > 0
                      ? theme === 'light'
                        ? 'bg-black text-white'
                        : 'bg-white text-black' 
                      : 'opacity-20 cursor-not-allowed'
                  }`}
                >
                  <ArrowUp size={15} />
                </button>
              </div>
            </section>
          )}

        </div>
      </main>

    </div>
  );
}
