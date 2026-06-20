import React, { useState, useEffect } from "react";
import { LogOut, Heart, ShieldAlert, KeyRound, HelpCircle, Gamepad, Compass, Sparkles } from "lucide-react";
import { auth, logInWithGoogle, logInSimulated, logOut } from "./lib/firebase";
import DashboardView from "./components/DashboardView";
import AIDogView from "./components/AIDogView";
import AdviceHubView from "./components/AdviceHubView";
import Navbar from "./components/Navbar";

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"dashboard" | "aidog" | "advice">("dashboard");
  const [nickname, setNickname] = useState("");
  const [isSimulatingState, setIsSimulatingState] = useState(false);

  // Auth synchronization listener
  useEffect(() => {
    const saved = localStorage.getItem("hardcore_heart_simulated_user");
    if (saved) {
      setUser(JSON.parse(saved));
      setLoading(false);
    } else {
      const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
        if (firebaseUser) {
          setUser({
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || "Warrior_User",
            photoURL: firebaseUser.photoURL || ""
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    }
  }, []);

  // Handle SignIn action
  const handleSignIn = async () => {
    try {
      await logInWithGoogle();
    } catch (err) {
      console.error("Auth popup trace error:", err);
    }
  };

  // Handle Simulated/Anonymous Session Bypass on Button Click
  const handleSimulatedLogin = async () => {
    const name = nickname.trim() || "Samir";
    setIsSimulatingState(true);
    try {
      const loggedUser = await logInSimulated(name);
      localStorage.setItem("hardcore_heart_simulated_user", JSON.stringify(loggedUser));
      setUser(loggedUser);
    } catch (err) {
      console.error("Simulation initialization failed:", err);
    } finally {
      setIsSimulatingState(false);
    }
  };

  // Handle SignOut action
  const handleSignOut = async () => {
    if (confirm("Disconnect core neural authentication link?")) {
      try {
        localStorage.removeItem("hardcore_heart_simulated_user");
        await logOut();
        setUser(null);
      } catch (err) {
        console.error("Auth signout failure:", err);
      }
    }
  };

  // Loading state placeholder screen
  if (loading) {
    return (
      <div className="min-h-screen bg-[#131313] text-primary-container flex flex-col items-center justify-center font-mono p-6">
        <Heart className="w-12 h-12 text-[#ff525f] fill-[#ff525f] animate-ping mb-6" />
        <span className="text-sm tracking-widest cursor-blink uppercase">SYS_INITIALIZING_RECORDS...</span>
      </div>
    );
  }

  // 1. Splash Login Screen (GAMEOVER / CREDENTIALS BLOCKED screen)
  if (!user) {
    return (
      <div className="min-h-screen bg-[#131313] text-on-background flex flex-col relative overflow-hidden font-mono px-6 py-12 justify-center retro-grid">
        <div className="max-w-md w-full mx-auto space-y-12 relative z-10">
          
          {/* Logo Title section */}
          <div className="text-center space-y-3">
            {/* Pulsing Pixel-style Heart emblem and LVL marker */}
            <div className="inline-flex items-center gap-1.5 justify-center text-[#ff525f] border-4 border-[#ff3241] p-3 shadow-[4px_4px_0_0_#39ff14] bg-black bg-opacity-70">
              <Heart className="w-14 h-14 fill-[#ff525f] animate-pulse" />
              <div className="text-left font-mono leading-none">
                <span className="block text-xs text-on-surface-variant uppercase font-bold">CORE VERSION</span>
                <span className="block font-bold mt-1 text-primary-container text-lg">99_STABLE</span>
              </div>
            </div>

            <h1 className="text-3xl font-bold text-primary-container tracking-tighter uppercase mt-6 drop-shadow-[0_4px_8px_rgba(57,255,20,0.3)]">
              Hardcore Heart
            </h1>
            <p className="text-xs text-on-surface-variant font-medium tracking-wide leading-relaxed max-w-xs mx-auto">
              Your personal full-stack offline tactical RPG health companion. Complete checking-in logs, log target sleep hours, and optimize social strategies with SYSTEM.DOG.
            </p>
          </div>

          {/* Secure Insertion Box card */}
          <div className="pixel-card p-6 bg-surface space-y-4">
            <div className="flex items-center gap-2 mb-2 border-b border-primary-container/20 pb-3">
              <KeyRound className="w-5 h-5 text-primary-container animate-bounce" />
              <span className="text-sm text-primary-container font-extrabold uppercase tracking-widest">
                ACCESS GATEWAY
              </span>
            </div>

            <p className="text-[11px] text-on-surface-variant leading-relaxed mb-3 font-sans">
              Set your playable character name to proceed directly. Simulated mode stores logs locally and uses cloud structures anonymously.
            </p>

            {/* Custom Nickname Input field */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-on-surface-variant uppercase font-bold">
                Enter Character Name:
              </label>
              <div className="flex gap-2 items-center bg-black/60 border border-primary-container p-2 text-xs">
                <span className="text-primary-container font-mono font-bold">&gt;</span>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="SAMIR / WARRIOR"
                  className="bg-transparent border-0 ring-0 focus:outline-none focus:ring-0 uppercase text-primary-container text-xs w-full placeholder:opacity-30 tracking-wider font-mono"
                />
                <div className="w-2 h-4 bg-primary-container cursor-blink"></div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              <button 
                onClick={handleSimulatedLogin}
                disabled={isSimulatingState}
                className="w-full bg-primary-container text-black font-semibold font-mono text-xs py-3 px-4 uppercase border-2 border-black shadow-[3px_3px_0_0_#ff525f] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-1.5 cursor-pointer hover:bg-white"
              >
                <Gamepad className="w-4 h-4 fill-black" />
                {isSimulatingState ? "Booting simulator..." : "Iniciar Sesión de Prueba"}
              </button>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-primary-container/20"></div>
                <span className="flex-shrink mx-3 text-[9px] font-mono text-on-surface-variant uppercase bg-surface px-1">OR REAL GOOGLE AUTH</span>
                <div className="flex-grow border-t border-primary-container/20"></div>
              </div>

              <button 
                onClick={handleSignIn}
                className="w-full bg-black hover:bg-surface-container text-primary-container font-sans text-[11px] py-2 uppercase border border-primary-container/45 flex items-center justify-center gap-2 cursor-pointer"
              >
                Sign in with Google Link
              </button>
            </div>
          </div>

          <div className="text-center text-[10px] text-on-surface-variant">
            <span>SECURE CRYPTO STORAGE CHANNELS CONNECTED 🛰️</span>
          </div>

        </div>
      </div>
    );
  }

  // 2. MAIN SYSTEM LAYOUT (Authenticated Section)
  return (
    <div className="min-h-screen bg-[#131313] text-on-background relative flex flex-col font-sans pb-24 select-none retro-grid">
      
      {/* Top Application Header bar */}
      <header className="sticky top-0 z-40 bg-[#1c1b1b] border-b-4 border-primary-container p-4 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-2">
          {/* User Profile Logo thumbnail or default heart */}
          {user.photoURL ? (
            <img 
              src={user.photoURL} 
              alt="Avatar" 
              className="w-10 h-10 border-2 border-primary-container shadow-sm object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-10 h-10 border-2 border-primary-container bg-black flex items-center justify-center">
              <Heart className="w-5 h-5 text-[#ff525f] fill-[#ff525f]" />
            </div>
          )}
          
          <div className="leading-tight">
            <h1 className="font-mono text-sm font-extrabold text-primary-container tracking-tight uppercase line-clamp-1">
              {user.displayName || "Warrior_User"}
            </h1>
            <span className="font-mono text-[9px] text-on-surface-variant font-bold tracking-wider uppercase block">
              STATUS: HP_REPLENISHED
            </span>
          </div>
        </div>

        {/* LVL Marker & Disconnect log button */}
        <div className="flex items-center gap-2">
          <div className="bg-surface-container-high border-2 border-[#ff525f] px-2 py-0.5 text-[#ff525f] font-mono text-[10px] uppercase font-bold shadow-[2px_2px_0px_#131313]">
            LVL 99
          </div>
          <button 
            onClick={handleSignOut}
            className="p-1 px-1.5 border-2 border-[#ff525f] text-[#ff525f] hover:bg-[#ff525f] hover:text-black transition-colors"
            title="Log Out Auth Key"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main workspace container canvas */}
      <main className="flex-grow p-4 max-w-lg mx-auto w-full">
        {activeTab === "dashboard" && <DashboardView />}
        {activeTab === "aidog" && <AIDogView />}
        {activeTab === "advice" && <AdviceHubView />}
      </main>

      {/* Bottom navbar navigation controller */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

    </div>
  );
}
