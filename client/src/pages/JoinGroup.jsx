import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAppContext } from '../context/AuthContext';
import { useUser, RedirectToSignIn } from "@clerk/clerk-react";
import { Users, ArrowRight, CheckCircle } from 'lucide-react';

const JoinGroup = () => {
    const { inviteCode } = useParams();
    const navigate = useNavigate();
    const { isSignedIn, user } = useUser();
    const { getToken, backendUrl } = useAppContext();

    const [groupData, setGroupData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [joining, setJoining] = useState(false);

    const fetchGroupInfo = async () => {
        if(!isSignedIn) return;

        try {
            const token = await getToken();
            const { data } = await axios.get(`${backendUrl}/api/group/invite/${inviteCode}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (data.success) {
                setGroupData(data.group);
            }
        } catch (err) {
            console.error("Error fetching invite info:", err);
            setError(err.response?.data?.message || "Invalid invite link");
        } finally {
            setLoading(false);
        }
    };
    
    const handleJoin = async () => {
        setJoining(true);
        try {
            const token = await getToken();
            const { data } = await axios.post(`${backendUrl}/api/group/join`, 
                { inviteCode },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (data.success) {
                navigate(`/dashboard/${data.groupId}`);
            }
        } catch (err) {
            console.error("Error joining group:", err);
            setError(err.response?.data?.message || "Failed to join group");
        } finally {
            setJoining(false);
        }
    };
    useEffect(() => {
        if (isSignedIn) {
            fetchGroupInfo();
        }
    }, [inviteCode, isSignedIn, backendUrl, getToken]);

    if (!isSignedIn) {
        return <RedirectToSignIn redirectUrl={window.location.href} />;
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
                <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
                    <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl font-bold">!</span>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Oops!</h2>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button 
                        onClick={() => navigate('/dashboard')}
                        className="text-indigo-600 font-medium hover:text-indigo-800"
                    >
                        Go to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-50 p-4">
            <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full border border-gray-100">
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 transform rotate-3 shadow-md">
                        <Users size={40} />
                    </div>
                    <h2 className="text-sm font-semibold text-indigo-600 uppercase tracking-wider mb-2">You've been invited to join</h2>
                    <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{groupData?.groupTitle}</h1>
                    <p className="text-gray-500 flex items-center justify-center gap-2">
                        <Users size={16} /> 
                        {groupData?.memberCount} members
                    </p>
                </div>

                <div className="space-y-4">
                    <button 
                        onClick={handleJoin}
                        disabled={joining}
                        className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {joining ? (
                            "Joining..."
                        ) : (
                            <>Join Group <ArrowRight size={20} /></>
                        )}
                    </button>
                    <button 
                        onClick={() => navigate('/dashboard')}
                        className="w-full py-4 bg-white border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default JoinGroup;
