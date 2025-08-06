// models.ts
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
  