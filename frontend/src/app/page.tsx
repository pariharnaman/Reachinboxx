"use client";
import { useState, useEffect } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { Plus, Send, Clock, LogOut } from 'lucide-react';
import axios from 'axios';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'scheduled' | 'sent'>('scheduled');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  
  const [scheduledEmails, setScheduledEmails] = useState<any[]>([]);
  const [sentEmails, setSentEmails] = useState<any[]>([]);

  // Form State
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');

  const login = useGoogleLogin({
    onSuccess: (codeResponse) => {
      console.log('Auth Success:', codeResponse);
      setIsLoggedIn(true);
      fetchAllEmails();
    },
    onError: (error) => console.error('Login Failed:', error)
  });

  const handleLogin = () => {
    try {
      login();
    } catch (err) {
      console.error("Auth error caught silently:", err);
    }
  };

  const fetchAllEmails = async () => {
    try {
      const [scheduledRes, sentRes] = await Promise.all([
        axios.get('http://localhost:5001/api/emails/scheduled'),
        axios.get('http://localhost:5001/api/emails/sent')
      ]);
      setScheduledEmails(scheduledRes.data);
      setSentEmails(sentRes.data);
    } catch (error) {
      console.error("Failed to fetch emails:", error);
    }
  };

  const handleSchedule = async () => {
    try {
      // Payload matching backend controller expectations precisely
      await axios.post('http://localhost:5001/api/emails/schedule', {
        to: [recipient], 
        subject,
        body,
        scheduledTime: scheduledAt ? new Date(scheduledAt).toISOString() : new Date().toISOString(),
        sender: "parihar.naman777@gmail.com"
      });
      
      setShowCompose(false);
      setRecipient('');
      setSubject('');
      setBody('');
      setScheduledAt('');
      
      fetchAllEmails(); 
      alert("Email scheduled successfully!");
    } catch (error: any) {
      console.error("Failed to schedule:", error);
      alert("Failed to schedule: " + (error.response?.data?.error || error.message));
    }
  };

  const displayedEmails = activeTab === 'scheduled' ? scheduledEmails : sentEmails;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="sticky top-0 z-10 flex items-center justify-between px-8 py-4 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 text-xl font-bold text-indigo-600">
          <Send className="w-6 h-6" />
          ReachInbox
        </div>
        <div>
          {!isLoggedIn ? (
            <button
              onClick={handleLogin}
              className="px-5 py-2.5 text-sm font-semibold text-white transition-colors bg-indigo-600 rounded-lg hover:bg-indigo-700 shadow-sm"
            >
              Sign in with Google
            </button>
          ) : (
            <button
              onClick={() => setIsLoggedIn(false)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 transition-colors bg-slate-100 rounded-lg hover:bg-slate-200"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl px-8 py-8 mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-slate-800">Email Campaigns</h1>
          <button
            onClick={() => setShowCompose(true)}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white transition-all shadow-sm bg-indigo-600 rounded-lg hover:bg-indigo-700 hover:shadow"
          >
            <Plus className="w-4 h-4" />
            Compose New Email
          </button>
        </div>

        <div className="flex p-1 mb-6 space-x-1 bg-slate-200/50 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('scheduled')}
            className={`flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'scheduled' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:bg-slate-200/50'
            }`}
          >
            <Clock className="w-4 h-4" />
            Scheduled Emails
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            className={`flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'sent' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-600 hover:bg-slate-200/50'
            }`}
          >
            <Send className="w-4 h-4" />
            Sent Emails
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden min-h-[400px] flex flex-col">
          <div className="grid grid-cols-4 px-6 py-4 text-xs font-semibold tracking-wider text-left uppercase border-b border-slate-100 text-slate-500 bg-slate-50/50">
            <div>Recipient</div>
            <div>Subject</div>
            <div>Date</div>
            <div>Status</div>
          </div>
          
          {displayedEmails.length === 0 ? (
            <div className="flex flex-col items-center justify-center flex-1 p-12 text-center text-slate-500">
              <p>No {activeTab} emails found.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {displayedEmails.map((email, idx) => (
                <div key={idx} className="grid grid-cols-4 px-6 py-4 text-sm text-slate-600 hover:bg-slate-50">
                  <div className="font-medium text-slate-900">{email.recipient || email.to}</div>
                  <div className="truncate pr-4">{email.subject}</div>
                  <div>{new Date(email.scheduledAt || email.createdAt).toLocaleString()}</div>
                  <div>
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${activeTab === 'scheduled' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                      {activeTab}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {showCompose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm transition-opacity">
          <div className="w-full max-w-lg p-6 bg-white rounded-2xl shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">Compose Email</h2>
              <button onClick={() => setShowCompose(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <div className="space-y-4">
              <input type="email" value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="To (e.g. client@domain.com)" className="w-full px-4 py-2 border rounded-lg border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="w-full px-4 py-2 border rounded-lg border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write your email here..." rows={6} className="w-full px-4 py-2 border rounded-lg border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
              <input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="w-full px-4 py-2 border rounded-lg border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-600" />
              <button onClick={handleSchedule} className="w-full py-3 text-white transition-colors bg-indigo-600 rounded-lg hover:bg-indigo-700 font-semibold shadow-sm">
                Schedule Email
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}