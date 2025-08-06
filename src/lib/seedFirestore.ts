import {
    addMember,
    addTithe,
    addOffering,
    addDonation,
  } from './storage'; // adjust path
  
  export async function seedFirestore() {
    try {
      // Seed Members
      const members = [
        { name: 'John Doe', email: 'john@example.com', phone: '1234567890', dateJoined: '2023-01-15' },
        { name: 'Jane Smith', email: 'jane@example.com', phone: '0987654321', dateJoined: '2023-02-20' },
        { name: 'Alice Johnson11', email: 'alice@example.com', phone: '5555555555', dateJoined: '2023-03-05' },
      ];
  
      const memberIds: string[] = [];
      for (const member of members) {
        const docRef = await addMember(member);
        memberIds.push(docRef.id);
      }
      console.log('Members seeded');
  
      // Seed Tithes with correct memberIds
      const tithes = [
        { memberId: memberIds[0], year: 2024, month: 7, amount: 150, dateRecorded: new Date().toISOString() },
        { memberId: memberIds[1], year: 2024, month: 7, amount: 200, dateRecorded: new Date().toISOString() },
      ];
      for (const tithe of tithes) {
        await addTithe(tithe);
      }
      console.log('Tithes seeded');
  
      // Seed Offerings
      const offerings = [
        { date: '2024-07-01', amount: 500, service: 'Sunday Service', description: 'Morning offering' },
        { date: '2024-07-07', amount: 300, service: 'St Andreas Finance Dashboard', description: 'Midweek offering' },
      ];
      for (const offering of offerings) {
        await addOffering(offering);
      }
      console.log('Offerings seeded');
  
      // Seed Donations
      const donations = [
        { memberName: 'John Doe', purpose: 'Building Fund', amount: 1000, date: '2024-07-03', isAnonymous: false, assistingMembers: ['Jane Smith'] },
        { purpose: 'Mission Support11', amount: 500, date: '2024-07-10', isAnonymous: true },
      ];
      for (const donation of donations) {
        await addDonation(donation);
      }
      console.log('Donations seeded');
  
    } catch (error) {
      console.error('Error seeding Firestore:', error);
    }
  }
  
  // call the seed function
  seedFirestore();
  