/* ==========================================================================
   VILLA NAIRA BALI — Firebase Cloud Firestore Service (Modular Web SDK)
   Project ID: villa-naira-bali
   ========================================================================== */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';

const firebaseConfig = {
  projectId: 'villa-naira-bali',
  appId: '1:200616812970:web:aa7d5fa7dbd7e3fe6d4bd3',
  storageBucket: 'villa-naira-bali.firebasestorage.app',
  apiKey: 'AIzaSyC4corIFT7GtSK_hGUGXat9ans9fwYhEoE',
  authDomain: 'villa-naira-bali.firebaseapp.com',
  messagingSenderId: '200616812970',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/**
 * Save a reservation inquiry to Cloud Firestore (`reservations` collection).
 * Matches strict schema enforced in firestore.rules.
 */
export async function saveReservationToFirestore({
  guestName,
  checkinDate,
  checkoutDate,
  nights,
  guestCount,
  notes,
}) {
  try {
    const cleanName = String(guestName || '').trim().slice(0, 100);
    const cleanNotes = String(notes || '').trim().slice(0, 500);
    const safeNights = Math.min(2000, Math.max(1, parseInt(nights, 10) || 1));
    const safeGuests = Math.min(12, Math.max(1, parseInt(guestCount, 10) || 2));

    const docRef = await addDoc(collection(db, 'reservations'), {
      guestName: cleanName,
      checkinDate: String(checkinDate),
      checkoutDate: String(checkoutDate),
      nights: safeNights,
      guestCount: safeGuests,
      notes: cleanNotes,
      status: 'pending',
      createdAt: serverTimestamp(),
    });

    return { ok: true, id: docRef.id };
  } catch (err) {
    console.warn('Firestore saveReservation error:', err);
    return { ok: false, error: err?.message || 'Gagal menyimpan ke database' };
  }
}

/**
 * Fetch published guest reviews from Cloud Firestore (`reviews` collection).
 * Query includes `where('published', '==', true)` to satisfy firestore.rules.
 */
export async function fetchPublishedReviews() {
  try {
    const q = query(collection(db, 'reviews'), where('published', '==', true));
    const snap = await getDocs(q);
    return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (err) {
    console.warn('Firestore fetchPublishedReviews error:', err);
    return [];
  }
}
