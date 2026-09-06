'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { scheduleEmail } from '../lib/api';

interface ComposeEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ComposeEmailModal({ isOpen, onClose, onSuccess }: ComposeEmailModalProps) {
  const [formData, setFormData] = useState({
    to: '',
    subject: '',
    body: '',
    scheduledTime: '',
    sender: 'parihar.naman777@gmail.com',
  });
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 1. Ensure recipients are an array of strings
      const recipients = formData.to
        .split(/[\n,]+/)
        .map((email) => email.trim())
        .filter((email) => email !== '');

      if (recipients.length === 0) {
        throw new Error('Please enter at least one recipient email.');
      }

      // 2. Ensure scheduledTime is a valid ISO string or default to now
      const scheduledTime = formData.scheduledTime
        ? new Date(formData.scheduledTime).toISOString()
        : new Date().toISOString();

      // 3. Construct the exact payload expected by the backend
      const payload = {
        to: recipients,
        subject: formData.subject,
        body: formData.body,
        scheduledTime: scheduledTime,
        sender: formData.sender,
      };

      await scheduleEmail(payload);

      alert('Email scheduled successfully!');
      onSuccess();
      onClose();
    } catch (error: any) {
      // Surface the error message from the backend response if available
      const errorMessage = error.response?.data?.error || error.message || 'An unexpected error occurred';
      alert(`Scheduling Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-lg font-bold text-slate-900">Compose Email</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 transition-colors rounded-md hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Recipients</label>
            <textarea
              required
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
              rows={2}
              placeholder="Enter emails separated by commas..."
              value={formData.to}
              onChange={(e) => setFormData({ ...formData, to: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Subject</label>
            <input
              required
              type="text"
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
              placeholder="What is this about?"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Message Body</label>
            <textarea
              required
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
              rows={6}
              placeholder="Type your message here..."
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Schedule For</label>
            <input
              required
              type="datetime-local"
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
              value={formData.scheduledTime}
              onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
            />
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200 disabled:bg-indigo-400 flex items-center gap-2"
            >
              {loading ? 'Scheduling...' : 'Schedule Email'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
