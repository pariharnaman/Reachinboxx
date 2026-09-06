'use client';

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Mail } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';

export default function Header() {
  const { user, logout, login } = useAuth();

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const userInfo = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        });

        const { name, email, picture } = userInfo.data;
        login({
          name,
          email,
          avatar: picture,
        });
      } catch (error) {
        console.error('Error fetching user info:', error);
      }
    },
    onError: (error) => {
      console.error('Google Login Failed:', error);
    },
  });

  const handleLoginClick = async () => {
    try {
      if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
        console.warn('NEXT_PUBLIC_GOOGLE_CLIENT_ID is missing.');
      }
      await googleLogin();
    } catch (error) {
      console.error('Unhandled Google Login Exception:', error);
    }
  };

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-3 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="bg-indigo-600 p-2 rounded-lg shadow-indigo-200 shadow-lg">
          <Mail className="text-white" size={18} />
        </div>
        <span className="text-lg font-bold text-slate-900 tracking-tight">
          Reach<span className="text-indigo-600">Inbox</span>
        </span>
      </div>

      <div className="flex items-center gap-6">
        {user ? (
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-slate-900 leading-none">{user.name}</p>
              <p className="text-xs text-slate-500 mt-1">{user.email}</p>
            </div>
            <div className="relative">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-9 h-9 rounded-full border-2 border-white shadow-sm ring-1 ring-slate-200"
              />
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></div>
            </div>
            <button
              onClick={logout}
              className="p-2 text-slate-400 hover:text-red-500 transition-all rounded-full hover:bg-red-50"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        ) : (
          <button
            onClick={handleLoginClick}
            className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/libs/googleSignIn/images/action_logo_light.svg" alt="Google" className="w-4 h-4" />
            Sign in with Google
          </button>
        )}
      </div>
    </header>
  );
}
