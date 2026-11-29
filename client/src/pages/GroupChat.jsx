import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, MoreVertical, Send, Plus } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useAuth } from '@clerk/clerk-react';
import axios from 'axios';
import { useAppContext } from '../context/AuthContext';
// --- MOCK DATA (Simple Text Messages) ---


const GROUP_DETAILS = {
    id: 'g1',
    name: 'Goa Trip 2026 🌴',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=100&h=100&fit=crop',
    members: ['Alice', 'Bob', 'Charlie']
};

const socket = io(import.meta.env.VITE_BACKEND_URL);

const GroupChatPage = ({ }) => {
    const { getToken, backendUrl } = useAppContext();
    const { groupId } = useParams();
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const messagesEndRef = useRef(null);

    const { userId, isLoaded } = useAuth();

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Fetch History
    const token = getToken();
    const fetchMessages = async () => {
        try {
            console.log(groupId);
            const { data } = await axios.get(
                // `${backendUrl}/api/message/get_all_chats/${groupId}`,
                `http://localhost:5001/api/message/get_all_chats/${groupId}`,
                { headers: { Authorization: `Bearer ${token} ` } }
            )
            console.log("data : => ", data);
            if (data.success) {
                setMessages(data.groupChats);
            }
        } catch (err) {
            console.error("Failed to fetch messages", err);
        }
    };

    useEffect(() => {
        if (groupId) fetchMessages();
    }, [groupId]);

    // Socket Connection
    useEffect(() => {
        socket.on('connect', () => console.log('connected to server'));
    }, [userId]);

    // Join Room
    useEffect(() => {
        if (isLoaded && userId) socket.emit("joined", userId);
    }, [isLoaded, userId]);

    //this is the broadcasted message from the server
    useEffect(() => {
        const handleReceiveMessage = (message) => {
            console.log("message received : => ", message);
            setMessages((prev) => [...prev, message]);
        };

        socket.on("receive_message", handleReceiveMessage);

        return () => {
            socket.off("receive_message", handleReceiveMessage);
        };
    }, []);

    const onBack = () => {
        navigate(-1)
    }

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!inputText.trim()) return;
        //if .trim() not used the if user just types "  " then also it 
        //gets accepted and sent to the backend and it is not intended!!

        const newMessage = {
            senderId: userId,
            groupId,
            message: inputText,
        };
        socket.emit('send_message', newMessage);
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
                    <div key={msg._id || msg.id}>
                        {/* Text Message Bubble */}
                        <div className={`flex w-full ${msg.senderId === userId ? 'justify-end' : 'justify-start'}`}>
                            {/* Avatar for others */}
                            {msg.senderId !== userId && (
                                <div className="w-8 h-8 rounded-full mr-2 self-end mb-1 border border-gray-100 bg-gray-300 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                    {(msg.senderId || '?').slice(0, 2).toUpperCase()}
                                </div>
                            )}

                            <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm relative group ${msg.senderId === userId
                                ? 'bg-blue-600 text-white rounded-br-none'
                                : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'
                                }`}>
                                {/* Sender Name (Only for others) */}
                                {msg.senderId !== userId && (
                                    <p className="text-[10px] text-blue-500 font-bold mb-1 opacity-90">
                                        {msg.senderName || msg.senderId.slice(0, 8) + '...'}
                                    </p>
                                )}

                                <p className="leading-relaxed">{msg.content || msg.message || msg.text}</p>

                                <p className={`text-[9px] mt-1 text-right font-medium ${msg.senderId === userId ? 'text-blue-100' : 'text-gray-400'
                                    }`}>
                                    {new Date(msg.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
                {/* Invisible element to auto-scroll to */}
                <div ref={messagesEndRef} />
            </div>

            {/* 3. INPUT AREA */}
            <div className="bg-white border-t p-3 flex items-center gap-2">
                {/* 'Add Expense' Button - Navigates to your Expense Form */}
                <button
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
                        className={`ml-2 p-1.5 rounded-full transition-all ${inputText.trim()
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