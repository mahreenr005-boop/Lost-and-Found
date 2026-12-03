// Owner: Person A

const SEED_DATA = {
  // Fake users for the demo
  users: [
    { userId: "U001", name: "Alex Chen", email: "alex.chen@example.com", phoneNumber: "416-555-0101", role: "RegularUser" },
    { userId: "U002", name: "Priya Patel", email: "priya.patel@example.com", phoneNumber: "416-555-0102", role: "RegularUser" },
    { userId: "U003", name: "Sam Lee", email: "sam.lee@example.com", phoneNumber: "416-555-0103", role: "StaffMember" }
  ],

  locations: ["Library", "Cafeteria", "Gym", "Parking Lot", "Lecture Hall A", "Student Centre"],

  categories: ["Wallet", "Phone", "Keys", "Bag", "Laptop", "Clothing", "ID Card"],

  // Found items already in the system, only F-0001 should match the lost wallet
  reports: [
    {
      reportNumber: "F-0001", type: "found", category: "Wallet",
      description: "Black leather wallet found on a study table",
      colour: "Black", brand: "Nike", location: "Library",
      approxDateTime: "2026-12-01T15:00", status: "Active", submittedBy: "U002",
      receipt: { serialNumber: "NK-48213", uniqueMarkings: "Initials A.C. inside" }
    },
    {
      reportNumber: "F-0002", type: "found", category: "Wallet",
      description: "Small black wallet near the entrance",
      colour: "Black", brand: "", location: "Cafeteria",
      approxDateTime: "2026-11-20T12:30", status: "Active", submittedBy: "U002",
      receipt: { serialNumber: "", uniqueMarkings: "Torn corner" }
    },
    {
      reportNumber: "F-0003", type: "found", category: "Phone",
      description: "Black phone with a cracked screen",
      colour: "Black", brand: "Nike", location: "Library",
      approxDateTime: "2026-12-01T16:00", status: "Active", submittedBy: "U002",
      receipt: { serialNumber: "IMEI-356938035643809", uniqueMarkings: "Sticker on the back" }
    },
    {
      reportNumber: "F-0004", type: "found", category: "Wallet",
      description: "Black wallet handed in, waiting for staff",
      colour: "Black", brand: "Nike", location: "Library",
      approxDateTime: "2026-12-01T14:00", status: "Pending Handover", submittedBy: "U002",
      receipt: null
    },
    {
      reportNumber: "F-0005", type: "found", category: "Wallet",
      description: "Brown wallet found in the change room",
      colour: "Brown", brand: "Gucci", location: "Gym",
      approxDateTime: "2026-12-01T18:00", status: "Active", submittedBy: "U002",
      receipt: { serialNumber: "GC-99120", uniqueMarkings: "Gold zipper" }
    },
    {
      reportNumber: "F-0006", type: "found", category: "Keys",
      description: "Set of 3 keys on a ring",
      colour: "Silver", brand: "", location: "Parking Lot",
      approxDateTime: "2026-11-28T09:00", status: "Active", submittedBy: "U002",
      receipt: { serialNumber: "", uniqueMarkings: "Blue key cover" }
    }
  ]
};

// Used to set Alex as the logged in user for the demo
const CURRENT_USER_ID = "U001";

// Loads the starting data the first time the website is opened
Storage.initIfEmpty();
