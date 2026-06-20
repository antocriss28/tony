import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore, collection, doc, setDoc, addDoc, query, where, orderBy, onSnapshot, updateDoc, deleteDoc } from "firebase/firestore";

const firebaseConfig = {
  projectId: "gen-lang-client-0372906272",
  appId: "1:138813175606:web:78bc2b8a3206859561a597",
  apiKey: "AIzaSyDLpJxbIF6tPaPZUrx2yzk9O7zDwM0hJN8",
  authDomain: "gen-lang-client-0372906272.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-a703d0c4-8945-4be9-b571-6e00dddf3c95",
  storageBucket: "gen-lang-client-0372906272.firebasestorage.app",
  messagingSenderId: "138813175606"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Standard auth methods
export const logInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    // Auto-create/ensure user document in users collection
    const user = result.user;
    const userRef = doc(db, "users", user.uid);
    await setDoc(userRef, {
      uid: user.uid,
      displayName: user.displayName || "Anonymous",
      email: user.email || "",
      photoURL: user.photoURL || "",
      lastLogin: new Date().toISOString()
    }, { merge: true });
    return user;
  } catch (error) {
    console.error("Error signing in with Google:", error);
    throw error;
  }
};

// Simulated / Anonymous demo login bypassing standard popups
import { signInAnonymously } from "firebase/auth";
export const logInSimulated = async (nickname: string) => {
  try {
    const result = await signInAnonymously(auth);
    const user = result.user;
    
    // Attempt to store document in Firebase users
    const userRef = doc(db, "users", user.uid);
    await setDoc(userRef, {
      uid: user.uid,
      displayName: nickname || "Simulated Warrior",
      photoURL: "",
      email: "demo@hardcoreheart.org",
      lastLogin: new Date().toISOString()
    }, { merge: true });
    
    return {
      uid: user.uid,
      displayName: nickname || "Simulated Warrior",
      photoURL: "",
      email: "demo@hardcoreheart.org",
      isSimulated: false // it signed into Firebase Auth anonymously
    };
  } catch (error: any) {
    console.warn("Firebase Anonymous auth not enabled or failed, falling back to local simulation:", error);
    // Fallback to absolute clean local mock
    const localId = "sim_" + Math.random().toString(36).substring(2, 9);
    const mockUser = {
      uid: localId,
      displayName: nickname || "Local Warrior",
      photoURL: "",
      email: "local@hardcoreheart.org",
      isSimulated: true
    };
    return mockUser;
  }
};

export const logOut = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error logging out:", error);
    throw error;
  }
};

export { collection, doc, setDoc, addDoc, query, where, orderBy, onSnapshot, updateDoc, deleteDoc };
