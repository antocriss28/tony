import React, { useState } from "react";
import { 
  Heart, 
  Play, 
  Trash2, 
  RefreshCw, 
  Sparkles,
  Search,
  Zap,
  Compass
} from "lucide-react";

export default function AdviceHubView() {
  // Screenshot Analyzer States
  const [screenshotTranscript, setScreenshotTranscript] = useState("");
  const [analyzerLogs, setAnalyzerLogs] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  // Quest Planner States
  const [questType, setQuestType] = useState<"Date Night" | "Anniversary" | "Quick Vibe Restore">("Date Night");
  const [vibePreference, setVibePreference] = useState("Cozy Retro Arcade");
  const [energyRequired, setEnergyRequired] = useState("Medium");
  const [questResult, setQuestResult] = useState<string | null>(null);
  const [generatingQuest, setGeneratingQuest] = useState(false);

  // Green/Red Light Simulator States
  const [situationText, setSituationText] = useState("");
  const [vibeIntensity, setVibeIntensity] = useState(7);
  const [simulationResult, setSimulationResult] = useState<string | null>(null);
  const [simulating, setSimulating] = useState(false);

  // Trigger Screenshot Transcript Analysis
  const runScreenshotAnalysis = async () => {
    if (!screenshotTranscript.trim()) return;
    setAnalyzing(true);
    setAnalyzerLogs(null);

    try {
      const response = await fetch("/api/analyze-screenshot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ textDescription: screenshotTranscript })
      });

      if (!response.ok) {
        throw new Error("Analyzer satellite offline");
      }

      const data = await response.json();
      setAnalyzerLogs(data.analysis);
    } catch (err: any) {
      console.error("Screenshot analyzer error:", err);
      setAnalyzerLogs(`🚨 [CRITICAL SHIELD SYSTEM MALFUNCTION]: ${err.message}`);
    } finally {
      setAnalyzing(false);
    }
  };

  // Generate Procedural Quest Item
  const runQuestPlanner = async (type: "Date Night" | "Anniversary" | "Quick Vibe Restore", customVibe: string) => {
    setQuestType(type);
    setVibePreference(customVibe);
    setGeneratingQuest(true);
    setQuestResult(null);

    // Scroll to section
    document.getElementById("quest-results-dock")?.scrollIntoView({ behavior: "smooth" });

    try {
      const response = await fetch("/api/quest-planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questType: type,
          vibe: customVibe,
          energyLevel: energyRequired
        })
      });

      if (!response.ok) {
        throw new Error("Quest engine misfire");
      }

      const data = await response.json();
      setQuestResult(data.quest);
    } catch (err: any) {
      console.error("Quest Planner error:", err);
      setQuestResult(`🚨 [QUEST ENGINE FAILURE]: Could not load quest details. ${err.message}`);
    } finally {
      setGeneratingQuest(false);
    }
  };

  // Run Green/Red Light Simulation
  const runSimulator = async () => {
    if (!situationText.trim()) return;
    setSimulating(true);
    setSimulationResult(null);

    try {
      const response = await fetch("/api/green-light-simulator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          situation: situationText,
          vibeIntensity: vibeIntensity
        })
      });

      if (!response.ok) {
        throw new Error("Simulator core disconnected");
      }

      const data = await response.json();
      setSimulationResult(data.result);
    } catch (err: any) {
      console.error("Simulation error:", err);
      setSimulationResult(`❌ [ERROR]: Simulation crashed. ${err.message}`);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Title hub description */}
      <div className="border-b-2 border-primary-container/20 pb-4">
        <h1 className="font-mono text-xl font-bold uppercase text-primary-container flex items-center gap-2">
          <Heart className="w-6 h-6 text-primary-container fill-primary-container/20" />
          Advice Hub
        </h1>
        <p className="text-xs font-sans text-on-surface-variant leading-relaxed mt-2">
          Your tactical offline terminal for romantic logistics, study quests, or social logistics. Analyze conversation screenshots, generate cozy date night procedurals, and simulate encounter variables.
        </p>
      </div>

      {/* 1. SCREENSHOT TRANSCRIPT ANALYZER */}
      <section className="pixel-card p-4 bg-surface text-on-surface">
        <div className="bg-primary-container text-black font-mono text-xs uppercase font-bold p-1 px-2.5 mb-3 select-none flex justify-between items-center">
          <span>SCREENSHOT_ANALYZER.EXE</span>
          <span className="text-[9px] opacity-60">PRO BETA V1.0</span>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-sans text-on-surface-variant leading-tight">
            Input or paste text content from chat screenshots or operational logs here to break down the user's secret sentiment subtext:
          </p>

          <textarea 
            value={screenshotTranscript}
            onChange={(e) => setScreenshotTranscript(e.target.value)}
            placeholder="Type or paste conversation log here... (e.g., 'He responded with k and no hearts after I asked if he wanted taco dinner. What is his subtext aggro level?')"
            className="w-full h-24 bg-black border border-primary-container/30 px-2 py-1.5 font-mono text-xs text-primary-container focus:outline-none focus:ring-1 focus:ring-primary-container"
          />

          <div className="flex gap-2">
            <button 
              onClick={() => setScreenshotTranscript("")}
              className="px-3 border border-outline-variant text-on-surface-variant hover:text-white font-mono text-xs uppercase transition-colors"
              title="Clear entry"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button 
              onClick={runScreenshotAnalysis}
              disabled={analyzing || !screenshotTranscript.trim()}
              className="flex-grow bg-primary-container text-black font-semibold font-mono text-xs py-2 uppercase border border-black hover:bg-white transition-all flex items-center justify-center gap-1.5"
            >
              {analyzing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ANALYZING TRANSACT FEED...
                </>
              ) : (
                <>
                  <Search className="w-3.5 h-3.5" />
                  ANALYZE SUBTEXT SENTIMENT
                </>
              )}
            </button>
          </div>

          {/* Results display panel */}
          {analyzerLogs && (
            <div className="mt-3 bg-black/85 p-3 border border-primary-container/50 font-mono text-xs leading-relaxed max-h-64 overflow-y-auto">
              <div className="text-primary-container uppercase text-[9px] tracking-widest font-extrabold mb-1 pb-1 border-b border-primary-container/20 flex items-center gap-1">
                <Zap className="w-3 h-3 text-primary-container fill-primary-container" />
                DEBRY_OUTPUT_FEED:
              </div>
              <p className="whitespace-pre-wrap text-primary font-medium">{analyzerLogs}</p>
            </div>
          )}
        </div>
      </section>

      {/* 2. DATE NIGHT GENERATORS */}
      <section className="pixel-card p-4 bg-surface text-on-surface">
        <h2 className="font-mono text-primary-container text-sm font-bold uppercase tracking-wider mb-3 flex items-center gap-1">
          <Compass className="w-4 h-4 text-primary-container" />
          Romantic helper generator
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <button 
            onClick={() => runQuestPlanner("Anniversary", "Gamer Arcade & Neapolitan Pizza")}
            disabled={generatingQuest}
            className="p-3 bg-[#ff525f]/15 hover:bg-[#ff525f]/25 border-2 border-[#ff525f] text-[#ff525f] text-left transition-all hover:scale-[1.02]"
            style={{ boxShadow: "3px 3px 0 0 #131313" }}
          >
            <div className="font-mono text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff525f] animate-pulse"></span>
              Anniversary Planner
            </div>
            <p className="text-[10px] font-sans text-on-surface-variant line-clamp-2">
              Generate co-op tactics & procedural checklist for mission success.
            </p>
          </button>

          <button 
            onClick={() => runQuestPlanner("Date Night", "Candlelit Pixel Movie & Ramen")}
            disabled={generatingQuest}
            className="p-3 bg-primary-container/10 hover:bg-primary-container/20 border-2 border-primary-container text-primary-container text-left transition-all hover:scale-[1.02]"
            style={{ boxShadow: "3px 3px 0 0 #131313" }}
          >
            <div className="font-mono text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-primary-container"></span>
              Date Night Gen
            </div>
            <p className="text-[10px] font-sans text-on-surface-variant line-clamp-2">
              Generate dynamic co-op evening maps with custom stats.
            </p>
          </button>
        </div>

        {/* Quest generation preference controller */}
        <div className="bg-black/40 p-2.5 border border-primary-container/20 flex flex-wrap gap-2 items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-on-surface-variant uppercase">Required Stamina:</span>
            <select 
              value={energyRequired} 
              onChange={(e) => setEnergyRequired(e.target.value)}
              className="bg-surface border border-primary-container/30 text-primary-container font-bold text-[11px] p-0.5 rounded focus:outline-none"
            >
              <option value="Low">LOW Energy</option>
              <option value="Medium">MEDIUM Energy</option>
              <option value="High">HIGH Stamina</option>
            </select>
          </div>
          <span className="text-[10px] text-primary-container/60 truncate max-w-full">
            *PROC LEVEL GENERATED BY GEMINI
          </span>
        </div>

        {/* Quest Results Display */}
        <div id="quest-results-dock">
          {questResult && (
            <div className="mt-4 bg-black p-4 border border-primary-container leading-relaxed">
              <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-primary-container/25 font-mono text-[10px]">
                <span className="text-primary-container font-extrabold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-primary-container animate-pulse" />
                  QUEST SCHED_LOADOUT.TXT
                </span>
                <span className="text-on-surface-variant font-bold uppercase">READY</span>
              </div>
              <div className="whitespace-pre-wrap font-mono text-xs text-primary leading-relaxed">
                {questResult}
              </div>
            </div>
          )}
          {generatingQuest && (
            <div className="mt-4 bg-black p-4 border border-dashed border-primary-container text-center flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-primary-container" />
              <span className="font-mono text-xs text-primary-container uppercase cursor-blink">ROLLING RANDOM QUEST VARIABLES...</span>
            </div>
          )}
        </div>
      </section>

      {/* 3. GREEN / RED LIGHT SIMULATOR */}
      <section className="pixel-card p-4 bg-surface text-on-surface">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h2 className="font-mono text-primary-container text-sm font-bold uppercase tracking-wider">
              Simulator: Green/Red Light
            </h2>
            <p className="text-[10px] text-[#ff525f] uppercase font-mono tracking-widest font-bold">
              [EXPERIMENTAL LAB]
            </p>
          </div>
          <span className="text-[10px] bg-[#ff525f]/15 text-[#ff525f] border border-[#ff525f]/30 px-1.5 py-0.5 font-bold font-mono">
            VIBE DIAGNOSTIC
          </span>
        </div>

        <p className="text-xs font-sans text-on-surface-variant leading-tight mb-3">
          Input an active situational scenario (e.g., how they acted or replied) and verify if the behavioral parameters are safe or aggregate threat matrices:
        </p>

        <div className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] text-on-surface-variant uppercase mb-1">TARGET_SITUATION</label>
            <textarea 
              value={situationText}
              onChange={(e) => setSituationText(e.target.value)}
              placeholder="Input behavior variables (e.g. 'Flipped the conversation to talk about her ex when I asked how her exam went...')"
              className="w-full h-16 bg-black border border-primary-container/30 px-2 py-1.5 font-mono text-xs text-primary-container focus:outline-none focus:ring-1 focus:ring-primary-container"
            />
          </div>

          <div>
            <div className="flex justify-between items-baseline mb-1">
              <label className="font-mono text-[10px] text-on-surface-variant uppercase">Vibe Intensity: Coefficient</label>
              <span className="font-mono text-xs font-bold text-[#ff525f]">0{vibeIntensity}</span>
            </div>
            
            {/* Slider range */}
            <input 
              type="range" 
              min={1} 
              max={10} 
              value={vibeIntensity}
              onChange={(e) => setVibeIntensity(parseInt(e.target.value))}
              className="w-full h-3 bg-black border border-primary-container/30 appearance-none outline-none accent-primary-container"
            />
          </div>

          <button 
            type="button"
            onClick={runSimulator}
            disabled={simulating || !situationText.trim()}
            className="w-full bg-[#ff525f] text-black font-semibold font-mono text-xs py-2.5 uppercase border border-black hover:bg-white transition-all flex items-center justify-center gap-1.5"
            style={{
              boxShadow: "3px 3px 0 0 rgba(0,0,0,1)"
            }}
          >
            {simulating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                BOOTING SIMULATOR ARRAYS...
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 font-bold fill-black" />
                RUN SITUATION SIMULATOR
              </>
            )}
          </button>

          {/* Render Simulation output results */}
          {simulationResult && (
            <div className="mt-3 bg-black/90 p-4 border border-[#ff525f]/50">
              <div className="font-mono text-[10px] text-[#ff525f] font-bold border-b border-[#ff525f]/20 pb-1 mb-2">
                &gt;&gt; CALC_SIMULATION_RESULT_TRACE:
              </div>
              <div className="font-mono text-xs text-on-surface leading-relaxed whitespace-pre-wrap">
                {simulationResult}
              </div>
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
