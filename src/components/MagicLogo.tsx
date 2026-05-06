import React from "react";
import { motion } from "motion/react";

export default function MagicLogo() {
  return (
    <div className="relative w-10 h-10 flex items-center justify-center overflow-visible">
      {/* Magic Hat (Bottom Case) */}
      <motion.div
        className="absolute bottom-0 w-8 h-6 bg-slate-800 dark:bg-slate-200 rounded-b-sm"
        initial={false}
      >
        <div className="absolute top-0 left-[-4px] w-[calc(100%+8px)] h-1.5 bg-slate-900 dark:bg-white rounded-sm" />
        <div className="absolute top-1.5 left-0 w-full h-1 bg-indigo-500" />
      </motion.div>

      {/* Content Container (Revealed) */}
      <motion.div
        className="absolute bottom-6 flex flex-col items-center"
        initial={{ y: 15, opacity: 0, scale: 0.5 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ 
          delay: 0.5, 
          duration: 0.8, 
          type: "spring",
          stiffness: 100 
        }}
      >
        {/* Robotic Hand Holding Wand */}
        <div className="relative">
          {/* Wand */}
          <motion.div 
            className="w-1 h-12 bg-slate-800 dark:bg-slate-100 rounded-full relative"
            animate={{ rotate: [-5, 5, -5] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            <div className="absolute top-0 w-full h-3 bg-white dark:bg-slate-800 rounded-t-full shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
          </motion.div>

          {/* Robotic Fist */}
          <div className="absolute bottom-0 left-[-6px] w-4 h-4 bg-indigo-600 rounded-sm border border-slate-900 dark:border-white shadow-sm flex items-center justify-center">
             <div className="w-2 h-1 bg-white/20 rounded-full" />
          </div>
        </div>
      </motion.div>

      {/* Top of Hat Tilt */}
      <motion.div
        className="absolute bottom-6 w-8 h-1 bg-slate-800 dark:bg-slate-200 rounded-t-sm origin-right"
        animate={{ rotate: -45, x: 2, y: -2 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      />
      
      {/* Magic Sparkles */}
      <motion.div
        className="absolute -top-2"
        animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5] }}
        transition={{ repeat: Infinity, duration: 1.5, delay: 1 }}
      >
        <div className="w-1 h-1 bg-indigo-400 rounded-full blur-[1px] absolute -left-4 top-0" />
        <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full blur-[1px] absolute left-4 top-2" />
        <div className="w-1 h-1 bg-white rounded-full blur-[1px] absolute left-0 -top-2" />
      </motion.div>
    </div>
  );
}
