// Owner: Person A

const Storage = {
  // Used to identify each type of data saved
  KEYS: {
    users: "lf_users",
    locations: "lf_locations",
    categories: "lf_categories",
    reports: "lf_reports",
    matches: "lf_matches",
    notifications: "lf_notifications",
    counters: "lf_counters"
  },

  // Used to get saved data, or an empty list if nothing is saved yet
  load(key) {
    const text = localStorage.getItem(key);
    if (text === null) {
      return [];
    }
    return JSON.parse(text);
  },

  // Used to save data so it stays after the page is closed
  save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  // Used to create the next ID, for example L-0001 then L-0002
  nextId(prefix) {
    let counters = {};
    const text = localStorage.getItem(this.KEYS.counters);
    if (text !== null) {
      counters = JSON.parse(text);
    }

    if (counters[prefix] === undefined) {
      counters[prefix] = 0;
    }
    counters[prefix] = counters[prefix] + 1;
    this.save(this.KEYS.counters, counters);

    let number = String(counters[prefix]);
    while (number.length < 4) {
      number = "0" + number;
    }
    return prefix + "-" + number;
  },

  // Used to delete everything and load the starting data again
  resetDemoData() {
    localStorage.removeItem(this.KEYS.users);
    localStorage.removeItem(this.KEYS.locations);
    localStorage.removeItem(this.KEYS.categories);
    localStorage.removeItem(this.KEYS.reports);
    localStorage.removeItem(this.KEYS.matches);
    localStorage.removeItem(this.KEYS.notifications);
    localStorage.removeItem(this.KEYS.counters);

    this.save(this.KEYS.users, SEED_DATA.users);
    this.save(this.KEYS.locations, SEED_DATA.locations);
    this.save(this.KEYS.categories, SEED_DATA.categories);
    this.save(this.KEYS.reports, SEED_DATA.reports);
    this.save(this.KEYS.matches, []);
    this.save(this.KEYS.notifications, []);
    this.save(this.KEYS.counters, { F: SEED_DATA.reports.length });
  },

  // Used to load the starting data the first time the website is opened
  initIfEmpty() {
    if (localStorage.getItem(this.KEYS.reports) === null) {
      this.resetDemoData();
    }
  }
};
