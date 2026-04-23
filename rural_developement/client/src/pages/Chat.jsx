import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, 
  Sprout, 
  GraduationCap, 
  Briefcase,
  Paperclip,
  Mic,
  Send,
  Sparkles,
  FileText,
  Image as ImageIcon,
  BarChart3,
  HelpCircle,
  X,
  Plus,
  UserCheck
} from 'lucide-react';
import { cn } from '../lib/utils';

const assistantMetadata = {
  health: { name: 'Health Assistant', icon: Heart, color: 'text-sector-health', bg: 'bg-rose-50', border: 'border-rose-100', greeting: "How can I assist you today? I am your Health Assistant." },
  agri: { name: 'Agriculture Assistant', icon: Sprout, color: 'text-sector-agri', bg: 'bg-emerald-50', border: 'border-emerald-100', greeting: "How can I assist you today? I am your Agriculture Assistant." },
  edu: { name: 'Education Assistant', icon: GraduationCap, color: 'text-sector-edu', bg: 'bg-blue-50', border: 'border-blue-100', greeting: "How can I assist you today? I am your Education Assistant." },
  job: { name: 'Job Assistant', icon: Briefcase, color: 'text-sector-jobs', bg: 'bg-violet-50', border: 'border-violet-100', greeting: "How can I assist you today? I am your Job Assistant." },
};

