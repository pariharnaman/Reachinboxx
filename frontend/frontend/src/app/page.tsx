'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Send, Clock, Search, LayoutDashboard } from 'lucide-react';
import ComposeEmailModal from '../components/ComposeEmailModal';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import SlackConnectButton from '../components/SlackConnectButton';
import { fetchScheduledEmails, fetchSentEmails } from '../lib/api';

function DashboardContent() {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'scheduled' | 'sent'>('scheduled');
  const [scheduledEmails, setScheduledEmails] = useState<any[]>([]);
  const [sentEmails, setSentEmails] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEmails = async () => {
    setLoading(true);
    try {
      const [scheduled, sent] = await Promise.all([
        fetchScheduledEmails(),
        fetchSentEmails(),
      ]);
      setScheduledEmails(scheduled);
      setSentEmails(sent);
    } catch (error) {
      console.error('Error loading emails:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadEmails();
    }
  }, [user]);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] text-center p-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="bg-indigo-50 p-6 rounded-3xl mb-6">
          <Send className="text-indigo-600" size={64} />
        </div>
        <h2 className="text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">Welcome to ReachInbox</h2>
        <p className="text-slate-500 max-w-md mb-10 text-lg leading-relaxed">
          The modern way to schedule your outreach. Sign in to manage your campaigns and connect with Slack.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <SlackConnectButton />
        </div>
      </div>
    );
  }

  return (
    <>
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-1.5 rounded-lg">
            <LayoutDashboard className="text-white" size={20} />
          </div>
          <span className="text-lg font-bold text-slate-900 tracking-tight">Dashboard</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Quick search..."
              className="pl-10 pr-4 py-2 bg-slate-100 border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-500 rounded-full text-sm outline-none transition-all w-64 border border-transparent focus:border-indigo-500"
            />
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-95"
          >
            <Plus size={18} />
            Compose New Email
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-8">
        <div className="flex items-center gap-1 mb-8 p-1 bg-slate-200/50 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('scheduled')}
            className={`px-6 py-2 text-sm font-bold transition-all rounded-lg ${
              activeTab === 'scheduled'
                ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Scheduled Emails
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            className={`px-6 py-2 text-sm font-bold transition-all rounded-lg ${
              activeTab === 'sent'
                ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Sent Emails
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-400 text-xs uppercase tracking-widest font-bold">
              <tr>
                <th className="px-6 py-4">Recipient</th>
                <th className="px-6 py-4">Subject</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
              {activeTab === 'scheduled' ? (
                loading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                        Loading your schedule...
                      </div>
                    </td>
                  </tr>
                ) : scheduledEmails.length > 0 ? (
                  scheduledEmails.map((email: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4 font-semibold text-slate-900">{email._source?.to || email.to}</td>
                      <td className="px-6 py-4">{email._source?.subject || email.subject}</td>
                      <td className="px-6 py-4 flex items-center gap-2">
                        <Clock size={14} className="text-slate-400" />
                        {new Date(email._source?.scheduledAt || email.scheduledAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="px-2.5 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold ring-1 ring-blue-100">Scheduled</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">No scheduled emails found.</td>
                  </tr>
                )
              ) : (
                loading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">Loading sent history...</td>
                  </tr>
                ) : sentEmails.length > 0 ? (
                  sentEmails.map((email: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4 font-semibold text-slate-900">{email.to}</td>
                      <td className="px-6 py-4">{email.subject}</td>
                      <td className="px-6 py-4">
                        {new Date(email.sentAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold ring-1 ring-emerald-100">Sent</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">No sent emails found.</td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </main>

      <ComposeEmailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadEmails}
      />
    </>
  );
}

export default function Page() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-slate-50">
        <Header />
        <DashboardContent />
      </div>
    </AuthProvider>
  );
}
