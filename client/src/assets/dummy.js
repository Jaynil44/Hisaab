// ==========================================
// 1. CURRENT USER
// ==========================================
export const CURRENT_USER = {
  _id: "user_123",
  name: "You",
  email: "you@example.com"
};

// ==========================================
// 2. CATEGORIES (Static)
// ==========================================
export const EXPENSE_CATEGORIES = [
  { id: "cat_1", name: "Food", icon: "🍔" },
  { id: "cat_2", name: "Travel", icon: "🚕" },
  { id: "cat_3", name: "Home", icon: "🏠" },
  { id: "cat_4", name: "Fun", icon: "🎬" },
  { id: "cat_5", name: "Health", icon: "💊" },
  { id: "cat_6", name: "Utils", icon: "💡" },
];

// ==========================================
// 3. GROUPS COLLECTION 
// (Strictly following your Mongoose Schema)
// ==========================================
export const DUMMY_GROUPS = [
  {
    _id: "65a1234567890abcdef12345",
    groupTitle: "Goa Trip 2024",
    createdBy: "user_123",
    members: ["user_123", "rahul_456", "priya_789", "amit_101", "neha_202"],
    currency: "₹",
    simplifiedDebts: [
      { from: "user_123", to: "rahul_456", amount: 1200 }, 
      { from: "user_123", to: "amit_101", amount: 350 },   
      { from: "priya_789", to: "user_123", amount: 4500 }, 
      { from: "neha_202", to: "user_123", amount: 150 }    
    ]
  },
  {
    _id: "65b9876543210fedcba54321",
    groupTitle: "Flat 302 Expenses",
    createdBy: "sid_202",
    members: ["user_123", "sid_202", "varun_303"],
    currency: "₹",
    simplifiedDebts: [
      { from: "user_123", to: "sid_202", amount: 450 },    
      { from: "user_123", to: "varun_303", amount: 2100 }  
    ]
  },
  {
    _id: "65c112233445566778899aabb",
    groupTitle: "Office Lunch Crew",
    createdBy: "user_123",
    members: ["user_123", "john_doe", "jane_smith"],
    currency: "$",
    simplifiedDebts: [] 
  },
  {
    _id: "65d998877665544332211ccdd",
    groupTitle: "Project Freelance",
    createdBy: "client_001",
    members: ["user_123", "dev_partner_1", "client_001"],
    currency: "$",
    simplifiedDebts: [
      { from: "client_001", to: "user_123", amount: 1500 }, 
    ]
  },
  {
    _id: "65e554433221100998877eeff",
    groupTitle: "Sunday Cricket",
    createdBy: "vikram_sport",
    members: ["user_123", "vikram_sport", "arun_bat", "sanjay_bowl"],
    currency: "₹",
    simplifiedDebts: [
      { from: "user_123", to: "vikram_sport", amount: 200 } 
    ]
  }
];

// ==========================================
// 4. ACTIVITIES COLLECTION (Expenses & Settlements)
// (This is what you fetch by filtering groupId)
// ==========================================
export const DUMMY_ACTIVITIES = [
  // -- Goa Trip Activities --
  { _id: "act_1", groupId: "65a1234567890abcdef12345", type: "expense", desc: "Dinner at Thalassa", amount: 5600, by: "Priya M.", date: "Today, 8:30 PM", category: "Food" },
  { _id: "act_2", groupId: "65a1234567890abcdef12345", type: "settlement", desc: "Amit paid Rahul", amount: 2000, by: "Amit K.", date: "Yesterday", category: "Payment" },
  { _id: "act_3", groupId: "65a1234567890abcdef12345", type: "expense", desc: "Scooty Rental", amount: 3000, by: "Rahul S.", date: "Yesterday", category: "Travel" },

  // -- Flat Expenses Activities --
  { _id: "act_4", groupId: "65b9876543210fedcba54321", type: "expense", desc: "Electricity Bill", amount: 6300, by: "Varun", date: "Today, 10:00 AM", category: "Utils" },
  { _id: "act_5", groupId: "65b9876543210fedcba54321", type: "expense", desc: "Maid Salary", amount: 4000, by: "Sid", date: "2 days ago", category: "Home" },

  // -- Office Lunch Activities --
  { _id: "act_6", groupId: "65c112233445566778899aabb", type: "settlement", desc: "You paid John", amount: 15, by: "You", date: "Last Week", category: "Payment" },
  { _id: "act_7", groupId: "65c112233445566778899aabb", type: "expense", desc: "Burger King", amount: 45, by: "John", date: "Last Week", category: "Food" },

  // -- Freelance Activities --
  { _id: "act_8", groupId: "65d998877665544332211ccdd", type: "expense", desc: "Server Costs", amount: 300, by: "You", date: "Yesterday", category: "Utils" },
  { _id: "act_9", groupId: "65d998877665544332211ccdd", type: "expense", desc: "Design Assets", amount: 1500, by: "You", date: "Jan 20", category: "Fun" },

  // -- Cricket Activities --
  { _id: "act_10", groupId: "65e554433221100998877eeff", type: "expense", desc: "Turf Booking", amount: 1200, by: "Vikram", date: "Sunday", category: "Fun" },
];

// ==========================================
// 5. MESSAGES COLLECTION
// ==========================================
export const DUMMY_MESSAGES = [
  // -- Goa Trip Chat --
  { _id: "msg_1", groupId: "65a1234567890abcdef12345", senderId: "rahul_456", senderName: "Rahul", text: "Guys, when are we leaving?", timestamp: "10:30 AM" },
  { _id: "msg_2", groupId: "65a1234567890abcdef12345", senderId: "user_123", senderName: "You", text: "In 10 mins.", timestamp: "10:32 AM" },
  { _id: "msg_3", groupId: "65a1234567890abcdef12345", senderId: "priya_789", senderName: "Priya", text: "Ready!", timestamp: "10:35 AM" },

  // -- Flat Chat --
  { _id: "msg_4", groupId: "65b9876543210fedcba54321", senderId: "sid_202", senderName: "Sid", text: "Who left the AC on?", timestamp: "9:00 AM" },
  
  // -- Freelance Chat --
  { _id: "msg_5", groupId: "65d998877665544332211ccdd", senderId: "client_001", senderName: "Client", text: "Please add invoice.", timestamp: "Yesterday" },
];