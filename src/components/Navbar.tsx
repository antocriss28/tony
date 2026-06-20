import React from "react";
import { LayoutGrid, PawPrint, Lightbulb } from "lucide-react";

interface NavbarProps {
  activeTab: "dashboard" | "aidog" | "advice";
  setActiveTab: (tab: "dashboard" | "aidog" | "advice") => void;
}

export default function Navbar({ activeTab, setActiveTab }: NavbarProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#1c1b1b] border-t-4 border-primary-container flex justify-around items-center h-20 pb-safe">
      
      {/* DASHBOARD TAB */}
      <button 
        onClick={() => setActiveTab("dashboard")}
        className={`flex flex-col items-center justify-center w-full h-full transition-all duration-200 ${
          activeTab === "dashboard" 
            ? "bg-primary-container text-black font-semibold" 
            : "text-on-surface-variant hover:text-primary-container hover:bg-black/10"
        }`}
      >
        <LayoutGrid className="w-5 h-5" />
        <span className="font-mono text-[10px] mt-1 uppercase tracking-wider">
          DASHBOARD
        </span>
      </button>

      {/* AI DOG TAB */}
      <button 
        onClick={() => setActiveTab("aidog")}
        className={`flex flex-col items-center justify-center w-full h-full transition-all duration-200 ${
          activeTab === "aidog" 
            ? "bg-primary-container text-black font-semibold" 
            : "text-on-surface-variant hover:text-primary-container hover:bg-black/10"
        }`}
      >
        <PawPrint className="w-5 h-5" />
        <span className="font-mono text-[10px] mt-1 uppercase tracking-wider">
          AI DOG
        </span>
      </button>

      {/* ADVICE TAB */}
      <button 
        onClick={() => setActiveTab("advice")}
        className={`flex flex-col items-center justify-center w-full h-full transition-all duration-200 ${
          activeTab === "advice" 
            ? "bg-primary-container text-black font-semibold" 
            : "text-on-surface-variant hover:text-primary-container hover:bg-black/10"
        }`}
      >
        <Lightbulb className="w-5 h-5" />
        <span className="font-mono text-[10px] mt-1 uppercase tracking-wider">
          ADVICE
        </span>
      </button>

    </nav>
  );
}
