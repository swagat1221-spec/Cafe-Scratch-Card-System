import { 
  collection, 
  getDocs, 
  doc, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp, 
  setDoc,
  increment,
  Timestamp 
} from 'firebase/firestore';
import { db } from './firebase';

const OFFERS_COL = 'offers';
const CUSTOMERS_COL = 'customers';

export const api = {
  offers: {
    list: async (includeExpired = false) => {
      const q = includeExpired 
        ? query(collection(db, OFFERS_COL), orderBy('probability', 'desc'))
        : query(
            collection(db, OFFERS_COL), 
            where('isActive', '==', true), 
            orderBy('probability', 'desc')
          );
      
      const snapshot = await getDocs(q);
      const offers = snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
      
      if (!includeExpired) {
        const now = Timestamp.now();
        return offers.filter(o => {
          if (!o.expiryDate) return true;
          const expiry = o.expiryDate.toDate ? o.expiryDate.toDate() : new Date(o.expiryDate);
          return expiry >= now.toDate();
        });
      }
      return offers;
    },
    create: async (data: any) => {
      const docRef = await addDoc(collection(db, OFFERS_COL), {
        ...data,
        createdAt: serverTimestamp()
      });
      return { id: docRef.id };
    },
    update: async (id: string, data: any) => {
      const docRef = doc(db, OFFERS_COL, id);
      await updateDoc(docRef, data);
      return { success: true };
    },
    delete: async (id: string) => {
      await deleteDoc(doc(db, OFFERS_COL, id));
      return { success: true };
    },
  },
  customers: {
    list: async () => {
      const q = query(collection(db, CUSTOMERS_COL), orderBy('lastScratchAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    },
    get: async (id: string) => {
      const docRef = doc(db, CUSTOMERS_COL, id);
      const snapshot = await getDoc(docRef);
      if (!snapshot.exists()) return null;
      return { id: snapshot.id, ...snapshot.data() };
    },
    upsert: async (data: any) => {
      const { id, ...rest } = data;
      const docRef = doc(db, CUSTOMERS_COL, id);
      const snap = await getDoc(docRef);
      
      if (snap.exists()) {
        await updateDoc(docRef, {
          ...rest,
          lastScratchAt: serverTimestamp()
        });
      } else {
        await setDoc(docRef, {
          ...rest,
          scratchCount: 0,
          createdAt: serverTimestamp(),
          lastScratchAt: serverTimestamp()
        });
      }
      return { success: true };
    },
    update: async (id: string, data: any) => {
      const docRef = doc(db, CUSTOMERS_COL, id);
      await updateDoc(docRef, data);
      return { success: true };
    },
    delete: async (id: string) => {
      await deleteDoc(doc(db, CUSTOMERS_COL, id));
      return { success: true };
    },
    scratch: async (id: string) => {
      const docRef = doc(db, CUSTOMERS_COL, id);
      await updateDoc(docRef, {
        scratchCount: increment(1),
        lastScratchAt: serverTimestamp()
      });
      return { success: true };
    },
  },
  seed: async () => {
    const dummyOffers = [
      { title: 'Free Espresso', description: 'Enjoy a handcrafted espresso on the house!', probability: 20, isActive: true },
      { title: '50% Off Any Cake', description: 'Half price for your sweet tooth.', probability: 40, isActive: true },
      { title: 'Buy 1 Get 1 Free', description: 'Bring a friend for your next latte.', probability: 30, isActive: true },
      { title: 'Try Again Tomorrow', description: 'Better luck next time!', probability: 10, isActive: true }
    ];
    
    for (const offer of dummyOffers) {
      await addDoc(collection(db, OFFERS_COL), {
        ...offer,
        createdAt: serverTimestamp()
      });
    }
    return { success: true };
  },
};
