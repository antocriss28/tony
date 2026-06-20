import React, { useState, useEffect } from "react";
import { 
  Heart, 
  Moon, 
  MessageSquare, 
  Send, 
  Plus, 
  ThumbsUp, 
  Pin, 
  Bolt, 
  Eye, 
  User, 
  Smile, 
  Clock, 
  X,
  PlusCircle,
  TrendingUp,
  Award
} from "lucide-react";
import { 
  db, 
  auth, 
  collection, 
  addDoc, 
  setDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  updateDoc 
} from "../lib/firebase";
import { DailyCheckin, SleepLog, BulletinPost } from "../types";

export default function DashboardView() {
  const user = auth.currentUser;
  
  // Mood / Daily Check-in States
  const [currentCheckin, setCurrentCheckin] = useState<DailyCheckin | null>(null);
  const [savingCheckin, setSavingCheckin] = useState(false);

  // Sleep States
  const [sleepHours, setSleepHours] = useState<number>(7.4);
  const [moonPhase, setMoonPhase] = useState<string>("Waxing Gibbous");
  const [savingSleep, setSavingSleep] = useState(false);

  // Bulletin Board States
  const [posts, setPosts] = useState<BulletinPost[]>([]);
  const [newPostText, setNewPostText] = useState("");
  const [newPostColor, setNewPostColor] = useState<"green" | "pink" | "gray" | "yellow">("green");
  const [isNewPostOpen, setIsNewPostOpen] = useState(false);
  const [posting, setPosting] = useState(false);

  // Load daily check-in (today's check-in)
  useEffect(() => {
    if (!user) return;
    
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    const checkinsRef = collection(db, "checkins");
    const q = query(
      checkinsRef, 
      where("userId", "==", user.uid),
      orderBy("timestamp", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const latest = snapshot.docs[0].data() as DailyCheckin;
        // Verify if it is indeed today
        const latestDate = latest.timestamp.split("T")[0];
        if (latestDate === today) {
          setCurrentCheckin({ id: snapshot.docs[0].id, ...latest });
          return;
        }
      }
      setCurrentCheckin(null);
    });

    return () => unsubscribe();
  }, [user]);

  // Load Bulletin posts (real-time sync)
  useEffect(() => {
    const postsRef = collection(db, "posts");
    const q = query(postsRef, orderBy("timestamp", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched: BulletinPost[] = [];
      snapshot.forEach((docSnap) => {
        fetched.push({ id: docSnap.id, ...docSnap.data() } as BulletinPost);
      });
      setPosts(fetched);
    });

    return () => unsubscribe();
  }, []);

  // Save / Select Mood Check-in
  const selectMood = async (level: number) => {
    if (!user) return;
    setSavingCheckin(true);

    const moodTexts = [
      "CRITICAL LOW - NEED REPAIR 💔",
      "STAMINA DEPLETED ⚠️",
      "EQUILIBRIUM REACHED ⚖️",
      "OVERCLOCKED ENERGY ⚡",
      "GOD MODE ENGAGED 🔥"
    ];

    const todayDateStr = new Date().toISOString().split("T")[0];
    const checkinId = currentCheckin?.id || `${user.uid}_${todayDateStr}`;

    const checkinData: DailyCheckin = {
      userId: user.uid,
      moodLevel: level,
      statusText: moodTexts[level - 1],
      timestamp: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, "checkins", checkinId), checkinData);
    } catch (e) {
      console.error("Error saving checkin:", e);
    } finally {
      setSavingCheckin(false);
    }
  };

  // Adjust Sleep Hours
  const adjustSleep = (amount: number) => {
    setSleepHours(prev => {
      const val = parseFloat((prev + amount).toFixed(1));
      const bounded = Math.max(0, Math.min(12, val));
      // Procedurally change moon phase based on sleep length for retro game feel
      if (bounded < 4) setMoonPhase("New Moon");
      else if (bounded < 6) setMoonPhase("Waxing Crescent");
      else if (bounded < 8) setMoonPhase("Waxing Gibbous");
      else if (bounded < 10) setMoonPhase("Full Moon");
      else setMoonPhase("Super Moon 🌟");
      return bounded;
    });
  };

  // Record/Log Sleep to Firebase
  const logSleepSession = async () => {
    if (!user) return;
    setSavingSleep(true);
    try {
      await addDoc(collection(db, "sleeplogs"), {
        userId: user.uid,
        sleepHours: sleepHours,
        rechargePercentage: Math.round((sleepHours / 8) * 100),
        moonPhase: moonPhase,
        timestamp: new Date().toISOString()
      } as SleepLog);
      
      // Visual pulse response
      const element = document.getElementById("sleep-display-panel");
      if (element) {
        element.classList.add("pixel-shadow-primary");
        setTimeout(() => element.classList.remove("pixel-shadow-primary"), 500);
      }
    } catch (err) {
      console.error("Error logging sleep session:", err);
    } finally {
      setSavingSleep(false);
    }
  };

  // Create bulletin board post
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim() || !user) return;

    setPosting(true);
    try {
      await addDoc(collection(db, "posts"), {
        authorId: user.uid,
        authorName: user.displayName || "PixelWarrior",
        authorPhotoURL: user.photoURL || "",
        content: newPostText,
        colorTheme: newPostColor,
        likesCount: 0,
        likedBy: [],
        timestamp: new Date().toISOString()
      } as BulletinPost);
      
      setNewPostText("");
      setIsNewPostOpen(false);
    } catch (err) {
      console.error("Error creating memo post:", err);
    } finally {
      setPosting(false);
    }
  };

  // Like Bulletin post
  const handleLikePost = async (postId: string, currentLikedBy: string[] = [], currentLikes: number) => {
    if (!user) return;
    const postRef = doc(db, "posts", postId);
    const hasLiked = currentLikedBy.includes(user.uid);
    
    let updatedLikes = currentLikes;
    let updatedLikedBy = [...currentLikedBy];

    if (hasLiked) {
      updatedLikes = Math.max(0, updatedLikes - 1);
      updatedLikedBy = updatedLikedBy.filter(uid => uid !== user.uid);
    } else {
      updatedLikes += 1;
      updatedLikedBy.push(user.uid);
    }

    try {
      await updateDoc(postRef, {
        likesCount: updatedLikes,
        likedBy: updatedLikedBy
      });
    } catch (err) {
      console.error("Error liking post:", err);
    }
  };

  // Build the 10 progress segments
  const activeSegments = Math.round(Math.min(10, (sleepHours / 10) * 10));

  return (
    <div className="space-y-6">
      
      {/* 1. DAILY CHECK-IN WIDGET */}
      <section className="pixel-card p-4 shadow-md bg-surface text-on-surface">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-mono text-primary-container text-base uppercase font-bold tracking-wider flex items-center gap-1.5">
            <Heart className="w-5 h-5 text-secondary-container fill-secondary-container animate-pulse" />
            Daily Check-in
          </h2>
          <span className="text-[10px] font-mono text-on-surface-variant bg-surface-container-lowest border border-primary-container/20 px-2 py-0.5">
            QUEST ACTIVE
          </span>
        </div>
        
        <p className="text-sm font-sans text-on-surface-variant mb-4">
          How is your core heart wellness level today, traveler? Select level:
        </p>

        {/* 5 Selectable RPG Hearts */}
        <div className="flex justify-between items-center bg-black/45 p-3 border-2 border-primary-container/25 rounded-none mb-4">
          {[1, 2, 3, 4, 5].map((level) => {
            const isFilled = currentCheckin 
              ? level <= currentCheckin.moodLevel 
              : level <= 3; // default filled up to equilibrium
            
            return (
              <button 
                key={level} 
                onClick={() => selectMood(level)} 
                disabled={savingCheckin}
                className="heart-btn p-2 hover:scale-110 active:scale-95 transition-transform"
                title={`Level ${level}`}
              >
                <Heart 
                  className={`w-10 h-10 transition-all ${
                    isFilled 
                      ? 'text-[#ff525f] fill-[#ff525f] drop-shadow-[0_0_8px_#ff525f]' 
                      : 'text-surface-container-highest opacity-40'
                  }`} 
                />
              </button>
            );
          })}
        </div>

        {/* Custom Terminal Cursor Output */}
        <div className="bg-black p-2 flex items-center gap-1.5 border border-primary-container/30">
          <span className="text-primary-container font-mono text-xs">&gt;</span>
          <span className="text-primary-container font-mono text-xs uppercase font-medium tracking-tight">
            {savingCheckin ? "SAVING LOG DATA..." : (currentCheckin ? `STATUS: ${currentCheckin.statusText}` : "STATUS: AWAITING USER BIOMETRICS...")}
          </span>
          <span className="w-2 h-3.5 bg-primary-container cursor-blink ml-auto"></span>
        </div>
      </section>

      {/* 2. SLEEP CYCLE LOGGER */}
      <section id="sleep-display-panel" className="pixel-card p-4 bg-surface text-on-surface transition-all duration-300">
        <div className="flex items-center gap-1.5 mb-4 border-b border-primary-container/10 pb-2">
          <Moon className="w-5 h-5 text-primary-container" />
          <h2 className="font-mono text-primary-container text-base uppercase font-bold tracking-wider">
            Sleep Log
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Controls & Hours Display */}
          <div className="space-y-4">
            <div className="flex justify-between items-baseline">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-mono font-bold text-primary">{sleepHours.toFixed(1)}</span>
                <span className="text-[10px] font-mono text-on-surface-variant font-bold">HOURS REST</span>
              </div>
              <span className="text-xs font-mono text-primary-container">{Math.round((sleepHours / 8) * 100)}%🔋</span>
            </div>

            {/* Custom 10-Cell Battery Grid */}
            <div className="grid grid-cols-10 gap-1.5">
              {Array.from({ length: 10 }).map((_, index) => {
                const filled = index < activeSegments;
                return (
                  <div 
                    key={index} 
                    className={`h-4 border border-primary-container transition-all ${
                      filled ? "bg-primary-container shadow-[0_0_4px_#39ff14]" : "bg-black/60"
                    }`}
                  />
                );
              })}
            </div>

            {/* Hours Adjustment Buttons */}
            <div className="flex gap-2">
              <button 
                onClick={() => adjustSleep(-0.5)} 
                className="flex-1 font-mono text-xs py-1.5 px-1 bg-surface-container-low border border-primary-container/30 text-on-surface font-bold hover:bg-primary-container/15 active:scale-95 transition-transform"
              >
                - 0.5H
              </button>
              <button 
                onClick={() => adjustSleep(0.5)} 
                className="flex-1 font-mono text-xs py-1.5 px-1 bg-surface-container-low border border-primary-container/30 text-on-surface font-bold hover:bg-primary-container/15 active:scale-95 transition-transform"
              >
                + 0.5H
              </button>
              <button 
                onClick={logSleepSession}
                disabled={savingSleep}
                className="flex-[2] font-mono text-xs py-1.5 px-2 bg-primary-container text-black font-bold border border-black hover:bg-white transition-colors uppercase flex items-center justify-center gap-1"
              >
                {savingSleep ? "SAVING..." : "COMMIT SAVE"}
              </button>
            </div>
          </div>

          {/* Graphical Moon Phase representation */}
          <div className="flex flex-col items-center justify-center bg-black/40 border border-primary-container/20 p-4 relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_#39ff14_0%,_transparent_70%)]"></div>
            
            {/* Dynamic CSS Pixelized Moon Sphere */}
            <div className="w-16 h-16 rounded-full border-2 border-primary-container bg-black relative flex items-center justify-center overflow-hidden">
              <div 
                className="absolute inset-y-0 right-0 w-8 bg-primary-container transition-all duration-300" 
                style={{
                  clipPath: sleepHours >= 8 ? 'none' : 'ellipse(50% 50% at 0% 50%)',
                  opacity: sleepHours < 4 ? 0 : 1,
                  boxShadow: 'inset -5px 0 10px #39ff14' 
                }}
              />
              <div className="absolute inset-0 bg-transparent shadow-[inset_-6px_-3px_0px_#39ff14] rounded-full"></div>
            </div>

            <span className="mt-3 font-mono text-[11px] font-bold text-primary-container uppercase tracking-widest text-center">
              {moonPhase}
            </span>
          </div>
        </div>
      </section>

      {/* 3. BULLETIN BOARD (SHARE THE LOVE) */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="font-mono text-primary-container text-base uppercase font-bold tracking-wider flex items-center gap-1.5">
            <MessageSquare className="w-5 h-5 text-primary-container" />
            Share logs / notes
          </h2>
          <button 
            onClick={() => setIsNewPostOpen(true)}
            className="bg-primary-container text-black font-mono text-xs font-bold px-3 py-1.5 border border-black hover:bg-white transition-colors uppercase flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            New Post
          </button>
        </div>

        {/* Create Post Dialog Modal overlay */}
        {isNewPostOpen && (
          <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4">
            <div className="pixel-card w-full max-w-sm p-5 bg-surface text-on-surface">
              <div className="flex justify-between items-center mb-4 border-b border-primary-container/20 pb-2">
                <span className="font-mono text-xs font-bold text-primary-container">SYSDEF: WRITE_MEMO.EXE</span>
                <button onClick={() => setIsNewPostOpen(false)} className="text-secondary-container hover:text-white p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreatePost} className="space-y-4">
                <div>
                  <label className="block font-mono text-[11px] text-on-surface-variant uppercase mb-1">Select card theme:</label>
                  <div className="flex gap-2">
                    <button 
                      type="button" 
                      onClick={() => setNewPostColor("green")} 
                      className={`h-6 flex-1 rounded border-2 ${newPostColor === "green" ? "border-primary-container" : "border-outline-variant"} bg-primary-container/10 text-primary-container font-mono text-[10px] uppercase font-bold`}
                    >
                      Neon
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setNewPostColor("pink")} 
                      className={`h-6 flex-1 rounded border-2 ${newPostColor === "pink" ? "border-[#ff525f]" : "border-outline-variant"} bg-[#ff525f]/10 text-[#ff525f] font-mono text-[10px] uppercase font-bold`}
                    >
                      Heart
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setNewPostColor("gray")} 
                      className={`h-6 flex-1 rounded border-2 ${newPostColor === "gray" ? "border-white" : "border-outline-variant"} bg-white/10 text-white font-mono text-[10px] uppercase font-bold`}
                    >
                      Obsidian
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setNewPostColor("yellow")} 
                      className={`h-6 flex-1 rounded border-2 ${newPostColor === "yellow" ? "border-amber-400" : "border-outline-variant"} bg-amber-400/10 text-amber-400 font-mono text-[10px] uppercase font-bold`}
                    >
                      Vibe
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-on-surface-variant uppercase mb-1">Enter heart-to-heart text:</label>
                  <textarea 
                    value={newPostText}
                    onChange={(e) => setNewPostText(e.target.value)}
                    maxLength={140}
                    placeholder="Remember to drink water, seek rest, save logs today..."
                    required
                    className="w-full h-24 bg-black border border-primary-container/30 px-2 py-1.5 font-sans text-sm focus:outline-none focus:ring-1 focus:ring-primary-container text-on-surface resize-none"
                  />
                  <div className="text-right text-[10px] font-mono text-on-surface-variant">
                    {newPostText.length}/140
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={posting || !newPostText.trim()}
                  className="w-full bg-primary-container text-black font-semibold font-mono text-xs py-2 uppercase border border-black hover:bg-white transition-all flex items-center justify-center gap-1"
                >
                  {posting ? "POSTING DATA..." : "BROADCAST LOG"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Log Posts Display (Scrollable or Grid) */}
        {posts.length === 0 ? (
          <div className="bg-surface-container p-6 text-center border-2 border-dashed border-primary-container/20">
            <span className="font-mono text-xs text-on-surface-variant">NO BROADCAST LOGS POSTED ON BOARD.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {posts.map((post) => {
              // Map post themes to styles
              let borderClass = "border-primary-container";
              let textClass = "text-primary-container";
              let bgClass = "bg-primary-container/5";
              let rawColorHex = "#39ff14";

              if (post.colorTheme === "pink") {
                borderClass = "border-[#ff525f]";
                textClass = "text-[#ff525f]";
                bgClass = "bg-[#ff525f]/5";
                rawColorHex = "#ff525f";
              } else if (post.colorTheme === "gray") {
                borderClass = "border-white";
                textClass = "text-white";
                bgClass = "bg-white/5";
                rawColorHex = "#ffffff";
              } else if (post.colorTheme === "yellow") {
                borderClass = "border-amber-400";
                textClass = "text-amber-400";
                bgClass = "bg-amber-400/5";
                rawColorHex = "#fbbf24";
              }

              const hasLiked = user && post.likedBy?.includes(user.uid);

              return (
                <div 
                  key={post.id} 
                  className={`p-4 border-2 ${borderClass} ${bgClass} shadow-md transition-all hover:scale-[1.01]`}
                  style={{
                    boxShadow: `4px 4px 0px 0px ${rawColorHex}`
                  }}
                >
                  <p className="text-sm font-sans line-clamp-4 leading-relaxed font-medium mb-4 break-words">
                    "{post.content}"
                  </p>
                  
                  <div className="flex justify-between items-center border-t border-primary-container/15 pt-2.5">
                    <div className="flex items-center gap-1.5">
                      {post.authorPhotoURL ? (
                        <img 
                          src={post.authorPhotoURL} 
                          alt={post.authorName} 
                          className="w-4 h-4 rounded-full border border-primary-container"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <User className="w-3.5 h-3.5 text-on-surface-variant" />
                      )}
                      <span className="font-mono text-[10px] text-on-surface-variant font-bold truncate max-w-[100px]">
                        #{post.authorName.replace(/\s+/g, '_').toUpperCase()}
                      </span>
                    </div>

                    <button 
                      onClick={() => post.id && handleLikePost(post.id, post.likedBy, post.likesCount)}
                      className="flex items-center gap-1 text-[11px] font-mono text-on-surface-variant hover:text-white transition-colors"
                      title={hasLiked ? "Unlike note" : "Like note"}
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${hasLiked ? 'text-primary-container fill-primary-container' : 'text-on-surface-variant'}`} />
                      <span>{post.likesCount || 0}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

    </div>
  );
}
