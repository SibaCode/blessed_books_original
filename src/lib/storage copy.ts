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
  assistingMembers?: string[]; // Array of member names who assisted
}

// Storage keys
const STORAGE_KEYS = {
  MEMBERS: 'church_members',
  TITHES: 'church_tithes',
  OFFERINGS: 'church_offerings',
  DONATIONS: 'church_donations',
};

// Generic storage functions
function getFromStorage<T>(key: string, defaultValue: T[]): T[] {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving ${key} to localStorage:`, error);
  }
}

// Member functions
export function getMembers(): Member[] {
  return getFromStorage(STORAGE_KEYS.MEMBERS, []);
}

export function saveMembers(members: Member[]): void {
  saveToStorage(STORAGE_KEYS.MEMBERS, members);
}

export function addMember(member: Omit<Member, 'id'>): Member {
  const members = getMembers();
  const newMember: Member = {
    ...member,
    id: Date.now().toString(),
  };
  members.push(newMember);
  saveMembers(members);
  return newMember;
}

export function updateMember(id: string, updates: Partial<Member>): void {
  const members = getMembers();
  const index = members.findIndex(m => m.id === id);
  if (index !== -1) {
    members[index] = { ...members[index], ...updates };
    saveMembers(members);
  }
}

export function deleteMember(id: string): void {
  const members = getMembers();
  const filtered = members.filter(m => m.id !== id);
  saveMembers(filtered);
}

// Tithe functions
export function getTithes(): Tithe[] {
  return getFromStorage(STORAGE_KEYS.TITHES, []);
}

export function saveTithes(tithes: Tithe[]): void {
  saveToStorage(STORAGE_KEYS.TITHES, tithes);
}

export function addTithe(tithe: Omit<Tithe, 'id'>): Tithe {
  const tithes = getTithes();
  const newTithe: Tithe = {
    ...tithe,
    id: Date.now().toString(),
  };
  tithes.push(newTithe);
  saveTithes(tithes);
  return newTithe;
}

export function updateTithe(id: string, updates: Partial<Tithe>): void {
  const tithes = getTithes();
  const index = tithes.findIndex(t => t.id === id);
  if (index !== -1) {
    tithes[index] = { ...tithes[index], ...updates };
    saveTithes(tithes);
  }
}

export function upsertTithe(memberId: string, year: number, month: number, amount: number): void {
  const tithes = getTithes();
  const existingIndex = tithes.findIndex(t => 
    t.memberId === memberId && t.year === year && t.month === month
  );
  
  if (existingIndex !== -1) {
    tithes[existingIndex].amount = amount;
  } else {
    tithes.push({
      id: Date.now().toString(),
      memberId,
      year,
      month,
      amount,
      dateRecorded: new Date().toISOString(),
    });
  }
  
  saveTithes(tithes);
}

// Offering functions
export function getOfferings(): Offering[] {
  return getFromStorage(STORAGE_KEYS.OFFERINGS, []);
}

export function saveOfferings(offerings: Offering[]): void {
  saveToStorage(STORAGE_KEYS.OFFERINGS, offerings);
}

export function addOffering(offering: Omit<Offering, 'id'>): Offering {
  const offerings = getOfferings();
  const newOffering: Offering = {
    ...offering,
    id: Date.now().toString(),
  };
  offerings.push(newOffering);
  saveOfferings(offerings);
  return newOffering;
}

export function updateOffering(id: string, updates: Partial<Offering>): void {
  const offerings = getOfferings();
  const index = offerings.findIndex(o => o.id === id);
  if (index !== -1) {
    offerings[index] = { ...offerings[index], ...updates };
    saveOfferings(offerings);
  }
}

export function deleteOffering(id: string): void {
  const offerings = getOfferings();
  const filtered = offerings.filter(o => o.id !== id);
  saveOfferings(filtered);
}

// Donation functions
export function getDonations(): Donation[] {
  return getFromStorage(STORAGE_KEYS.DONATIONS, []);
}

export function saveDonations(donations: Donation[]): void {
  saveToStorage(STORAGE_KEYS.DONATIONS, donations);
}

export function addDonation(donation: Omit<Donation, 'id'>): Donation {
  const donations = getDonations();
  const newDonation: Donation = {
    ...donation,
    id: Date.now().toString(),
  };
  donations.push(newDonation);
  saveDonations(donations);
  return newDonation;
}

export function updateDonation(id: string, updates: Partial<Donation>): void {
  const donations = getDonations();
  const index = donations.findIndex(d => d.id === id);
  if (index !== -1) {
    donations[index] = { ...donations[index], ...updates };
    saveDonations(donations);
  }
}

export function deleteDonation(id: string): void {
  const donations = getDonations();
  const filtered = donations.filter(d => d.id !== id);
  saveDonations(filtered);
}