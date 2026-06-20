export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  lastLogin: string;
}

export interface DailyCheckin {
  id?: string;
  userId: string;
  moodLevel: number; // 1 to 5 (or HP level)
  statusText: string;
  timestamp: string; // ISO standard string representation
}

export interface SleepLog {
  id?: string;
  userId: string;
  sleepHours: number;
  rechargePercentage: number;
  moonPhase: string; // Waxing Gibbous, Full Moon, etc.
  timestamp: string;
}

export interface BulletinPost {
  id?: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string;
  content: string;
  colorTheme: "green" | "pink" | "gray" | "yellow";
  likesCount: number;
  likedBy: string[]; // array of userIds
  isPinned?: boolean;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
  isPro?: boolean;
}
