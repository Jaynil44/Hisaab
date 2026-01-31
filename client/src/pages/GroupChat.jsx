import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, MoreVertical, Send, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// --- MOCK DATA (Simple Text Messages) ---
const CURRENT_USER_ID = 'u1';

const GROUP_DETAILS = {
    id: 'g1',
    name: 'Goa Trip 2026 🌴',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=100&h=100&fit=crop',
    members: ['Alice', 'Bob', 'Charlie']
};

const INITIAL_MESSAGES = [
    {
        id: 1,
        type: 'system',
        text: 'Group created by Alice',
        timestamp: 'Yesterday'
    },
    {
        id: 2,
        type: 'text',
        senderId: 'u2', // Bob
        senderName: 'Bob',
        avatar: 'https://i.pravatar.cc/150?u=b',
        text: 'Guys, I just booked the villa! 🏠',
        timestamp: '10:30 AM'
    },
    {
        id: 3,
        type: 'text',
        senderId: 'u1', // Me
        text: 'Awesome! Send me the details.',
        timestamp: '10:35 AM'
    },
    {
        id: 4,
        type: 'text',
        senderId: 'u3', // Charlie
        senderName: 'Charlie',
        avatar: 'https://i.pravatar.cc/150?u=c',
        text: 'I will book the flight tickets tonight.',
        timestamp: '11:00 AM'
    }
];

const GroupChatPage = ({ onAddExpense }) => {
    const navigate = useNavigate();
    const [messages, setMessages] = useState(INITIAL_MESSAGES);
    const [inputText, setInputText] = useState('');
    const messagesEndRef = useRef(null);
    
    // Auto-scroll to bottom on new message
  useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const onBack = () => {
        navigate(-1)
        
    }
    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!inputText.trim()) return;
        
        // In real app: axios.post('/api/message', { text: inputText ... })
        const newMessage = {
            id: Date.now(),
            type: 'text',
            senderId: CURRENT_USER_ID,
            text: inputText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        
        setMessages([...messages, newMessage]);
        setInputText('');
    };
    
    return (
        <div className="w-full h-full bg-gray-50 flex flex-col relative font-sans">
      
      {/* 1. HEADER */}
      <div className="bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors">
                <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <img src={GROUP_DETAILS.image} alt="" className="w-10 h-10 rounded-full object-cover border border-gray-200" />
            <div>
                <h1 className="font-bold text-gray-800 leading-tight">{GROUP_DETAILS.name}</h1>
                <p className="text-xs text-gray-500 font-medium">
                    {GROUP_DETAILS.members.length} members
                </p>
            </div>
        </div>
        <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <MoreVertical className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* 2. MESSAGES STREAM */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
            <div key={msg.id}>
                {/* System Message (Date dividers, etc) */}
                {msg.type === 'system' && (
                    <div className="flex justify-center my-4">
                        <span className="bg-gray-200 text-gray-600 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wide">
                            {msg.text}
                        </span>
                    </div>
                )}

                {/* Text Message Bubble */}
                {msg.type === 'text' && (
                    <div className={`flex w-full ${msg.senderId === CURRENT_USER_ID ? 'justify-end' : 'justify-start'}`}>
                        {/* Avatar for others */}
                        {msg.senderId !== CURRENT_USER_ID && (
                            <img 
                                src={msg.avatar} 
                                alt={msg.senderName} 
                                className="w-8 h-8 rounded-full mr-2 self-end mb-1 border border-gray-100" 
                            />
                        )}
                        
                        <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm relative group ${
                        msg.senderId === CURRENT_USER_ID 
                            ? 'bg-blue-600 text-white rounded-br-none' 
                            : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'
                        }`}>
                            {/* Sender Name (Only for others) */}
                            {msg.senderId !== CURRENT_USER_ID && (
                                <p className="text-[10px] text-blue-500 font-bold mb-1 opacity-90">{msg.senderName}</p>
                            )}
                            
                            <p className="leading-relaxed">{msg.text}</p>
                            
                            <p className={`text-[9px] mt-1 text-right font-medium ${
                                msg.senderId === CURRENT_USER_ID ? 'text-blue-100' : 'text-gray-400'
                            }`}>
                                {msg.timestamp}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        ))}
        {/* Invisible element to auto-scroll to */}
        <div ref={messagesEndRef} />
      </div>

      {/* 3. INPUT AREA */}
      <div className="bg-white border-t p-3 flex items-center gap-2">
        {/* 'Add Expense' Button - Navigates to your Expense Form */}
        <button 
            onClick={onAddExpense}
            className="p-3 bg-gray-100 text-gray-600 rounded-full hover:bg-blue-50 hover:text-blue-600 transition-colors"
            title="Add Expense"
        >
            <Plus className="w-5 h-5" />
        </button>

        <form onSubmit={handleSendMessage} className="flex-1 flex items-center bg-gray-100 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-blue-100 transition-all border border-transparent focus-within:border-blue-200">
            <input 
                type="text" 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-transparent border-none outline-none text-sm placeholder-gray-400 text-gray-700"
            />
            <button 
                type="submit" 
                disabled={!inputText.trim()}
                className={`ml-2 p-1.5 rounded-full transition-all ${
                    inputText.trim() 
                        ? 'bg-blue-600 text-white shadow-md transform hover:scale-105' 
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
            >
                <Send className="w-4 h-4" />
            </button>
        </form>
      </div>
    </div>
  );
};

export default GroupChatPage;