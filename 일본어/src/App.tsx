import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Sparkles, BookOpen, Flame, MessageCircle, RefreshCw, User } from 'lucide-react';
import Markdown from 'react-markdown';
import { chatWithHana } from './services/geminiService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: '안녕! 나는 너의 일본어 공부 친구 하나야. 😊 오늘 하루는 어땠어? 우리 같이 일본어 공부 시작해볼까?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streak, setStreak] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load streak from localStorage
  useEffect(() => {
    const savedStreak = localStorage.getItem('japanese_streak');
    const lastPractice = localStorage.getItem('last_practice_date');
    
    if (savedStreak && lastPractice) {
      const lastDate = new Date(lastPractice);
      const today = new Date();
      const diffTime = Math.abs(today.getTime() - lastDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        setStreak(parseInt(savedStreak));
      } else if (diffDays > 1) {
        setStreak(0);
      } else {
        setStreak(parseInt(savedStreak));
      }
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleReset = () => {
    if (window.confirm('대화 내용을 모두 지울까?')) {
      setMessages([
        {
          role: 'model',
          text: '안녕! 다시 시작해볼까? 😊 오늘 하루는 어땠어? 우리 같이 일본어 공부 시작해볼까?',
          timestamp: new Date(),
        },
      ]);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    const newUserMessage: Message = { role: 'user', text: userMessage, timestamp: new Date() };
    setMessages((prev) => [...prev, newUserMessage]);
    setIsLoading(true);

    // Update streak logic
    const today = new Date().toDateString();
    const lastDate = localStorage.getItem('last_practice_date');
    if (lastDate !== today) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      localStorage.setItem('japanese_streak', newStreak.toString());
      localStorage.setItem('last_practice_date', today);
    }

    const history = messages.map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    const response = await chatWithHana(userMessage, history);
    
    setMessages((prev) => [
      ...prev,
      { role: 'model', text: response || '미안해, 다시 말해줄래?', timestamp: new Date() },
    ]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto bg-[#fdfcf8] shadow-2xl overflow-hidden border-x border-[#e5e1d8]">
      {/* Header */}
      <header className="p-6 bg-white border-b border-[#e5e1d8] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[#5A5A40] rounded-full flex items-center justify-center text-white shadow-lg">
            <Sparkles size={24} />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#1a1a1a]">Hana (하나)</h1>
            <p className="text-xs text-[#5A5A40] font-medium uppercase tracking-wider">Your Japanese Friend</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 bg-[#fff8e1] px-3 py-1.5 rounded-full border border-[#ffe082]">
            <Flame size={18} className="text-[#f57c00]" />
            <span className="text-sm font-bold text-[#f57c00]">{streak}일째</span>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn(
                "flex w-full",
                msg.role === 'user' ? "justify-end" : "justify-start"
              )}
            >
              <div className={cn(
                "flex gap-3 max-w-[85%]",
                msg.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}>
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1",
                  msg.role === 'user' ? "bg-[#e5e1d8]" : "bg-[#5A5A40]"
                )}>
                  {msg.role === 'user' ? <User size={16} className="text-[#5A5A40]" /> : <MessageCircle size={16} className="text-white" />}
                </div>
                <div className={cn(
                  "p-4 rounded-2xl shadow-sm",
                  msg.role === 'user' 
                    ? "bg-[#5A5A40] text-white rounded-tr-none" 
                    : "bg-white border border-[#e5e1d8] text-[#2d2d2d] rounded-tl-none"
                )}>
                  <div className="markdown-body prose prose-sm max-w-none">
                    <Markdown>{msg.text}</Markdown>
                  </div>
                  <div className={cn(
                    "text-[10px] mt-2 opacity-50",
                    msg.role === 'user' ? "text-right" : "text-left"
                  )}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="flex gap-3 items-center bg-white border border-[#e5e1d8] p-4 rounded-2xl rounded-tl-none shadow-sm">
              <RefreshCw className="animate-spin text-[#5A5A40]" size={16} />
              <span className="text-sm text-[#5A5A40]">하나가 생각 중...</span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <footer className="p-6 bg-white border-t border-[#e5e1d8]">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="하나에게 일본어로 인사해봐!"
            className="w-full pl-6 pr-14 py-4 bg-[#fdfcf8] border border-[#e5e1d8] rounded-full focus:outline-none focus:ring-2 focus:ring-[#5A5A40] focus:border-transparent transition-all placeholder:text-[#a0a0a0]"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className={cn(
              "absolute right-2 p-3 rounded-full transition-all",
              input.trim() && !isLoading 
                ? "bg-[#5A5A40] text-white hover:bg-[#4a4a35] shadow-md" 
                : "bg-[#e5e1d8] text-[#a0a0a0] cursor-not-allowed"
            )}
          >
            <Send size={20} />
          </button>
        </div>
        <div className="mt-4 flex justify-center gap-6">
          <button className="flex items-center gap-2 text-xs font-medium text-[#5A5A40] hover:opacity-80 transition-opacity">
            <BookOpen size={14} />
            오늘의 표현
          </button>
          <button 
            onClick={handleReset}
            className="flex items-center gap-2 text-xs font-medium text-[#5A5A40] hover:opacity-80 transition-opacity"
          >
            <RefreshCw size={14} />
            대화 초기화
          </button>
        </div>
      </footer>
    </div>
  );
}
