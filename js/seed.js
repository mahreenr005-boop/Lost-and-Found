// Owner: Person A
// Seed (mock) data. Needs:
//  - a few users (one is the "current user" for the demo), locations, categories
//  - ~6 found reports: at least 1 Active that SHOULD match, a couple that should NOT,
//    and 1 Pending Handover
//  - found reports should include a serialNumber so we can show it is hidden (FR10)

const SEED_DATA = {
  users: [],
  locations: [],
  categories: [],
  reports: []
};

const CURRENT_USER_ID = null; // TODO: id of the signed-in demo user
