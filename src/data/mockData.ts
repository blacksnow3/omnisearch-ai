export type CategoryType = "apps" | "contacts" | "files" | "images" | "messages" | "settings" | "web" | "calendar" | "notes";

export interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  category: CategoryType;
  icon: string;
  actions: ActionType[];
  timestamp?: string;
  preview?: string;
}

export interface ActionType {
  label: string;
  icon: string;
  action: string;
}

export const categoryConfig: Record<CategoryType, { label: string; icon: string; color: string }> = {
  apps: { label: "Apps", icon: "Grid3x3", color: "hsl(215, 95%, 58%)" },
  contacts: { label: "Contacts", icon: "Users", color: "hsl(145, 65%, 45%)" },
  files: { label: "Files", icon: "FileText", color: "hsl(38, 92%, 55%)" },
  images: { label: "Images", icon: "Image", color: "hsl(280, 70%, 60%)" },
  messages: { label: "Messages", icon: "MessageSquare", color: "hsl(170, 70%, 50%)" },
  settings: { label: "Settings", icon: "Settings", color: "hsl(220, 10%, 55%)" },
  web: { label: "Web", icon: "Globe", color: "hsl(200, 80%, 55%)" },
  calendar: { label: "Calendar", icon: "Calendar", color: "hsl(0, 72%, 55%)" },
  notes: { label: "Notes", icon: "StickyNote", color: "hsl(50, 85%, 55%)" },
};

export const mockResults: SearchResult[] = [
  // Apps
  { id: "a1", title: "Camera", subtitle: "Photo & Video", category: "apps", icon: "Camera", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }] },
  { id: "a2", title: "WhatsApp", subtitle: "Messaging", category: "apps", icon: "MessageCircle", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }] },
  { id: "a3", title: "Spotify", subtitle: "Music & Audio", category: "apps", icon: "Music", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }] },
  { id: "a4", title: "Maps", subtitle: "Navigation", category: "apps", icon: "MapPin", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }, { label: "Navigate", icon: "Navigation", action: "navigate" }] },
  { id: "a5", title: "Settings", subtitle: "System", category: "apps", icon: "Settings", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }] },
  { id: "a6", title: "Chrome", subtitle: "Browser", category: "apps", icon: "Globe", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }] },

  // Contacts
  { id: "c1", title: "John Smith", subtitle: "+1 555-0123", category: "contacts", icon: "User", actions: [{ label: "Call", icon: "Phone", action: "call" }, { label: "Message", icon: "MessageSquare", action: "message" }] },
  { id: "c2", title: "Alex Johnson", subtitle: "alex@email.com", category: "contacts", icon: "User", actions: [{ label: "Call", icon: "Phone", action: "call" }, { label: "Message", icon: "MessageSquare", action: "message" }] },
  { id: "c3", title: "Sarah Williams", subtitle: "+1 555-0456", category: "contacts", icon: "User", actions: [{ label: "Call", icon: "Phone", action: "call" }, { label: "Share", icon: "Share2", action: "share" }] },

  // Files
  { id: "f1", title: "Invoice_March_2026.pdf", subtitle: "Documents • 2.4 MB", category: "files", icon: "FileText", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }, { label: "Share", icon: "Share2", action: "share" }], timestamp: "2h ago" },
  { id: "f2", title: "Project_Proposal.docx", subtitle: "Documents • 1.1 MB", category: "files", icon: "FileText", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }, { label: "Copy", icon: "Copy", action: "copy" }], timestamp: "Yesterday" },
  { id: "f3", title: "Budget_2026.xlsx", subtitle: "Spreadsheets • 890 KB", category: "files", icon: "FileSpreadsheet", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }], timestamp: "3 days ago" },

  // Images
  { id: "i1", title: "Receipt - Coffee Shop", subtitle: "Screenshot • OCR detected", category: "images", icon: "Image", actions: [{ label: "View", icon: "Eye", action: "open" }, { label: "Share", icon: "Share2", action: "share" }], timestamp: "Today", preview: "Total: $14.50 — Latte, Croissant" },
  { id: "i2", title: "Boarding Pass - NYC", subtitle: "Screenshot • OCR detected", category: "images", icon: "Image", actions: [{ label: "View", icon: "Eye", action: "open" }], timestamp: "Last week", preview: "Flight UA234, Gate B12, Seat 14A" },

  // Messages
  { id: "m1", title: "Alex Johnson", subtitle: "Hey, are we still on for tonight?", category: "messages", icon: "MessageSquare", actions: [{ label: "Reply", icon: "Reply", action: "reply" }, { label: "Open", icon: "ExternalLink", action: "open" }], timestamp: "10 min ago" },
  { id: "m2", title: "Mom", subtitle: "Don't forget dinner on Sunday!", category: "messages", icon: "MessageSquare", actions: [{ label: "Reply", icon: "Reply", action: "reply" }], timestamp: "1h ago" },

  // Settings
  { id: "s1", title: "Wi-Fi", subtitle: "Network & Internet", category: "settings", icon: "Wifi", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }] },
  { id: "s2", title: "Bluetooth", subtitle: "Connected Devices", category: "settings", icon: "Bluetooth", actions: [{ label: "Toggle", icon: "ToggleLeft", action: "toggle" }] },
  { id: "s3", title: "Display & Brightness", subtitle: "Screen Settings", category: "settings", icon: "Sun", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }] },

  // Calendar
  { id: "cal1", title: "Team Standup", subtitle: "Today 9:00 AM — Zoom", category: "calendar", icon: "Calendar", actions: [{ label: "Join", icon: "Video", action: "open" }], timestamp: "In 2 hours" },
  { id: "cal2", title: "Dentist Appointment", subtitle: "Tomorrow 2:30 PM", category: "calendar", icon: "Calendar", actions: [{ label: "Navigate", icon: "Navigation", action: "navigate" }], timestamp: "Tomorrow" },

  // Notes
  { id: "n1", title: "Shopping List", subtitle: "Eggs, milk, bread, avocados...", category: "notes", icon: "StickyNote", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }, { label: "Copy", icon: "Copy", action: "copy" }], timestamp: "Modified today" },
  { id: "n2", title: "Meeting Notes - Q1 Review", subtitle: "Revenue up 23%, new targets set...", category: "notes", icon: "StickyNote", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }], timestamp: "Last Friday" },

  // Web
  { id: "w1", title: "React Documentation", subtitle: "react.dev — Recently visited", category: "web", icon: "Globe", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }], timestamp: "Today" },
  { id: "w2", title: "Tailwind CSS Docs", subtitle: "tailwindcss.com — Bookmarked", category: "web", icon: "Globe", actions: [{ label: "Open", icon: "ExternalLink", action: "open" }], timestamp: "Yesterday" },
];

export const quickSuggestions = [
  { label: "Camera", icon: "Camera", category: "apps" as CategoryType },
  { label: "John Smith", icon: "User", category: "contacts" as CategoryType },
  { label: "Wi-Fi Settings", icon: "Wifi", category: "settings" as CategoryType },
  { label: "Shopping List", icon: "StickyNote", category: "notes" as CategoryType },
];

export const nlCommands: Record<string, { action: string; target: string; response: string }> = {
  "open camera": { action: "open", target: "Camera", response: "Opening Camera..." },
  "call john": { action: "call", target: "John Smith", response: "Calling John Smith..." },
  "find pdf": { action: "search", target: "pdf", response: "Searching for PDF files..." },
  "open whatsapp": { action: "open", target: "WhatsApp", response: "Opening WhatsApp..." },
  "wifi settings": { action: "open", target: "Wi-Fi", response: "Opening Wi-Fi settings..." },
};
