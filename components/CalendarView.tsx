import React, { useState } from 'react';
import { Task, Priority } from '../types';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';

interface CalendarViewProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, setTasks }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const generateCalendarDays = () => {
    const days = [];
    const todayObj = new Date();
    // Helper to format local date string YYYY-MM-DD
    const todayStr = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, '0')}-${String(todayObj.getDate()).padStart(2, '0')}`;

    // Padding for empty start days
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="h-10"></div>);
    }
    // Actual days
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayTasks = tasks.filter(t => t.date === dateStr);
      
      const isToday = todayStr === dateStr;
      const isSelected = selectedDate === dateStr;

      days.push(
        <button
          key={d}
          onClick={() => setSelectedDate(dateStr)}
          className={`h-12 w-full flex flex-col items-center justify-center relative rounded-xl transition-all
            ${isSelected ? 'bg-rose-500 text-white shadow-lg shadow-rose-300 transform scale-105 z-10' : 'hover:bg-rose-50 text-gray-700'}
            ${isToday && !isSelected ? 'border-2 border-rose-300' : ''}
          `}
        >
          <span className="text-sm font-medium">{d}</span>
          <div className="flex gap-0.5 mt-1">
            {dayTasks.slice(0, 3).map((_, i) => (
              <div key={i} className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-rose-400'}`}></div>
            ))}
          </div>
        </button>
      );
    }
    return days;
  };

  const addTaskToDate = () => {
    if (!newTaskTitle.trim() || !selectedDate) return;
    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle,
      completed: false,
      date: selectedDate,
      priority: Priority.Medium,
      category: 'Planned'
    };
    setTasks(prev => [...prev, newTask]);
    setNewTaskTitle('');
  };

  const selectedDateTasks = selectedDate ? tasks.filter(t => t.date === selectedDate) : [];

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="flex justify-between items-center px-2">
        <button onClick={prevMonth} className="p-2 bg-white rounded-full shadow-sm text-rose-500 hover:bg-rose-50"><ChevronLeft size={20}/></button>
        <h2 className="text-xl font-bold text-gray-800">{monthNames[month]} {year}</h2>
        <button onClick={nextMonth} className="p-2 bg-white rounded-full shadow-sm text-rose-500 hover:bg-rose-50"><ChevronRight size={20}/></button>
      </div>

      {/* Grid */}
      <div className="bg-white rounded-3xl p-4 shadow-sm">
        <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">
          <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {generateCalendarDays()}
        </div>
      </div>

      {/* Selected Date Details */}
      {selectedDate && (
        <div className="glass-panel rounded-3xl p-5 animate-fade-in">
          <h3 className="text-lg font-bold text-rose-600 mb-4 flex items-center">
             Plan for {selectedDate}
          </h3>
          
          <div className="flex gap-2 mb-4">
             <input 
              type="text" 
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTaskToDate()}
              placeholder="Add event or task..." 
              className="flex-1 bg-white/80 border border-rose-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-rose-400"
            />
            <button 
              onClick={addTaskToDate}
              className="bg-rose-400 text-white p-2 rounded-xl"
            >
              <Plus size={20} />
            </button>
          </div>

          <div className="space-y-2">
            {selectedDateTasks.length === 0 ? (
               <p className="text-center text-gray-400 text-sm py-2">Nothing planned yet. Time to relax! 🛁</p>
            ) : (
              selectedDateTasks.map(task => (
                <div key={task.id} className="flex items-center gap-3 bg-white/60 p-3 rounded-xl">
                   <div className={`w-2 h-2 rounded-full ${task.completed ? 'bg-gray-300' : 'bg-rose-400'}`}></div>
                   <span className={`text-sm ${task.completed ? 'text-gray-400 line-through' : 'text-gray-700'}`}>{task.title}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};