export default function Chat() {
  const { assistantId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const sessionIdFromUrl = searchParams.get('session');
  
  const metadata = assistantMetadata[assistantId] || assistantMetadata.agri;
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showFeatureMenu, setShowFeatureMenu] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState(sessionIdFromUrl);
  const [isListening, setIsListening] = useState(false);

  const getGuestId = () => {
    let id = localStorage.getItem('rural_dev_guest_id');
    if (!id) {
      id = 'guest_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('rural_dev_guest_id', id);
    }
    return id;
  };

  useEffect(() => {
    const fetchHistory = async () => {
      if (!sessionIdFromUrl) {
        setMessages([
          { id: 'initial', type: 'ai', content: metadata.greeting, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
        ]);
        setCurrentSessionId(null);
        return;
      }

      try {
        setIsLoading(true);
        const response = await fetch(`http://localhost:8000/api/v1/chat/history/${sessionIdFromUrl}`);
        if (!response.ok) throw new Error('History not found');
        const data = await response.json();
        setMessages(data.history);
        setCurrentSessionId(sessionIdFromUrl);
      } catch (error) {
        console.error('Failed to fetch history:', error);
        setMessages([
          { id: 'initial', type: 'ai', content: metadata.greeting, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [assistantId, sessionIdFromUrl, metadata.greeting]);

  const handleSend = async (overrideValue) => {
    const textToSend = overrideValue || inputValue;
    if (!textToSend.trim() || isLoading) return;
    
    const userMsg = {
      id: Date.now(),
      type: 'user',
      content: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);
    
    try {
      const response = await fetch('http://localhost:8000/api/v1/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: getGuestId(),
          assistant_id: assistantId,
          message: textToSend,
          session_id: currentSessionId
        })
      });

      if (!response.ok) throw new Error('Failed to connect to AI server');
      const data = await response.json();
      
      if (!currentSessionId && data.session_id) {
        setCurrentSessionId(data.session_id);
        setSearchParams({ session: data.session_id }, { replace: true });
      }

      const aiResponse = {
        id: Date.now() + 1,
        type: 'ai',
        content: data.response,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Chat Error:', error);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'ai',
        content: "Namaste. I am currently unable to connect. Please try again later.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      setIsLoading(true);
      setShowFeatureMenu(false);
      const response = await fetch('http://localhost:8000/api/v1/admin/upload', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'ai',
        content: `I have successfully indexed "${file.name}". You can now ask me questions about its content!`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (error) {
      console.error('Upload Error:', error);
      alert('Failed to upload document');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('user_id', getGuestId());
    formData.append('assistant_id', assistantId);
    if (currentSessionId) formData.append('session_id', currentSessionId);
    
    try {
      setIsLoading(true);
      setShowFeatureMenu(false);
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'user',
        content: `Uploaded image: ${file.name}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

      const response = await fetch('http://localhost:8000/api/v1/chat/analyze-image', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Image analysis failed');
      const data = await response.json();

      if (!currentSessionId && data.session_id) {
        setCurrentSessionId(data.session_id);
        setSearchParams({ session: data.session_id }, { replace: true });
      }

      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'ai',
        content: data.response,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (error) {
      console.error('Image Error:', error);
      alert('Failed to analyze image');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    if (!currentSessionId) {
      alert("Please start a conversation first to generate a report.");
      return;
    }

    try {
      setIsLoading(true);
      setShowFeatureMenu(false);
      
      const response = await fetch(`http://localhost:8000/api/v1/chat/generate-report/${currentSessionId}`);
      if (!response.ok) throw new Error('Failed to generate report');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Rural_AI_Report_${assistantId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'ai',
        content: "I have generated a professional summary report of our conversation. Your download should start automatically.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (error) {
      console.error('Report Error:', error);
      alert('Failed to generate report');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateResume = async () => {
    if (!currentSessionId) {
      alert("Please provide your details in the chat first!");
      return;
    }

    try {
      setIsLoading(true);
      setShowFeatureMenu(false);
      
      const response = await fetch(`http://localhost:8000/api/v1/chat/generate-resume/${currentSessionId}`);
      if (!response.ok) throw new Error('Failed to generate resume');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `My_BioData.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'ai',
        content: "I have prepared your Bio-data based on our conversation. You can download it now!",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (error) {
      console.error('Resume Error:', error);
      alert('Failed to generate bio-data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestHuman = async () => {
    if (!currentSessionId) {
      alert("Please start a conversation first!");
      return;
    }

    try {
      setIsLoading(true);
      setShowFeatureMenu(false);
      
      const response = await fetch(`http://localhost:8000/api/v1/chat/request-human/${currentSessionId}`, {
        method: 'POST'
      });
      
      if (!response.ok) throw new Error('Failed to request expert');
      
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'ai',
        content: "I have notified our human experts. A specialist will review our conversation and get back to you shortly. Please stay connected.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (error) {
      console.error('Expert Error:', error);
      alert('Failed to connect to expert');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support voice input. Please try Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputValue(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  return (
    <div className="flex h-[calc(100vh-80px)] relative">
      <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
        {isLoading && messages.length === 0 && (
          <div className="absolute inset-0 z-10 bg-white flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-500 font-medium animate-pulse">Retrieving conversation...</p>
          </div>
        )}
        
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto p-6 space-y-8">
            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                const isInitial = msg.id === 'initial' && messages.length === 1;
                
                if (isInitial) {
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center justify-center py-20 text-center space-y-6"
                    >
                      <div className={cn("w-20 h-20 rounded-3xl flex items-center justify-center shadow-xl mb-4", metadata.bg, metadata.color)}>
                        <metadata.icon className="w-10 h-10" />
                      </div>
                      <div className="max-w-md">
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">Namaste!</h2>
                        <p className="text-lg text-slate-600 leading-relaxed font-medium">
                          {msg.content}
                        </p>
                      </div>
                    </motion.div>
                  );
                }

                const optionsMatch = msg.content.match(/\[(.*?)\]/);
                const options = optionsMatch ? optionsMatch[1].split('|').map(o => o.trim()) : [];
                const cleanContent = msg.content.replace(/\[.*?\]/, '').trim();

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn("flex flex-col gap-2", msg.type === 'user' ? "items-end" : "items-start")}
                  >
                    <div className={cn("flex gap-4", msg.type === 'user' ? "flex-row-reverse" : "flex-row")}>
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm",
                        msg.type === 'ai' ? cn(metadata.bg, metadata.color) : "bg-slate-800 text-white"
                      )}>
                        {msg.type === 'ai' ? <metadata.icon className="w-6 h-6" /> : <Plus className="w-6 h-6 rotate-45" />}
                      </div>
                      
                      <div className={cn("max-w-[80%] space-y-1", msg.type === 'user' ? "items-end" : "items-start")}>
                        <div className={cn(
                          "px-6 py-4 rounded-2xl text-sm leading-relaxed",
                          msg.type === 'ai' 
                            ? "bg-slate-50 text-slate-800 border border-slate-100 rounded-tl-none whitespace-pre-wrap" 
                            : "bg-blue-600 text-white shadow-md rounded-tr-none"
                        )}>
                          {cleanContent}
                        </div>
                        <p className="text-[10px] text-slate-400 font-medium px-2">{msg.time}</p>
                      </div>
                    </div>
                    
                    {msg.type === 'ai' && options.length > 0 && (
                      <div className="flex flex-wrap gap-2 ml-14 mt-1">
                        {options.map((option, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setInputValue(option);
                              // We wait a tiny bit to let state update or just call handleSend directly with the option
                              setTimeout(() => handleSend(option), 0);
                            }}
                            className="px-4 py-2 bg-white border border-slate-200 rounded-full text-sm font-medium text-slate-600 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all shadow-sm"
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                );
              })}
              {isLoading && messages.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-4 flex-row">
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm", metadata.bg, metadata.color)}>
                    <span className="w-2 h-2 bg-current rounded-full animate-bounce" />
                    <span className="w-2 h-2 bg-current rounded-full animate-bounce delay-75" />
                    <span className="w-2 h-2 bg-current rounded-full animate-bounce delay-150" />
                  </div>
                  <div className="max-w-[80%] items-start">
                    <div className="px-6 py-4 rounded-2xl text-sm leading-relaxed bg-slate-50 text-slate-400 border border-slate-100 rounded-tl-none italic">
                      Processing...
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <AnimatePresence>
          {showFeatureMenu && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="absolute bottom-28 left-1/2 -translate-x-1/2 z-50 w-72 bg-white rounded-3xl border border-slate-200 shadow-2xl p-4 space-y-2"
            >
              <div className="flex items-center justify-between px-2 mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">AI Features</span>
                <button onClick={() => setShowFeatureMenu(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <MenuFeatureItem icon={FileText} title="Upload Document" color="blue" accept=".pdf,.txt" onSelect={handleFileUpload} />
              <MenuFeatureItem icon={ImageIcon} title="Upload Image" color="purple" accept="image/*" onSelect={handleImageUpload} />
              <MenuFeatureItem icon={BarChart3} title="Generate Report" color="emerald" onSelect={handleGenerateReport} />
              {assistantId === 'job' && (
                <MenuFeatureItem icon={Plus} title="Build Bio-Data" color="orange" onSelect={handleGenerateResume} />
              )}
              <div className="pt-2 border-t border-slate-100 mt-2">
                <MenuFeatureItem icon={UserCheck} title="Connect to Expert" color="blue" onSelect={handleRequestHuman} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="p-6 border-t border-slate-100 bg-white">
          <div className="max-w-5xl mx-auto flex items-center gap-4">
            <button 
              onClick={() => setShowFeatureMenu(!showFeatureMenu)}
              className={cn("p-3 rounded-full transition-all", showFeatureMenu ? "bg-slate-800 text-white" : "text-slate-400 hover:text-slate-600 hover:bg-slate-100")}
            >
              <Paperclip className="w-6 h-6" />
            </button>
            <div className="flex-1 relative">
              <input 
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={`Ask about crops, diseases...`}
                className="w-full pl-6 pr-24 py-5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-800 transition-all shadow-inner"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <button 
                  onClick={handleVoiceInput}
                  className={cn(
                    "p-2 rounded-xl transition-all shadow-sm",
                    isListening ? "bg-red-100 text-red-600 animate-pulse" : "text-slate-400 hover:text-slate-600 hover:bg-white"
                  )}
                >
                  <Mic className="w-5 h-5" />
                </button>
                <button onClick={handleSend} className="p-3 bg-gradient-to-br from-emerald-400 to-blue-500 text-white rounded-xl hover:shadow-lg active:scale-95 transition-all">
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuFeatureItem({ icon: Icon, title, color, accept, onSelect }) {
  const fileInputRef = React.useRef(null);
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-amber-50 text-amber-600',
  };
  const handleClick = () => accept ? fileInputRef.current?.click() : onSelect?.();
  return (
    <button onClick={handleClick} className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-all group border border-transparent hover:border-slate-100">
      {accept && <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => onSelect?.(e.target.files[0])} accept={accept} />}
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", colorMap[color])}>
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900">{title}</span>
    </button>
  );
}
