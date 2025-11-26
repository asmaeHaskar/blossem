import React, { useState } from 'react';
import { Habit } from '../types';
import { Plus, Check, Trophy, Sparkles } from 'lucide-react';
import { getStructuredSuggestions } from '../services/geminiService';

interface HabitViewProps {
  habits: Habit[];
  setHabits: React.Dispatch<React.SetStateAction<Habit[]>>;
}

export const HabitView: React.FC<HabitViewProps> = ({ habits, setHabits }) => {
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const addHabit = (title: string, icon = '🌱') => {
    if (!title.trim()) return;
    const newHabit: Habit = {
      id: Date.now().toString() + Math.random(),
      title: title,
      streak: 0,
      completedDates: [],
      icon: icon
    };
    setHabits(prev => [...prev, newHabit]);
    setNewHabitTitle('');
  };

  const toggleHabitForToday = (habitId: string) => {
    const today = new Date().toISOString().split('T')[0];
    setHabits(prev => prev.map(h => {
      if (h.id !== habitId) return h;

      const isCompletedToday = h.completedDates.includes(today);
      let newCompletedDates;
      let newStreak = h.streak;

      if (isCompletedToday) {
        newCompletedDates = h.completedDates.filter(d => d !== today);
        newStreak = Math.max(0, newStreak - 1);
      } else {
        newCompletedDates = [...h.completedDates, today];
        newStreak = newStreak + 1;
      }
      
      return { ...h, completedDates: newCompletedDates, streak: newStreak };
    }));
  };

  const getAISuggestions = async () => {
    setLoadingSuggestions(true);
    const suggestions = await getStructuredSuggestions('healthy girly self-care and productivity habits', 'habits');
    suggestions.forEach(s => addHabit(s, '✨'));
    setLoadingSuggestions(false);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 rounded-3xl text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-300 via-purple-300 to-pink-300"></div>
        <h2 className="text-xl font-bold text-gray-800 mb-1">Your Growth 🌱</h2>
        <p className="text-sm text-gray-500 mb-4">Small steps every day</p>
        
        <div className="flex gap-2">
           <input 
            type="text" 
            value={newHabitTitle}
            onChange={(e) => setNewHabitTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addHabit(newHabitTitle)}
            placeholder="Drink water, Read..." 
            className="flex-1 bg-white border border-rose-100 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-rose-300"
          />
          <button 
            onClick={() => addHabit(newHabitTitle)}
            className="bg-rose-500 text-white p-2.5 rounded-xl shadow-md hover:bg-rose-600"
          >
            <Plus size={20} />
          </button>
        </div>
        
        <button 
          onClick={getAISuggestions}
          disabled={loadingSuggestions}
          className="mt-4 text-xs font-semibold text-rose-500 bg-rose-50 px-3 py-1.5 rounded-full flex items-center justify-center gap-1 mx-auto hover:bg-rose-100 transition-colors"
        >
          {loadingSuggestions ? 'Thinking...' : <><Sparkles size={12}/> AI Suggest Habits</>}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {habits.map(habit => {
           const today = new Date().toISOString().split('T')[0];
           const isDone = habit.completedDates.includes(today);
           
           return (
            <div key={habit.id} className="bg-white p-4 rounded-2xl shadow-sm flex items-center justify-between border border-transparent hover:border-rose-100 transition-all">
               <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-xl">
                   {habit.icon}
                 </div>
                 <div>
                   <h4 className="font-bold text-gray-700">{habit.title}</h4>
                   <div className="flex items-center gap-1 text-xs text-orange-400 font-medium">
                     <Trophy size={12} />
                     <span>{habit.streak} day streak</span>
                   </div>
                 </div>
               </div>

               <button 
                 onClick={() => toggleHabitForToday(habit.id)}
                 className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${
                   isDone 
                   ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white scale-110 shadow-lg shadow-emerald-200' 
                   : 'bg-gray-100 text-gray-300 hover:bg-gray-200'
                 }`}
               >
                 <Check size={20} className={isDone ? 'stroke-[3]' : ''} />
               </button>
            </div>
           );
        })}
        {habits.length === 0 && (
          <div className="text-center text-gray-400 py-10">
            <p>No habits yet.</p>
            <p className="text-sm">Start small, dream big! ☁️</p>
          </div>
        )}
      </div>
    </div>
  );
};
