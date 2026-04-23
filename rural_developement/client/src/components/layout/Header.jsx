import React from 'react';
import { 
  Search, 
  Globe, 
  Settings, 
  User, 
  Menu,
  ChevronDown
} from 'lucide-react';

export default function Header({ setIsSidebarOpen }) {
  return (
    <header className="sticky top-0 z-30 w-full h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 lg:px-8">
      <div className="flex items-center justify-between h-full max-w-[1600px] mx-auto">
        {/* Left: Mobile Menu Toggle & Search */}
        <div className="flex items-center gap-4 flex-1">
          <button 
            onClick={() => setIsSidebarOpen(prev => !prev)}
            className="p-2 hover:bg-slate-100 rounded-lg lg:hidden"
          >
            <Menu className="w-6 h-6 text-slate-600" />
          </button>
          
          <div className="relative hidden md:flex items-center w-full max-w-md">
            <Search className="absolute left-3 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search features, assistants..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 lg:gap-4">
          <button className="flex items-center gap-2 px-3 py-2 hover:bg-slate-100 rounded-xl transition-colors">
            <Globe className="w-5 h-5 text-slate-600" />
            <span className="text-sm font-medium text-slate-700 hidden sm:inline">English</span>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>
          
          <button className="p-2.5 hover:bg-slate-100 rounded-xl transition-colors">
            <Settings className="w-5 h-5 text-slate-600" />
          </button>
          
          <div className="h-8 w-[1px] bg-slate-200 mx-2 hidden sm:block" />
          
          <button className="flex items-center gap-2 p-1 pl-3 bg-white border border-slate-200 rounded-full hover:shadow-md transition-all">
            <span className="text-sm font-semibold text-slate-700 hidden lg:inline px-1">Rahul Sharma</span>
            <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center text-white">
              <User className="w-5 h-5" />
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}
