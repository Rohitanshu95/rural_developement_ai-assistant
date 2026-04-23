import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  MessageSquare, 
  Calendar, 
  ArrowRight,
  Heart,
  Sprout,
  GraduationCap,
  Briefcase,
  Search,
  Clock
} from 'lucide-react';
import { cn } from '../lib/utils';

const assistantIcons = {
  health: { icon: Heart, color: 'text-rose-500', bg: 'bg-rose-50' },
  agri: { icon: Sprout, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  edu: { icon: GraduationCap, color: 'text-blue-500', bg: 'bg-blue-50' },
  job: { icon: Briefcase, color: 'text-violet-500', bg: 'bg-violet-50' },
};

export default function History() {
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const getGuestId = () => localStorage.getItem('rural_dev_guest_id');

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const userId = getGuestId();
        if (!userId) {
          setIsLoading(false);
          return;
        }
        const response = await fetch(`http://localhost:8000/api/v1/chat/sessions/${userId}`);
        const data = await response.json();
        setSessions(data);
      } catch (error) {
        console.error('Failed to fetch sessions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSessions();
  }, []);

  const filteredSessions = sessions.filter(session => {
    const lastMsg = session.messages[session.messages.length - 1]?.content || '';
    return (
      session.assistant_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lastMsg.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 font-medium">Loading your conversations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 lg:p-12 space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Chat History</h1>
          <p className="text-slate-500 mt-1">Review your past conversations with our AI assistants.</p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
          />
        </div>
      </header>

      {filteredSessions.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto text-slate-300">
            <MessageSquare className="w-8 h-8" />
          </div>
          <div className="max-w-xs mx-auto">
            <h3 className="text-lg font-bold text-slate-900">No conversations found</h3>
            <p className="text-slate-500 mt-1">Start a new chat with one of our assistants to see it here.</p>
          </div>
          <button 
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md"
          >
            Go to Dashboard
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredSessions.map((session) => {
            const meta = assistantIcons[session.assistant_id] || { icon: MessageSquare, color: 'text-slate-500', bg: 'bg-slate-50' };
            const lastMsg = session.messages[session.messages.length - 1];
            const date = new Date(session.updated_at).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            });

            return (
              <motion.button
                key={session._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => navigate(`/chat/${session.assistant_id}?session=${session._id}`)}
                className="w-full bg-white p-6 rounded-3xl border border-slate-200 hover:border-blue-400 hover:shadow-xl transition-all text-left group relative overflow-hidden"
              >
                <div className="flex items-start gap-6">
                  <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-inner transition-transform group-hover:scale-110", meta.bg)}>
                    <meta.icon className={cn("w-7 h-7", meta.color)} />
                  </div>

                  <div className="flex-1 min-w-0 pr-12">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-slate-900 capitalize">
                        {session.assistant_id} Assistant
                      </h3>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
                        <Clock className="w-3 h-3" />
                        {date}
                      </div>
                    </div>
                    
                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {lastMsg?.content || "No messages yet"}
                    </p>

                    <div className="mt-4 flex items-center gap-6 text-xs font-medium text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5" />
                        {session.messages.length} messages
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        Last active: {lastMsg?.time || "Recently"}
                      </span>
                    </div>
                  </div>

                  <div className="absolute right-6 top-1/2 -translate-y-1/2 w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}
