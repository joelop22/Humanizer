import React from "react";
import Humanizer from "./components/Humanizer.tsx";
import MagicLogo from "./components/MagicLogo.tsx";

export default function App() {
  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-slate-50 text-slate-800 antialiased transition-colors duration-300">
      {/* Navigation */}
      <nav className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 shadow-sm z-50">
        <div className="flex items-center gap-4">
          <MagicLogo />
          <div className="flex flex-col">
            <span className="font-bold text-slate-800 text-lg tracking-tight leading-tight uppercase">HOUDINI</span>
            <span className="text-[10px] font-bold text-indigo-500 tracking-widest uppercase opacity-80">Text Humanizer</span>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-2 bg-slate-100 px-4 py-1.5 rounded-full border border-slate-200">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">System Online</span>
          </div>
          
          <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm border border-indigo-200 shadow-sm">
            H
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        <Humanizer />
      </main>
    </div>
  );
}

