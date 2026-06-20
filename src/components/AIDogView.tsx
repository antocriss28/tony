import React, { useState, useEffect, useRef } from "react";
import { Send, Sparkles, Heart, AlertTriangle, Coffee, RefreshCw } from "lucide-react";
import { db, auth, collection, doc, addDoc, query, orderBy, onSnapshot } from "../lib/firebase";
import { ChatMessage } from "../types";

export default function AIDogView() {
  const user = auth.currentUser;
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isProMode, setIsProMode] = useState(false);
  const [sending, setSending] = useState(false);
  
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Load chat history from Firestore
  useEffect(() => {
    if (!user) return;

    const messagesRef = collection(db, "users", user.uid, "messages");
    const q = query(messagesRef, orderBy("timestamp", "asc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched: ChatMessage[] = [];
      snapshot.forEach((docSnap) => {
        fetched.push({ id: docSnap.id, ...docSnap.data() } as ChatMessage);
      });
      
      if (fetched.length === 0) {
        // Build seed greeting message
        const welcomeMessage: ChatMessage = {
          id: "welcome",
          role: "model",
          text: "Hello user. I am SYSTEM.DOG, your tactical wellness companion. Woof! 🐾 How is your core stability today?",
          timestamp: new Date().toISOString(),
          isPro: false
        };
        setMessages([welcomeMessage]);
      } else {
        setMessages(fetched);
      }
    });

    return () => unsubscribe();
  }, [user]);

  // Auto-scroll logic
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle message sending
  const sendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || !user || sending) return;

    setSending(true);
    setInputText("");

    const userMsg: Omit<ChatMessage, "id"> = {
      role: "user",
      text: textToSend,
      timestamp: new Date().toISOString(),
      isPro: isProMode
    };

    try {
      // 1. Add user message to Firestore (persists history beautifully!)
      const userMessageRef = collection(db, "users", user.uid, "messages");
      await addDoc(userMessageRef, userMsg);

      // 2. Simulate typing latency for immersive retro game feel
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // 3. Procure a beautiful dynamic simulated response based on user keywords
      const promptLower = textToSend.toLowerCase();
      let replyText = "";

      const offlineWaterPhrases = [
        "HYDRATION LEVEL BOOST! 💧 *slurp slurp* I've registered +10 HP to your internal fluid reservoirs. Drink up, team leader! *wag*",
        "*offering vintage water potion* Core processors require liquid coolant down at these atmospheric variables! Recovered +12 Stamina! 🥤",
        "STAMINA DETECTED! Hydration item consumed successfully. Proceed with tactical exploration of your daily tasks. Woof! *happy panting*"
      ];

      const offlineBreakPhrases = [
        "TACTICAL BREAK SECURED! ☕ Please initiate the STAND_UP protocol. Walk precisely 15 paces, rotate your ocular sensors, and allow core temperature to drop. HP +15!",
        "Stamina Recovery Quest activated! Step away from the glowing battle CRT monitor for 5 minutes. SYSTEM.DOG recommends petting a real dog or stretching paws. 🐾",
        "COOLDOWN PROTOCOL ENGAGED! Let's do a 60-second breathing loop together. *inhale... exhale...* Dynamic shield capacity restored! 🛡️"
      ];

      const offlineEmergencyPhrases = [
        "🚨 [CRITICAL EMERGENCY ALERT] 🚨\nTACTICAL DEBRIEF ACTIVE:\n- Burnout threat level: 95/100.\n- Recommended Strategy: Drop all non-essential quest items IMMEDIATELY.\n- Active Buff: Underdog Protection Shield deployed. It is completely okay to pause today, Commander. Rest is an active RPG tactic! Woof.",
        "⚠️ [OVERHEATING WARNING]\nThy heart systems are running hot, companion. Initiate Immediate Emergency Checkpoint Save. Close eyes for 120 seconds. Drink dynamic liquid potions. SYSTEM.DOG is guarding your campsite. *safe corgi snore*"
      ];

      const offlineProPhrases = [
        "[ENHANCED DATA ANALYTIC ACTIVE] 🤖\n- SOCIAL MATRIX ANALYSIS: Optimal tactic is to reply with cozy energy to decrease threat coefficients.\n- STATS DECONSTRUCT: Social status is stable, but mental battery indicators are blinking yellow.\n- LOG RECOGNITION: Target environment categorized as HIGH PRIORITY. Adjust posture for +5 Agility.",
        "[ENHANCED ANALYTICAL RUNTIME] 🔍\n- GLITCH METRICS: 0% disruption detected.\n- TACTICAL ASSESSMENT: Self-cooperation rates are surging. Continue logging sleep cycles in the SAVE CHECKPOINT to unlock tactical achievements."
      ];

      const offlineDefaultPhrases = [
        "Awaiting target prompt input metrics. Woof! 🐾 Let's keep our HP stats green today by keeping positive vibes. Log your status changes regularly!",
        "Dynamic tail-wag sequence initiated! *happy wag* Your mental stamina is very important to this team. How else can SYSTEM.DOG assist you on your quest?",
        "Log committed! ⚔️ Remember, logging sleep cycles and daily mood updates keeps your HARDCORE HEART level maxed out. Stay safe, warrior!",
        "Bark! 🐶 I detected high levels of coolness in your input. Let's conquer today's schedule together!"
      ];

      if (promptLower.includes("water") || promptLower.includes("drink") || promptLower.includes("taco") || promptLower.includes("potion")) {
        replyText = offlineWaterPhrases[Math.floor(Math.random() * offlineWaterPhrases.length)];
      } else if (promptLower.includes("break") || promptLower.includes("rest") || promptLower.includes("stamina") || promptLower.includes("stretching") || promptLower.includes("cooldown")) {
        replyText = offlineBreakPhrases[Math.floor(Math.random() * offlineBreakPhrases.length)];
      } else if (promptLower.includes("emergency") || promptLower.includes("burnout") || promptLower.includes("critical") || promptLower.includes("stressed") || promptLower.includes("sad")) {
        replyText = offlineEmergencyPhrases[Math.floor(Math.random() * offlineEmergencyPhrases.length)];
      } else if (isProMode) {
        replyText = offlineProPhrases[Math.floor(Math.random() * offlineProPhrases.length)];
      } else {
        replyText = offlineDefaultPhrases[Math.floor(Math.random() * offlineDefaultPhrases.length)];
      }

      // Add SYSTEM.DOG response to Firestore (so it syncs to visual client history!)
      const modelMsg: Omit<ChatMessage, "id"> = {
        role: "model",
        text: replyText,
        timestamp: new Date().toISOString(),
        isPro: isProMode
      };
      await addDoc(userMessageRef, modelMsg);

    } catch (err: any) {
      console.error("Local chat simulation database write failure:", err);
      // Absolute direct state fallback in case of Firestore permissions/network glitch
      setMessages(prev => [
        ...prev,
        {
          id: "err_" + Date.now(),
          role: "model",
          text: `🐾 [LOCAL COMPANION]: Simulated loop offline. Woof! Make sure you are signed in.`,
          timestamp: new Date().toISOString(),
          isPro: isProMode
        }
      ]);
    } finally {
      setSending(false);
    }
  };

  // Submit via Enter
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputText);
  };

  // Preset Buttons Handlers
  const handleQuickBreak = () => {
    sendMessage("Propose a quick procedural break activity to restore +15 Max Stamina.");
  };

  const handleImmediateSupport = () => {
    sendMessage("EMERGENCY PROTOCOL! I am feeling completely burnt out and HP is critical. Give me a diagnostic debrief.");
  };

  // Dog Avatar asset link from instructions
  const dogAvatarUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuDPwIPB5mMMqLiHBkKpCGXV_Fu8OI4llmW9H4BQXoZbywwl1NDzdBo-_K5R-5mSqf1R1CowG9s4C_-V0WsYgEDIMS_8pKPcZrc7cm5tNdQaz0O3ARe7fc03EET-pxrQN2a0YOtea21-kcTUwOM41qXETy81WvB5mzOclwSOYefR5Ql29aKL1z9EZ8BSLvSCsXOCmuG3Aquus0nb-lFoxMFz10AneyEE8630YCCn0Rt8NpqnNzAncPfUHyS_ncEVcLLJHOKU9__OygrJ";

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] text-on-background relative">
      
      {/* Companion status card */}
      <div 
        className={`bg-surface p-3 border-2 transition-all duration-300 flex items-center gap-3 ${
          isProMode 
            ? "border-primary-container shadow-[0_0_12px_rgba(57,255,20,0.6)]" 
            : "border-primary-container shadow-[4px_4px_0px_0px_#131313]"
        }`}
      >
        <div className="relative w-20 h-20 bg-black border-2 border-primary-container p-0.5 max-xs:w-16 max-xs:h-16">
          <img 
            alt="AI Dog Avatar" 
            className="w-full h-full object-cover pixelated" 
            src={dogAvatarUrl}
          />
          <div className="absolute -bottom-1 right-0 bg-primary-container text-black font-mono text-[9px] px-1 font-bold">
            ONLINE
          </div>
        </div>

        <div className="flex-grow">
          <div className="flex justify-between items-center">
            <h2 className="font-mono text-primary-container text-sm font-bold">SYSTEM.DOG</h2>
            
            {/* Pro Mode toggle */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className={`font-mono text-[10px] uppercase font-bold transition-colors ${isProMode ? "text-primary-container" : "text-on-surface-variant opacity-60"}`}>
                PRO MODE
              </span>
              <button 
                onClick={() => setIsProMode(!isProMode)}
                className={`w-10 h-5 border-2 transition-colors relative ${
                  isProMode ? "bg-primary-container/20 border-primary-container" : "bg-black border-on-surface-variant"
                }`}
              >
                <div 
                  className={`absolute top-0.5 w-3.5 h-3.5 transition-all ${
                    isProMode ? "left-[20px] bg-primary-container shadow-[0_0_4px_#39ff14]" : "left-0.5 bg-on-surface-variant"
                  }`} 
                />
              </button>
            </div>
          </div>
          <div className="text-xs font-sans text-on-surface-variant italic mt-1 line-clamp-1">
            "Awaiting input sequence... Woof."
          </div>
          
          {/* Status Bar */}
          <div className="mt-2 h-3.5 w-full bg-black border border-outline-variant flex gap-0.5 p-0.5">
            <div className={`h-full flex-grow ${isProMode ? "bg-primary-container" : "bg-primary-container/70"}`}></div>
            <div className={`h-full flex-grow ${isProMode ? "bg-primary-container" : "bg-primary-container/70"}`}></div>
            <div className={`h-full flex-grow ${isProMode ? "bg-primary-container" : "bg-primary-container/70"}`}></div>
            <div className={`h-full flex-grow ${isProMode ? "bg-primary-container" : "bg-primary-container/20"}`}></div>
            <div className={`h-full flex-grow ${isProMode ? "bg-primary-container" : "bg-primary-container/10"}`}></div>
          </div>
        </div>
      </div>

      {/* Chat scroll workspace viewport */}
      <div className="flex-grow overflow-y-auto py-4 space-y-4 pr-1 mt-4">
        {messages.map((msg, index) => {
          const isUser = msg.role === "user";
          
          return (
            <div 
              key={msg.id || index} 
              className={`flex flex-col max-w-[85%] ${
                isUser ? "self-end items-end ml-auto" : "self-start items-start"
              }`}
            >
              <div 
                className={`p-3 border-2 font-mono text-xs leading-relaxed ${
                  isUser 
                    ? "bg-primary-container text-black border-black shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)]" 
                    : "bg-surface text-on-surface border-primary-container shadow-[4px_4px_0px_0px_rgba(0,0,0,0.7)]"
                }`}
                style={{
                  boxShadow: isUser ? "3px 3px 0px 0px rgba(0,0,0,1)" : "4px 4px 0px 0px rgba(57,255,20,0.15)"
                }}
              >
                {/* Optional Enhanced PRO mark */}
                {msg.isPro && !isUser && (
                  <div className="font-bold text-[#ff525f] text-[9px] uppercase tracking-widest mb-1.5 flex items-center gap-0.5 border-b border-[#ff525f]/15 pb-0.5">
                    <Sparkles className="w-3 h-3 text-[#ff525f]" />
                    ADVANCED SENTIMENT DATA
                  </div>
                )}
                
                <p className="whitespace-pre-wrap">{msg.text}</p>
              </div>
              
              <span className="text-[9px] font-mono mt-1 text-on-surface-variant opacity-75 px-1 uppercase tracking-wider">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        })}
        {sending && (
          <div className="self-start flex flex-col items-start max-w-[85%]">
            <div className="p-3 border-2 bg-surface text-primary-container border-primary-container shadow-md flex items-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-primary-container" />
              <span className="font-mono text-xs uppercase tracking-widest cursor-blink">Companion thinking...</span>
            </div>
          </div>
        )}
        <div ref={chatBottomRef} />
      </div>

      {/* Floating Action Quick buttons of tactical life protocols */}
      <div className="mt-auto pt-2 bg-background z-10">
        <div className="flex gap-2 mb-3">
          <button 
            type="button"
            onClick={handleQuickBreak}
            className="flex-grow bg-surface border border-primary-container/20 hover:border-primary-container text-on-surface hover:text-primary-container p-2 font-mono text-[10px] font-bold uppercase transition-all active:translate-y-0.5 flex items-center justify-center gap-1.5"
            title="Take dynamic pause quest"
          >
            <Coffee className="w-3.5 h-3.5 text-primary-container" />
            QUICK BREAK
          </button>
          <button 
            type="button"
            onClick={handleImmediateSupport}
            className="flex-grow bg-[#ff525f] text-black hover:bg-white p-2 font-mono text-[10px] font-bold uppercase transition-all shadow-[2px_2px_0px_#131313] active:translate-y-0.5 flex items-center justify-center gap-1.5"
            title="Immediate HP recovery advice"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-black" />
            IMMEDIATE SUPPORT
          </button>
        </div>

        {/* Input Text Form */}
        <form onSubmit={handleSubmit} className="flex gap-2 items-center bg-black/60 border-2 border-primary-container p-1 rounded-none mb-2">
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={sending}
            placeholder="Type transmission..."
            className="flex-grow bg-transparent border-0 ring-0 focus:outline-none focus:ring-0 px-2 py-1 font-mono text-xs text-on-surface uppercase placeholder:opacity-25"
          />
          <div className="w-1.5 h-3.5 bg-primary-container cursor-blink"></div>
          <button 
            type="submit"
            disabled={!inputText.trim() || sending}
            className="bg-primary-container text-black p-1.5 hover:bg-white active:scale-90 transition-transform cursor-pointer"
          >
            <Send className="w-4 h-4 font-bold" />
          </button>
        </form>
      </div>
    </div>
  );
}
