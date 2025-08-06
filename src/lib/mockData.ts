import { Member, Tithe, Offering, Donation } from './storage';

// export const mockMembers: Member[] = [
//   {
//     id: '1',
//     name: 'John Smith',
//     email: 'john.smith@email.com',
//     phone: '+1 (555) 123-4567',
//     dateJoined: '2020-01-15',
//   },
//   {
//     id: '2',
//     name: 'Sarah Johnson1',
//     email: 'hhhh.johnson@email.com',
//     phone: '+1 (555) 234-5678',
//     dateJoined: '2019-03-22',
//   },
//   {
//     id: '3',
//     name: 'Michael Brown',
//     email: 'michael.brown@email.com',
//     phone: '+1 (555) 345-6789',
//     dateJoined: '2021-06-10',
//   },
//   {
//     id: '4',
//     name: 'Emily Davis',
//     email: 'emily.davis@email.com',
//     phone: '+1 (555) 456-7890',
//     dateJoined: '2020-11-05',
//   },
//   {
//     id: '5',
//     name: 'David Wilson',
//     email: 'david.wilson@email.com',
//     phone: '+1 (555) 567-8901',
//     dateJoined: '2022-02-18',
//   },
// ];

// export const mockTithes: Tithe[] = [
//   // John Smith's tithes for 2024
//   { id: '1', memberId: '1', year: 2024, month: 1, amount: 500, dateRecorded: '2024-01-07' },
//   { id: '2', memberId: '1', year: 2024, month: 2, amount: 500, dateRecorded: '2024-02-04' },
//   { id: '3', memberId: '1', year: 2024, month: 3, amount: 550, dateRecorded: '2024-03-03' },
//   { id: '4', memberId: '1', year: 2024, month: 4, amount: 500, dateRecorded: '2024-04-07' },
//   { id: '5', memberId: '1', year: 2024, month: 5, amount: 500, dateRecorded: '2024-05-05' },
  
//   // Sarah Johnson's tithes for 2024
//   { id: '6', memberId: '2', year: 2024, month: 1, amount: 300, dateRecorded: '2024-01-07' },
//   { id: '7', memberId: '2', year: 2024, month: 2, amount: 300, dateRecorded: '2024-02-04' },
//   { id: '8', memberId: '2', year: 2024, month: 3, amount: 320, dateRecorded: '2024-03-03' },
//   { id: '9', memberId: '2', year: 2024, month: 4, amount: 300, dateRecorded: '2024-04-07' },
  
//   // Michael Brown's tithes for 2024
//   { id: '10', memberId: '3', year: 2024, month: 1, amount: 750, dateRecorded: '2024-01-07' },
//   { id: '11', memberId: '3', year: 2024, month: 2, amount: 750, dateRecorded: '2024-02-04' },
//   { id: '12', memberId: '3', year: 2024, month: 3, amount: 800, dateRecorded: '2024-03-03' },
// ];

// export const mockOfferings: Offering[] = [
//   {
//     id: '1',
//     date: '2024-01-07',
//     amount: 2500,
//     service: 'Sunday Morning Service',
//     description: 'Regular Sunday offering',
//   },
//   {
//     id: '2',
//     date: '2024-01-14',
//     amount: 2800,
//     service: 'Sunday Morning Service',
//     description: 'Regular Sunday offering',
//   },
//   {
//     id: '3',
//     date: '2024-01-21',
//     amount: 2200,
//     service: 'Sunday Morning Service',
//     description: 'Regular Sunday offering',
//   },
//   {
//     id: '4',
//     date: '2024-01-28',
//     amount: 3100,
//     service: 'Sunday Morning Service',
//     description: 'Regular Sunday offering',
//   },
//   {
//     id: '5',
//     date: '2024-02-04',
//     amount: 2900,
//     service: 'Sunday Morning Service',
//     description: 'Regular Sunday offering',
//   },
//   {
//     id: '6',
//     date: '2024-01-10',
//     amount: 1200,
//     service: 'Wednesday Evening Service',
//     description: 'Mid-week service offering',
//   },
//   {
//     id: '7',
//     date: '2024-01-17',
//     amount: 1100,
//     service: 'Wednesday Evening Service',
//     description: 'Mid-week service offering',
//   },
// ];

// export const mockDonations: Donation[] = [
//   {
//     id: '1',
//     memberName: 'John Smith',
//     purpose: 'Building Fund',
//     amount: 1000,
//     date: '2024-01-15',
//     isAnonymous: false,
//   },
//   {
//     id: '2',
//     memberName: '',
//     purpose: 'Missions',
//     amount: 500,
//     date: '2024-01-20',
//     isAnonymous: true,
//   },
//   {
//     id: '3',
//     memberName: 'Sarah Johnson2',
//     purpose: 'Youth Ministry',
//     amount: 250,
//     date: '2024-02-01',
//     isAnonymous: false,
//   },
//   {
//     id: '4',
//     memberName: 'Michael Brown',
//     purpose: 'Building Fund',
//     amount: 2000,
//     date: '2024-02-10',
//     isAnonymous: false,
//   },
//   {
//     id: '5',
//     memberName: '',
//     purpose: 'Community Outreach',
//     amount: 300,
//     date: '2024-02-15',
//     isAnonymous: true,
//   },
//   {
//     id: '6',
//     memberName: 'Emily Davis',
//     purpose: 'Music Ministry',
//     amount: 150,
//     date: '2024-03-01',
//     isAnonymous: false,
//   },
// ];

// Function to initialize mock data
export function initializeMockData() {
  // Check if data already exists in localStorage
  const existingMembers = localStorage.getItem('church_members');
  
  // if (!existingMembers) {
  //   localStorage.setItem('church_members', JSON.stringify(mockMembers));
  //   localStorage.setItem('church_tithes', JSON.stringify(mockTithes));
  //   localStorage.setItem('church_offerings', JSON.stringify(mockOfferings));
  //   localStorage.setItem('church_donations', JSON.stringify(mockDonations));
  // }
}