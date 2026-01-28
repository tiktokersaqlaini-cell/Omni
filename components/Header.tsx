
import React from 'react';
import { Video, Plus, User, Bell } from 'lucide-react';

interface HeaderProps {
  onNewProject: () => void;
}

const Header: React.FC<HeaderProps> = ({ onNewProject }) => {
  return (
    <header className="h-16 border-b border-white/5 bg-[#0a0a0a] px-6 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
          <Video className="text-white" size={24} />
        </div>
        <span className="text-xl font-bold tracking-tight">Lumina<span className="text-indigo-500">Studio</span></span>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 hover:bg-white/5 rounded-full text-gray-400 transition-colors">
          <Bell size={20} />
        </button>
        <button className="flex items-center gap-2 pl-4 border-l border-white/10">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500"></div>
          <span className="text-sm font-medium">Alpha User</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
