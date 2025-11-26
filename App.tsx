import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { TaskView } from './components/TaskView';
import { CalendarView } from './components/CalendarView';
import { HabitView } from './components/HabitView';
import { View, Task, Habit, Priority } from './types';
import { getGeminiSuggestion } from './services/geminiService';
import { X, Sparkles, Send } from 'lucide-react';

const App = () => {
  const [activeView, setActiveView] = useState<View>(View.Tasks);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('blossom-tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('blossom-habits');
    return saved ? JSON.parse(saved) : [];
  });

  // AI Chat state
  const [aiInput, setAiInput] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem('blossom-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('blossom-habits', JSON.stringify(habits));
  }, [habits]);

  const handleAIChat = async () => {
    if (!aiInput.trim()) return;
    setIsAiLoading(true);
    const userPrompt = aiInput;
    setAiInput(''); // Clear input early
    
    // Add context to the prompt
    const context = `
      User currently has ${tasks.length} tasks and ${habits.length} habits.
      Current View: ${activeView}.
      User asks: ${userPrompt}
    `;

    const response = await getGeminiSuggestion(context);
    setAiResponse(response);
    setIsAiLoading(false);
  };

  const renderContent = () => {
    switch (activeView) {
      case View.Tasks:
        return <TaskView tasks={tasks} setTasks={setTasks} />;
      case View.Calendar:
        return <CalendarView tasks={tasks} setTasks={setTasks} />;
      case View.Habits:
        return <HabitView habits={habits} setHabits={setHabits} />;
      default:
        return <TaskView tasks={tasks} setTasks={setTasks} />;
    }
  };

  return (
    <>
      <Layout 
        activeView={activeView} 
        onNavigate={setActiveView}
        onOpenAI={() => setIsAIModalOpen(true)}
      >
        {renderContent()}
      </Layout>

      {/* AI Assistant Modal */}
      {isAIModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/20 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-slide-up sm:animate-fade-in flex flex-col max-h-[80vh]">
            <div className="bg-gradient-to-r from-rose-400 to-pink-500 p-4 flex justify-between items-center text-white">
              <div className="flex items-center gap-2">
                <Sparkles size={20} className="animate-spin-slow" />
                <h3 className="font-bold text-lg">Blossom AI</h3>
              </div>
              <button onClick={() => setIsAIModalOpen(false)} className="hover:bg-white/20 p-1 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 bg-rose-50/30">
              {aiResponse ? (
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-rose-100 text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {aiResponse}
                </div>
              ) : (
                <div className="text-center text-gray-400 mt-10 mb-10">
                   <p className="mb-2">✨</p>
                   <p>Ask me to plan your day, suggest habits, or just for some motivation!</p>
                </div>
              )}
               {isAiLoading && (
                <div className="flex justify-center my-4">
                  <div className="flex gap-2">
                    <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce delay-200"></div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-white border-t border-rose-100">
              <div className="relative">
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAIChat()}
                  placeholder="How can I help you bloom today?..."
                  className="w-full bg-gray-50 border border-gray-200 text-gray-700 rounded-2xl py-3 pl-4 pr-12 focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 transition-all"
                />
                <button 
                  onClick={handleAIChat}
                  disabled={isAiLoading || !aiInput.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-rose-500 text-white rounded-xl hover:bg-rose-600 disabled:opacity-50 transition-colors"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default App;
