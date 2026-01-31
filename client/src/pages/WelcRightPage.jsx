import React, { useState, useEffect } from 'react';
import { PlusCircle, BookOpen, ShieldCheck, Zap, Activity } from 'lucide-react';

const HISAAB_FACTS = [
  {
    icon: <Zap size={24} className="text-yellow-500" />,
    title: "Smart Algorithms",
    text: "Hisaab uses a 'Min-Cash Flow' graph algorithm to reduce the number of transactions by up to 70%."
  },
  {
    icon: <ShieldCheck size={24} className="text-green-500" />,
    title: "Secure & Private",
    text: "Your financial data is encrypted. We don't sell your data, we just help you count it."
  },
  {
    icon: <Activity size={24} className="text-blue-500" />,
    title: "Real-time Sync",
    text: "Groups update instantly. When your friend adds a bill, you see it before they put their phone down."
  }
];

const WelcomeScreen = ({ onCreateGroup }) => {
  const [currentFactIndex, setCurrentFactIndex] = useState(0);

  // Auto-rotate facts every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentFactIndex((prev) => (prev + 1) % HISAAB_FACTS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-indigo-50/30 relative overflow-hidden p-8">
      
      {/* --- Background Decorations (Animated Blobs) --- */}
      <div className="absolute top-20 left-20 w-64 h-64 bg-purple-200/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-indigo-200/20 rounded-full blur-3xl animate-pulse delay-1000"></div>

      <div className="relative z-10 max-w-2xl w-full flex flex-col items-center text-center">
        
        {/* 1. Brand Hero */}
        <div className="mb-8 animate-fade-in-up">
          <div className="w-20 h-20 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center shadow-xl shadow-indigo-200 mb-6 transform hover:rotate-3 transition-transform duration-300">
             <span className="text-4xl font-bold text-white">H</span>
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-2">
            Welcome to <span className="text-indigo-600">Hisaab</span>
          </h1>
          <p className="text-xl text-gray-500">
            Split bills, not friendships.
          </p>
        </div>

        {/* 2. Rotating Fact Card */}
        <div className="w-full max-w-md bg-white border border-gray-100 rounded-2xl p-6 shadow-sm mb-10 min-h-[140px] flex flex-col items-center justify-center transition-all duration-500">
          
          {/* Key prop ensures React re-animates when index changes */}
          <div key={currentFactIndex} className="flex flex-col items-center animate-fade-in">
            <div className="mb-3 p-2 bg-gray-50 rounded-full">
               {HISAAB_FACTS[currentFactIndex].icon}
            </div>
            <h3 className="font-bold text-gray-800 mb-1">
              {HISAAB_FACTS[currentFactIndex].title}
            </h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              {HISAAB_FACTS[currentFactIndex].text}
            </p>
          </div>

          {/* Dots Indicator */}
          <div className="flex gap-2 mt-4">
            {HISAAB_FACTS.map((_, idx) => (
              <div 
                key={idx}
                className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 
                  ${idx === currentFactIndex ? 'bg-indigo-600' : 'bg-gray-200'}
                `}
              />
            ))}
          </div>
        </div>

        {/* 3. Primary Actions */}
        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <button 
            onClick={onCreateGroup}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-200 transition-all transform hover:-translate-y-0.5"
          >
            <PlusCircle size={20} />
            Create New Group
          </button>
          
          <button className="flex items-center justify-center gap-2 px-8 py-3 bg-white text-gray-700 border border-gray-200 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all">
            <BookOpen size={20} />
            How it works
          </button>
        </div>

        <p className="mt-8 text-xs text-gray-400 font-medium">
          Version 1.0.0 • Made with ❤️ by You
        </p>

      </div>
    </div>
  );
};

// Add this simplistic animation to your tailwind.config or global CSS if not present
// .animate-fade-in { animation: fadeIn 0.5s ease-in-out; }
// @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }

export default WelcomeScreen;