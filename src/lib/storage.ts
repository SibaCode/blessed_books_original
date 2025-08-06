import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  setDoc,
} from "firebase/firestore";
import { db } from "./firebase"; // your firebase config

// Data types
export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateJoined: string;
}

export interface Tithe {
  id: string;
  memberId: string;
  year: number;
  month: number;
  amount: number;
  dateRecorded: string;
}

export interface Offering {
  id: string;
  date: string;
  amount: number;
  service: string;
  description?: string;
}

export interface Donation {
  id: string;
  memberName?: string;
  purpose: string;
  amount: number;
  date: string;
  isAnonymous: boolean;
  assistingMembers?: string[];
}

// MEMBER FUNCTIONS
export async function getMembers(): Promise<Member[]> {
  const snapshot = await getDocs(collection(db, "members"));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Member));
}

export async function addMember(member: Omit<Member, "id">): Promise<Member> {
  const docRef = await addDoc(collection(db, "members"), member);
  return { id: docRef.id, ...member };
}

export async function updateMember(id: string, updates: Partial<Member>) {
  const memberRef = doc(db, "members", id);
  await updateDoc(memberRef, updates);
}

export async function deleteMember(id: string) {
  await deleteDoc(doc(db, "members", id));
}

// TITHE FUNCTIONS
export async function getTithes(): Promise<Tithe[]> {
  const snapshot = await getDocs(collection(db, "tithes"));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Tithe));
}

export async function addTithe(tithe: Omit<Tithe, "id">): Promise<Tithe> {
  const docRef = await addDoc(collection(db, "tithes"), tithe);
  return { id: docRef.id, ...tithe };
}

export async function updateTithe(id: string, updates: Partial<Tithe>) {
  const titheRef = doc(db, "tithes", id);
  await updateDoc(titheRef, updates);
}

export async function upsertTithe(memberId: string, year: number, month: number, amount: number) {
  const tithesRef = collection(db, "tithes");
  const q = query(tithesRef, where("memberId", "==", memberId), where("year", "==", year), where("month", "==", month));
  const snapshot = await getDocs(q);

  if (!snapshot.empty) {
    const existingDoc = snapshot.docs[0];
    await updateDoc(existingDoc.ref, { amount });
  } else {
    await addDoc(tithesRef, {
      memberId,
      year,
      month,
      amount,
      dateRecorded: new Date().toISOString(),
    });
  }
}

// OFFERING FUNCTIONS
export async function getOfferings(): Promise<Offering[]> {
  const snapshot = await getDocs(collection(db, "offerings"));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Offering));
}

export async function addOffering(offering: Omit<Offering, "id">): Promise<Offering> {
  const docRef = await addDoc(collection(db, "offerings"), offering);
  return { id: docRef.id, ...offering };
}

export async function updateOffering(id: string, updates: Partial<Offering>) {
  const offeringRef = doc(db, "offerings", id);
  await updateDoc(offeringRef, updates);
}

export async function deleteOffering(id: string) {
  await deleteDoc(doc(db, "offerings", id));
}

// DONATION FUNCTIONS
export async function getDonations(): Promise<Donation[]> {
  const snapshot = await getDocs(collection(db, "donations"));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Donation));
}

export async function addDonation(donation: Omit<Donation, "id">): Promise<Donation> {
  const docRef = await addDoc(collection(db, "donations"), donation);
  return { id: docRef.id, ...donation };
}

export async function updateDonation(id: string, updates: Partial<Donation>) {
  const donationRef = doc(db, "donations", id);
  await updateDoc(donationRef, updates);
}

export async function deleteDonation(id: string) {
  await deleteDoc(doc(db, "donations", id));
}
