import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  deleteDoc 
} from 'firebase/firestore';
import { Membro, Celula, Reuniao } from '../types';
import { todosMembrosIniciais } from '../data/mockData';

const firebaseConfig = {
  projectId: "gen-lang-client-0907051734",
  appId: "1:5013568219:web:7a7b87c3332f15c5f2aafe",
  apiKey: "AIzaSyBWiqpalJHAfNKrGbqLgQMS3Cng7rCyRfY",
  authDomain: "gen-lang-client-0907051734.firebaseapp.com",
  storageBucket: "gen-lang-client-0907051734.firebasestorage.app",
  messagingSenderId: "5013568219",
};

const app = initializeApp(firebaseConfig);

// Initialize Firestore with the database ID provided by the configuration
export const db = getFirestore(app, "ai-studio-gestodeclulasigr-7784601b-7f43-4655-84ba-f4a0ceb1a084");

// Helper function to fetch all members
export async function fetchMembrosFromDb(): Promise<Membro[]> {
  try {
    const querySnapshot = await getDocs(collection(db, 'membros'));
    const list: Membro[] = [];
    querySnapshot.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...docSnap.data() } as Membro);
    });
    
    // If empty, seed with initial members (like Pastor)
    if (list.length === 0) {
      for (const m of todosMembrosIniciais) {
        await saveMembroToDb(m);
      }
      return todosMembrosIniciais;
    }
    return list;
  } catch (error) {
    console.error("Error fetching members:", error);
    return todosMembrosIniciais;
  }
}

// Helper function to fetch all cells
export async function fetchCelulasFromDb(): Promise<Celula[]> {
  try {
    const querySnapshot = await getDocs(collection(db, 'celulas'));
    const list: Celula[] = [];
    querySnapshot.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...docSnap.data() } as Celula);
    });
    return list;
  } catch (error) {
    console.error("Error fetching cells:", error);
    return [];
  }
}

// Helper function to fetch all meetings
export async function fetchReunioesFromDb(): Promise<Reuniao[]> {
  try {
    const querySnapshot = await getDocs(collection(db, 'reunioes'));
    const list: Reuniao[] = [];
    querySnapshot.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...docSnap.data() } as Reuniao);
    });
    return list;
  } catch (error) {
    console.error("Error fetching meetings:", error);
    return [];
  }
}

// Helper to recursively remove undefined properties from an object so Firestore doesn't reject it
function cleanUndefined<T>(obj: T): T {
  if (obj === null || obj === undefined) {
    return null as any;
  }
  if (Array.isArray(obj)) {
    return obj.map(cleanUndefined) as any;
  }
  if (typeof obj === 'object') {
    const cleaned: any = {};
    for (const key of Object.keys(obj)) {
      const val = (obj as any)[key];
      if (val !== undefined) {
        cleaned[key] = cleanUndefined(val);
      }
    }
    return cleaned;
  }
  return obj;
}

// Helper function to save a member
export async function saveMembroToDb(m: Membro): Promise<void> {
  try {
    const docRef = doc(db, 'membros', m.id);
    const cleaned = cleanUndefined(m);
    await setDoc(docRef, cleaned, { merge: true });
  } catch (error) {
    console.error("Error saving member:", error);
  }
}

// Helper function to delete a member
export async function deleteMembroFromDb(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'membros', id));
  } catch (error) {
    console.error("Error deleting member:", error);
  }
}

// Helper function to save a cell
export async function saveCelulaToDb(c: Celula): Promise<void> {
  try {
    const docRef = doc(db, 'celulas', c.id);
    const cleaned = cleanUndefined(c);
    await setDoc(docRef, cleaned, { merge: true });
  } catch (error) {
    console.error("Error saving cell:", error);
  }
}

// Helper function to delete a cell
export async function deleteCelulaFromDb(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'celulas', id));
  } catch (error) {
    console.error("Error deleting cell:", error);
  }
}

// Helper function to save a meeting
export async function saveReuniaoToDb(r: Reuniao): Promise<void> {
  try {
    const docRef = doc(db, 'reunioes', r.id);
    const cleaned = cleanUndefined(r);
    await setDoc(docRef, cleaned, { merge: true });
  } catch (error) {
    console.error("Error saving meeting:", error);
  }
}

// Helper function to delete a meeting
export async function deleteReuniaoFromDb(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'reunioes', id));
  } catch (error) {
    console.error("Error deleting meeting:", error);
  }
}

// Helper function to reset / clear db
export async function clearDbAndKeepPastorOnly(): Promise<Membro[]> {
  try {
    // Fetch and delete all
    const mems = await getDocs(collection(db, 'membros'));
    for (const d of mems.docs) {
      await deleteDoc(d.ref);
    }
    
    const cels = await getDocs(collection(db, 'celulas'));
    for (const d of cels.docs) {
      await deleteDoc(d.ref);
    }
    
    const reuns = await getDocs(collection(db, 'reunioes'));
    for (const d of reuns.docs) {
      await deleteDoc(d.ref);
    }
    
    // Seed pastor
    for (const m of todosMembrosIniciais) {
      await saveMembroToDb(m);
    }
    return todosMembrosIniciais;
  } catch (error) {
    console.error("Error resetting database:", error);
    return todosMembrosIniciais;
  }
}
