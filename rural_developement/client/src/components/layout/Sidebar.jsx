import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  HeartPulse, 
  Sprout, 
  GraduationCap, 
  Briefcase, 
  History,
  Plus,
  MessageSquare
} from 'lucide-react';
import { cn } from '../../lib/utils';

const navItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { name: 'Health Assistant', icon: HeartPulse, path: '/chat/health' },
  { name: 'Agriculture Assistant', icon: Sprout, path: '/chat/agri' },
  { name: 'Education Assistant', icon: GraduationCap, path: '/chat/edu' },
  { name: 'Job Assistant', icon: Briefcase, path: '/chat/job' },
  { name: 'Chat History', icon: History, path: '/history' },
];

export default function Sidebar({ isOpen, setIsOpen }) {
  const location = useLocation();
  const [recentChats, setRecentChats] = React.useState([]);

  // Detect if we are in a chat and which assistant
  const chatMatch = location.pathname.match(/\/chat\/(\w+)/);
  const currentAssistant = chatMatch ? chatMatch[1] : null;

  React.useEffect(() => {
    const fetchRecent = async () => {
      try {
        const userId = localStorage.getItem('rural_dev_guest_id');
        if (!userId) return;
        const response = await fetch(`http://localhost:8000/api/v1/chat/sessions/${userId}`);
        const data = await response.json();
        setRecentChats(data.slice(0, 5));
      } catch (error) {
        console.error('Sidebar fetch error:', error);
      }
    };
    fetchRecent();
  }, [location.pathname]); // Refresh when navigating

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={cn(
        "fixed top-0 left-0 bottom-0 w-72 bg-sidebar-bg text-white z-50 transition-transform duration-300 ease-in-out lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full p-4">
          {/* Logo/Brand Area */}
          <div className="flex items-center gap-3 px-2 py-4 mb-6">
            <div className="w-10 h-10 bg-sector-agri rounded-xl flex items-center justify-center">
              <Sprout className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">Rural AI Assistant</h1>
              <p className="text-xs text-slate-400">Empowering Communities</p>
            </div>
          </div>

          {/* New Chat Button */}
          <NavLink 
            to={currentAssistant ? `/chat/${currentAssistant}` : "/dashboard"} 
            className="flex items-center justify-center gap-2 w-full py-3 bg-sidebar-active hover:bg-blue-600 transition-colors rounded-xl font-medium mb-8"
          >
            <Plus className="w-5 h-5" />
            <span>New Chat</span>
          </NavLink>

          {/* Navigation Links */}
          <nav className="flex-1 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) => cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all group",
                  isActive 
                    ? "bg-sidebar-hover text-white shadow-lg" 
                    : "text-slate-400 hover:text-white hover:bg-sidebar-hover/50"
                )}
              >
                <item.icon className={cn(
                  "w-5 h-5 transition-colors",
                  "group-hover:text-white"
                )} />
                <span className="font-medium text-sm">{item.name}</span>
              </NavLink>
            ))}
          </nav>

          {/* Recent Conversations */}
          {recentChats.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 mb-4">
                Recent Conversations
              </h3>
              <div className="space-y-2">
                {recentChats.map((chat) => (
                  <NavLink
                    key={chat._id}
                    to={`/chat/${chat.assistant_id}?session=${chat._id}`}
                    className="flex flex-col w-full px-4 py-3 rounded-xl hover:bg-sidebar-hover/30 transition-all text-left group"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                      <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors truncate capitalize">
                        {chat.assistant_id} Assistant
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 ml-5">
                      {new Date(chat.updated_at).toLocaleDateString()}
                    </span>
                  </NavLink>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
