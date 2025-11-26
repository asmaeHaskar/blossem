import React, { useState } from 'react';
import { Task, Priority } from '../types';
import { Plus, Trash2, Check, Circle, Sparkles, X } from 'lucide-react';
import { generateDailySchedule } from '../services/geminiService';

interface TaskViewProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

export const TaskView: React.FC<TaskViewProps> = ({ tasks, setTasks }) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [dailyPlan, setDailyPlan] = useState<string | null>(null);
  const [isPlanning, setIsPlanning] = useState(false);
  
  const addTask = () => {
    if (!newTaskTitle.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle,
      completed: false,
      date: new Date().toISOString().split('T')[0],
      priority: Priority.Medium,
      category: 'General'
    };
    setTasks(prev => [newTask, ...prev]);
    setNewTaskTitle('');
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handlePlanDay = async () => {
    setIsPlanning(true);
    setDailyPlan(null);
    const uncompletedTasks = tasks
      .filter(t => !t.completed && t.date === new Date().toISOString().split('T')[0])
      .map(t => t.title);
      
    if (uncompletedTasks.length === 0) {
        setDailyPlan("No tasks to plan today! Enjoy your freedom! 🦋");
        setIsPlanning(false);
        return;
    }

    const plan = await generateDailySchedule(uncompletedTasks);
    setDailyPlan(plan);
    setIsPlanning(false);
  };

  // Safe date comparison using local time strings
  const todayObj = new Date();
  const todayStr = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, '0')}-${String(todayObj.getDate()).padStart(2, '0')}`;
  
  const todaysTasks = tasks.filter(t => t.date === todayStr);
  const otherTasks = tasks.filter(t => t.date !== todayStr);

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="glass-panel p-4 rounded-3xl shadow-sm">
        <h2 className="text-xl font-bold text-rose-800 mb-4 flex items-center">
          <span className="bg-rose-200 p-2 rounded-lg mr-3 text-lg">📝</span> 
          Add a new task
        </h2>
        <div className="flex gap-2">
          <input 
            type="text" 
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTask()}
            placeholder="Buy flowers, Study..." 
            className="flex-1 bg-white border-2 border-rose-100 rounded-xl px-4 py-3 focus:outline-none focus:border-rose-300 text-gray-700 placeholder-rose-300 transition-colors"
          />
          <button 
            onClick={addTask}
            className="bg-rose-500 text-white p-3 rounded-xl hover:bg-rose-600 transition-colors shadow-lg shadow-rose-200"
          >
            <Plus size={24} />
          </button>
        </div>
      </div>

      {/* Plan My Day Button */}
      {todaysTasks.length > 0 && !dailyPlan && (
        <button 
            onClick={handlePlanDay}
            disabled={isPlanning}
            className="w-full py-3 bg-gradient-to-r from-purple-400 to-pink-400 text-white rounded-2xl shadow-md font-semibold flex items-center justify-center gap-2 hover:brightness-105 transition-all"
        >
            {isPlanning ? (
                <span className="animate-pulse">Planning your aesthetic day... ✨</span>
            ) : (
                <> <Sparkles size={18} /> Generate Daily Schedule </>
            )}
        </button>
      )}

      {/* Daily Plan Result */}
      {dailyPlan && (
          <div className="bg-white/80 border border-purple-100 p-5 rounded-2xl animate-fade-in relative">
              <button 
                onClick={() => setDailyPlan(null)} 
                className="absolute top-2 right-2 text-gray-400 hover:text-rose-500"
              >
                  <X size={18}/>
              </button>
              <h3 className="font-bold text-purple-600 mb-2 flex items-center gap-2">
                  <Sparkles size={16}/> Your Schedule
              </h3>
              <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {dailyPlan}
              </div>
          </div>
      )}

      {/* Today's Tasks */}
      <div>
        <h3 className="text-lg font-bold text-gray-700 mb-3 px-2">Today's Focus ✨</h3>
        <div className="space-y-3">
          {todaysTasks.length === 0 && (
            <div className="text-center py-8 text-rose-300">
              <p>No tasks for today yet!</p>
              <p className="text-sm">Enjoy your free time 🧘‍♀️</p>
            </div>
          )}
          {todaysTasks.map(task => (
             <TaskItem key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
          ))}
        </div>
      </div>

      {/* Future Tasks */}
      {otherTasks.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-gray-500 mb-3 px-2 mt-6">Coming Up 🗓️</h3>
           <div className="space-y-3 opacity-80">
            {otherTasks.slice(0, 5).map(task => (
               <TaskItem key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onDelete }) => (
  <div className={`group flex items-center p-4 rounded-2xl transition-all duration-300 ${task.completed ? 'bg-gray-50' : 'bg-white shadow-sm shadow-rose-100'}`}>
    <button 
      onClick={() => onToggle(task.id)}
      className={`mr-4 transition-colors ${task.completed ? 'text-gray-300' : 'text-rose-400 hover:text-rose-500'}`}
    >
      {task.completed ? <Check size={24} className="stroke-[3]" /> : <Circle size={24} />}
    </button>
    
    <div className="flex-1">
      <p className={`font-medium transition-all ${task.completed ? 'text-gray-400 line-through decoration-rose-300' : 'text-gray-700'}`}>
        {task.title}
      </p>
      <p className="text-xs text-rose-300 mt-0.5">{task.category}</p>
    </div>

    <button 
      onClick={() => onDelete(task.id)}
      className="text-gray-300 opacity-0 group-hover:opacity-100 hover:text-red-400 transition-all p-2"
    >
      <Trash2 size={18} />
    </button>
  </div>
);