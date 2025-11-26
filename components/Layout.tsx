import React, { ReactNode } from 'react';
import { View } from '../types';
import { Calendar, CheckSquare, Heart, Sparkles } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  activeView: View;
  onNavigate: (view: View) => void;
  onOpenAI: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeView, onNavigate, onOpenAI }) => {
  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto relative shadow-2xl bg-white/50 overflow-hidden">
      {/* Header */}
      <header className="pt-8 pb-4 px-6 bg-white/80 backdrop-blur-md sticky top-0 z-10 border-b border-rose-100">
        <div className="flex justify-between items-center">
          <div>
             <h1 className="font-script text-4xl text-rose-500 drop-shadow-sm">Blossom</h1>
             <p className="text-rose-400 text-sm font-medium tracking-wide">Your daily aesthetic planner</p>
          </div>
          <button 
            onClick={onOpenAI}
            className="bg-gradient-to-r from-rose-400 to-pink-500 text-white p-3 rounded-full shadow-lg shadow-rose-300 hover:scale-110 transition-transform animate-pulse"
          >
            <Sparkles size={20} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 pb-24">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="absolute bottom-6 left-6 right-6 bg-white rounded-2xl shadow-xl shadow-rose-200/50 p-2 flex justify-around items-center border border-rose-50">
        <NavButton 
          active={activeView === View.Tasks} 
          onClick={() => onNavigate(View.Tasks)} 
          icon={<CheckSquare size={24} />} 
          label="To-Do" 
        />
        <NavButton 
          active={activeView === View.Calendar} 
          onClick={() => onNavigate(View.Calendar)} 
          icon={<Calendar size={24} />} 
          label="Plan" 
        />
        <NavButton 
          active={activeView === View.Habits} 
          onClick={() => onNavigate(View.Habits)} 
          icon={<Heart size={24} />} 
          label="Habits" 
        />
      </nav>
    </div>
  );
};

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-20 h-16 rounded-xl transition-all duration-300 ${
      active 
        ? 'bg-rose-100 text-rose-600 shadow-inner' 
        : 'text-gray-400 hover:text-rose-400'
    }`}
  >
    <div className={`transition-transform duration-300 ${active ? '-translate-y-1' : ''}`}>
      {icon}
    </div>
    <span className={`text-xs font-semibold mt-1 ${active ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
      {label}
    </span>
  </button>
);
