import React, { useState, useEffect } from "react";
import { 
  Search, 
  Camera, 
  MessageSquare, 
  Phone, 
  Video, 
  MoreVertical, 
  Archive, 
  Plus, 
  Check, 
  ArrowUpRight, 
  ArrowDownLeft, 
  UserPlus, 
  X, 
  ChevronRight, 
  Smile, 
  Volume2, 
  VolumeX, 
  Users 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ReelsView from "./ReelsView";

const profileAvatar = "/src/assets/images/profile_avatar_1783800497504.jpg";

interface Contact {
  id: string;
  name: string;
  initials: string;
  color: string;
  handle: string;
  avatarUrl?: string;
  blocked?: boolean;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
  isGroup?: boolean;
  isActive?: boolean;
}

interface HomeViewsProps {
  isDarkMode: boolean;
  accentColor: string;
  contacts: Contact[];
  onSelectContact: (id: string) => void;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
  triggerToast: (msg: string) => void;
  onStartCall: (contactId: string, type: "audio" | "video") => void;
  onViewContactProfile: (contactId: string) => void;
  onStartNewChat: () => void;
  homeTab: string;
  setHomeTab: (tab: string) => void;
}

// Simulated status updates (stories)
const MOCK_STATUSES = [
  {
    id: "1",
    name: "Jenny Wilson",
    time: "4 minutes ago",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
    stories: [
      { type: "image", content: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80", caption: "Sunday morning coffee! ☕" },
      { type: "text", content: "Coding all night makes life exciting!", bg: "from-purple-600 to-indigo-700" }
    ]
  },
  {
    id: "2",
    name: "Neo Matsunyane",
    time: "32 minutes ago",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
    stories: [
      { type: "image", content: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&auto=format&fit=crop&q=80", caption: "Cruising down the city lights 🚗💨" }
    ]
  },
  {
    id: "4",
    name: "Zama Khumalo",
    time: "2 hours ago",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
    stories: [
      { type: "text", content: "Ending the day with a grateful heart... Goodnight world! ✨❤️", bg: "from-rose-500 to-pink-600" }
    ]
  },
  {
    id: "6",
    name: "Lerato Dlamini",
    time: "Yesterday",
    avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80",
    stories: [
      { type: "image", content: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=400&auto=format&fit=crop&q=80", caption: "Tech is building the future." }
    ]
  }
];

// Simulated call log list
const MOCK_CALL_HISTORY = [
  { id: "1", name: "Jenny Wilson", initials: "JW", color: "#EC4899", time: "Today, 11:24 AM", isIncoming: true, isVideo: true, missed: false },
  { id: "2", name: "Neo Matsunyane", initials: "NM", color: "#10B981", time: "Today, 09:15 AM", isIncoming: false, isVideo: false, missed: false },
  { id: "3", name: "Kagiso Ndlovu", initials: "KN", color: "#F59E0B", time: "Yesterday, 6:40 PM", isIncoming: true, isVideo: false, missed: true },
  { id: "4", name: "Office Work", initials: "OW", color: "#4F46E5", time: "July 10, 2:30 PM", isIncoming: true, isVideo: true, missed: false, isGroup: true },
  { id: "5", name: "Willard Purnell", initials: "WP", color: "#3B82F6", time: "July 8, 10:14 AM", isIncoming: false, isVideo: false, missed: false }
];

export default function HomeViews({
  isDarkMode,
  accentColor,
  contacts,
  onSelectContact,
  onOpenProfile,
  onOpenSettings,
  triggerToast,
  onStartCall,
  onViewContactProfile,
  onStartNewChat,
  homeTab,
  setHomeTab
}: HomeViewsProps) {

  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [emptyState, setEmptyState] = useState(false); // Toggle to simulate empty vs loaded states!
  
  // Status Viewer States
  const [activeStoryStatus, setActiveStoryStatus] = useState<any>(null);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [storyProgress, setStoryProgress] = useState(0);

  // Status/Story autoplay progress bar handler
  useEffect(() => {
    let timer: any;
    if (activeStoryStatus) {
      setStoryProgress(0);
      timer = setInterval(() => {
        setStoryProgress(prev => {
          if (prev >= 100) {
            // Move to next story item or close
            const activeContactStories = activeStoryStatus.stories;
            if (currentStoryIndex < activeContactStories.length - 1) {
              setCurrentStoryIndex(prevIndex => prevIndex + 1);
              return 0;
            } else {
              // End of this user's stories, close story viewer
              setActiveStoryStatus(null);
              setCurrentStoryIndex(0);
              return 0;
            }
          }
          return prev + 2.5; // Controls the speed of stories (approx 4 seconds per slide)
        });
      }, 100);
    }
    return () => clearInterval(timer);
  }, [activeStoryStatus, currentStoryIndex]);

  // Handle manual tab story click
  const handleStoryItemClick = (statusObj: any) => {
    setActiveStoryStatus(statusObj);
    setCurrentStoryIndex(0);
    setStoryProgress(0);
  };

  const handleNextStory = () => {
    if (currentStoryIndex < activeStoryStatus.stories.length - 1) {
      setCurrentStoryIndex(prev => prev + 1);
      setStoryProgress(0);
    } else {
      setActiveStoryStatus(null);
    }
  };

  const handlePrevStory = () => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(prev => prev - 1);
      setStoryProgress(0);
    }
  };

  // Filter contacts based on search query
  const filteredContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.handle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-grow flex flex-col h-full overflow-hidden select-none relative">
      
      {/* 1. Header Toolbar (Whatsapp/Hichat style) */}
      <div className={`h-16 px-4 flex items-center justify-between z-20 shrink-0 transition-all border-b ${
        isDarkMode ? "bg-[#141417]/95 border-white/5 shadow-md" : "bg-white/95 border-gray-200/80 shadow-sm"
      }`}>
        <div className="flex items-center gap-3">
          {/* Circular personal Profile Avatar button */}
          <button 
            onClick={onOpenProfile}
            className={`h-10 w-10 rounded-full flex items-center justify-center border ${isDarkMode ? "border-white/10" : "border-gray-200"} shadow-md overflow-hidden transition-all duration-300 shrink-0 cursor-pointer hover:scale-105 active:scale-95`}
            title="View Profile Settings"
          >
            <img src={profileAvatar} className="h-full w-full object-cover" alt="Profile" referrerPolicy="no-referrer" />
          </button>
          
          <div className="text-left">
            <h2 className={`text-sm font-black ${isDarkMode ? "text-white" : "text-gray-900"} leading-tight tracking-tight`}>
              Hichat
            </h2>
            <p className={`text-[10px] ${isDarkMode ? "text-white/45 font-semibold" : "text-gray-500 font-bold"} tracking-wide flex items-center gap-1`}>
              <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full inline-block animate-pulse" />
              <span>Connect & Chat</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Toggle Simulated Empty/Populated State Button */}
          <button
            onClick={() => {
              setEmptyState(!emptyState);
              triggerToast(`Switched to ${!emptyState ? "Empty State" : "Populated Chats"}`);
            }}
            className={`h-8 px-2.5 rounded-full text-[9px] font-bold border flex items-center gap-1 transition-all ${
              emptyState 
                ? "bg-amber-500/10 border-amber-500/20 text-amber-500" 
                : "bg-blue-500/10 border-blue-500/20 text-blue-500"
            }`}
            title="Toggle empty state representation"
          >
            <span>{emptyState ? "Load Chats" : "Simulate Empty"}</span>
          </button>

          <button
            onClick={() => setShowSearch(!showSearch)}
            className={`h-9 w-9 rounded-full flex items-center justify-center transition-all ${
              isDarkMode ? "hover:bg-white/5 text-white/80" : "hover:bg-gray-100 text-gray-700"
            }`}
            title="Search"
          >
            <Search className="h-4.5 w-4.5" />
          </button>

          <button
            onClick={onOpenSettings}
            className={`h-9 w-9 rounded-full flex items-center justify-center transition-all ${
              isDarkMode ? "hover:bg-white/5 text-white/80" : "hover:bg-gray-100 text-gray-700"
            }`}
            title="Developer Options"
          >
            <MoreVertical className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Collapsible Search bar */}
      <AnimatePresence>
        {showSearch && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 48, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={`px-4 flex items-center shrink-0 overflow-hidden border-b transition-colors ${
              isDarkMode ? "bg-[#1E1E22] border-white/5" : "bg-gray-50 border-gray-150"
            }`}
          >
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chats, names, or handles..."
                className="w-full bg-transparent text-xs outline-none border-none py-1.5 pl-8 pr-4"
              />
              <Search className="absolute left-1.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Sub-Navigation Tabs */}
      <div className={`flex shrink-0 border-b relative ${
        isDarkMode ? "bg-[#141417] border-white/5" : "bg-white border-gray-150"
      }`}>
        {["Chats", "Status", "Calls", "Reels"].map((tab) => {
          const active = homeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setHomeTab(tab)}
              className={`flex-1 py-3 text-center text-xs font-extrabold tracking-wide relative cursor-pointer transition-colors ${
                active 
                  ? (isDarkMode ? "text-white" : "text-gray-900") 
                  : (isDarkMode ? "text-white/40 hover:text-white/60" : "text-gray-400 hover:text-gray-600")
              }`}
            >
              <div className="flex items-center justify-center gap-1.5">
                <span>{tab}</span>
                {tab === "Chats" && !emptyState && (
                  <span className="h-4.5 min-w-[18px] px-1 rounded-full bg-blue-500 text-white text-[9px] font-black flex items-center justify-center font-mono">
                    3
                  </span>
                )}
                {tab === "Status" && (
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
                )}
              </div>
              {active && (
                <motion.div 
                  layoutId="activeTabUnderline"
                  className="absolute bottom-0 left-4 right-4 h-[3px] rounded-t-full"
                  style={{ backgroundColor: accentColor }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* 3. Content Scrollable Panel based on selected tab */}
      <div className="flex-1 overflow-y-auto scrollbar-none relative">
        
        {/* TAB 1: CHATS VIEW */}
        {homeTab === "Chats" && (
          <div className="h-full flex flex-col">
            {emptyState ? (
              /* EMPTY WELCOME STATE (Match Row 4, Screen 17 in UI Kit) */
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <div className="h-24 w-24 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center mb-6 shadow-inner animate-pulse">
                  <Smile className="h-12 w-12" />
                </div>
                <h3 className={`text-xl font-black mb-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                  Welcome! 👋
                </h3>
                <p className={`text-xs ${isDarkMode ? "text-white/50" : "text-gray-500"} leading-relaxed max-w-[240px] mx-auto mb-8`}>
                  Hichat connects you with family and friends. Start chatting now with your favorite people!
                </p>
                <button
                  onClick={onStartNewChat}
                  className="px-6 py-3 text-white font-bold text-xs rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95 flex items-center gap-2"
                  style={{ backgroundColor: accentColor }}
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Start New Chat</span>
                </button>
              </div>
            ) : (
              /* POPULATED CHAT LIST */
              <div className="divide-y divide-white/5 select-none">
                
                {/* Archived chats cell */}
                <button
                  onClick={() => triggerToast("Mock: Opening Archived Conversations...")}
                  className={`w-full py-3.5 px-4 flex items-center gap-4 transition-colors ${
                    isDarkMode ? "hover:bg-white/2" : "hover:bg-gray-50"
                  }`}
                >
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                    isDarkMode ? "bg-white/5 text-gray-400" : "bg-gray-100 text-gray-500"
                  }`}>
                    <Archive className="h-5 w-5" />
                  </div>
                  <span className={`text-xs font-bold tracking-tight flex-1 text-left ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                    Archived Conversations
                  </span>
                  <span className={`text-[10px] font-bold ${isDarkMode ? "text-white/40" : "text-gray-400"} font-mono`}>
                    12
                  </span>
                </button>

                {/* Contacts List Grid */}
                {filteredContacts.map((contact) => {
                  return (
                    <div
                      key={contact.id}
                      onClick={() => onSelectContact(contact.id)}
                      className={`w-full py-3.5 px-4 flex items-center gap-3.5 transition-all cursor-pointer ${
                        isDarkMode ? "hover:bg-white/2 border-white/2 border-b" : "hover:bg-gray-50 border-gray-100 border-b"
                      }`}
                    >
                      {/* Avatar container with status dot */}
                      <div className="relative shrink-0">
                        {contact.isGroup ? (
                          /* Group overlapped double avatar */
                          <div className="h-10 w-10 relative">
                            <div className="absolute top-0 left-0 h-7 w-7 rounded-full bg-blue-500 border-2 border-white dark:border-[#0F0F12] overflow-hidden flex items-center justify-center text-[10px] font-black text-white shadow">
                              {contact.initials[0]}
                            </div>
                            <div className="absolute bottom-0 right-0 h-7 w-7 rounded-full bg-emerald-500 border-2 border-white dark:border-[#0F0F12] overflow-hidden flex items-center justify-center text-[10px] font-black text-white shadow">
                              {contact.initials[1] || "G"}
                            </div>
                          </div>
                        ) : (
                          /* Single Avatar */
                          <div 
                            className="h-10 w-10 rounded-full overflow-hidden flex items-center justify-center text-sm font-black text-white shadow-sm shrink-0 relative"
                            style={{ backgroundColor: contact.avatarUrl ? "transparent" : contact.color }}
                          >
                            {contact.avatarUrl ? (
                              <img src={contact.avatarUrl} className="h-full w-full object-cover" alt="Avatar" />
                            ) : (
                              <span>{contact.initials}</span>
                            )}
                          </div>
                        )}
                        
                        {/* Green online active badge */}
                        {contact.isActive && !contact.isGroup && (
                          <span className="absolute bottom-0 right-0 h-3 w-3 bg-emerald-500 border-2 border-white dark:border-[#0F0F12] rounded-full shadow-md" />
                        )}
                      </div>

                      {/* Middle Details */}
                      <div className="flex-1 min-w-0 text-left">
                        <div className="flex items-center justify-between">
                          <h4 className={`text-xs font-black truncate tracking-tight ${isDarkMode ? "text-white" : "text-[#111827]"}`}>
                            {contact.name}
                          </h4>
                          <span className={`text-[9px] font-bold ${isDarkMode ? "text-white/30" : "text-gray-400"} font-mono`}>
                            {contact.lastMessageTime || "12:30 PM"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between mt-1">
                          <p className={`text-[11px] truncate ${
                            contact.unreadCount && contact.unreadCount > 0
                              ? (isDarkMode ? "text-white/90 font-semibold" : "text-gray-900 font-bold")
                              : (isDarkMode ? "text-white/45" : "text-gray-500")
                          }`}>
                            {contact.lastMessage || "Click to open conversation"}
                          </p>
                          
                          {/* Unread message count badge */}
                          {contact.unreadCount && contact.unreadCount > 0 ? (
                            <span className="h-4.5 min-w-[18px] px-1 rounded-full text-[9px] text-white font-black flex items-center justify-center font-mono shrink-0 animate-pulse"
                              style={{ backgroundColor: accentColor }}
                            >
                              {contact.unreadCount}
                            </span>
                          ) : (
                            <Check className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: STATUS VIEW */}
        {homeTab === "Status" && (
          <div className="p-4 space-y-5 select-none text-left">
            
            {/* My Status header card */}
            <div className="flex items-center gap-4 py-1.5">
              <div className="relative shrink-0">
                <div className="h-12 w-12 rounded-full overflow-hidden border-2 border-blue-500 shadow shadow-blue-500/20">
                  <img src={profileAvatar} className="h-full w-full object-cover" alt="My Profile" referrerPolicy="no-referrer" />
                </div>
                {/* Plus circle badge */}
                <button 
                  onClick={() => triggerToast("Select photo to add to your status story...")}
                  className="absolute bottom-0 right-0 h-4.5 w-4.5 bg-blue-500 rounded-full border-2 border-white dark:border-[#0F0F12] flex items-center justify-center text-white shadow-md cursor-pointer active:scale-90"
                >
                  <Plus className="h-2.5 w-2.5 stroke-[3]" />
                </button>
              </div>
              <div>
                <h4 className={`text-xs font-black ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                  My Status
                </h4>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  Tap to add status update
                </p>
              </div>
            </div>

            {/* Title separator */}
            <h5 className="text-[9px] uppercase tracking-wider font-extrabold text-gray-500">
              Recent Updates
            </h5>

            {/* List of contact status stories */}
            <div className="space-y-4">
              {MOCK_STATUSES.map((statusObj) => {
                const numStories = statusObj.stories.length;
                return (
                  <button
                    key={statusObj.id}
                    onClick={() => handleStoryItemClick(statusObj)}
                    className={`w-full flex items-center gap-4 py-1.5 text-left cursor-pointer transition-transform duration-200 active:scale-[0.98]`}
                  >
                    {/* Ring segmented status border */}
                    <div className="relative shrink-0">
                      <div 
                        className="h-12.5 w-12.5 rounded-full flex items-center justify-center border-2 border-emerald-500 bg-transparent"
                        style={{
                          borderStyle: numStories > 1 ? "dashed" : "solid"
                        }}
                      >
                        <div className="h-10.5 w-10.5 rounded-full overflow-hidden">
                          <img src={statusObj.avatarUrl} className="h-full w-full object-cover" alt={statusObj.name} />
                        </div>
                      </div>
                    </div>

                    <div className="flex-1">
                      <h4 className={`text-xs font-black ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                        {statusObj.name}
                      </h4>
                      <p className="text-[10px] text-gray-500 mt-0.5">
                        {statusObj.time}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: CALLS VIEW */}
        {homeTab === "Calls" && (
          <div className="p-1 text-left divide-y divide-white/5">
            {MOCK_CALL_HISTORY.map((call) => {
              return (
                <div
                  key={call.id}
                  className={`py-3.5 px-4 flex items-center justify-between gap-4 transition-colors ${
                    isDarkMode ? "hover:bg-white/2" : "hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    {/* Avatar */}
                    <div 
                      className="h-10 w-10 rounded-full flex items-center justify-center text-sm font-black text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: call.color }}
                    >
                      {call.initials}
                    </div>

                    <div>
                      <h4 className={`text-xs font-black ${isDarkMode ? "text-white" : "text-[#111827]"}`}>
                        {call.name}
                      </h4>
                      <p className="text-[10px] text-gray-500 mt-1 flex items-center gap-1 font-semibold">
                        {call.isIncoming ? (
                          <ArrowDownLeft className={`h-3.5 w-3.5 ${call.missed ? "text-red-500" : "text-emerald-500"}`} />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5 text-blue-500" />
                        )}
                        <span>{call.time}</span>
                      </p>
                    </div>
                  </div>

                  {/* Calling CTA actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onStartCall(call.id, "audio")}
                      className={`h-9 w-9 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
                        isDarkMode ? "hover:bg-white/5 text-blue-400" : "hover:bg-gray-100 text-blue-600"
                      }`}
                    >
                      <Phone className="h-4.5 w-4.5" />
                    </button>
                    <button
                      onClick={() => onStartCall(call.id, "video")}
                      className={`h-9 w-9 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
                        isDarkMode ? "hover:bg-white/5 text-emerald-400" : "hover:bg-gray-100 text-emerald-600"
                      }`}
                    >
                      <Video className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 4: REELS VIEW */}
        {homeTab === "Reels" && (
          <ReelsView
            isDarkMode={isDarkMode}
            accentColor={accentColor}
            triggerToast={triggerToast}
          />
        )}

      </div>

      {/* 4. Floating Action Message Button */}
      {homeTab !== "Reels" && (
        <button
          onClick={onStartNewChat}
          className="absolute bottom-6 right-6 h-14 w-14 rounded-full text-white shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer z-30"
          style={{ backgroundColor: accentColor }}
          title="Start Chat / Select Contact"
        >
          <MessageSquare className="h-6 w-6 stroke-[2]" />
        </button>
      )}

      {/* 5. STORY / STATUS FULL-SCREEN PRESENTATION MODAL */}
      <AnimatePresence>
        {activeStoryStatus && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-0 bg-black z-50 flex flex-col justify-between overflow-hidden text-white"
          >
            {/* Top Bar with Segmented Progress lines */}
            <div className="px-4 pt-4 shrink-0 space-y-3.5 bg-gradient-to-b from-black/80 to-transparent pb-6 z-10">
              <div className="flex items-center gap-1.5">
                {activeStoryStatus.stories.map((_: any, idx: number) => {
                  let progressVal = 0;
                  if (idx < currentStoryIndex) progressVal = 100;
                  if (idx === currentStoryIndex) progressVal = storyProgress;
                  return (
                    <div key={idx} className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-white transition-all duration-100 ease-linear"
                        style={{ width: `${progressVal}%` }}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Status Author info */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full overflow-hidden border border-white/25">
                    <img src={activeStoryStatus.avatarUrl} className="h-full w-full object-cover" alt="" />
                  </div>
                  <div className="text-left">
                    <h4 className="text-xs font-bold leading-tight">{activeStoryStatus.name}</h4>
                    <p className="text-[9px] text-white/60 font-semibold">{activeStoryStatus.time}</p>
                  </div>
                </div>

                <button 
                  onClick={() => setActiveStoryStatus(null)}
                  className="p-1 rounded-full bg-white/5 hover:bg-white/10"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            {/* Story Middle Body */}
            <div className="flex-1 flex items-center justify-center relative px-4 select-none">
              
              {/* Tap overlays left/right to move story */}
              <div 
                onClick={handlePrevStory}
                className="absolute left-0 top-0 bottom-0 w-1/4 z-20 cursor-pointer"
              />
              <div 
                onClick={handleNextStory}
                className="absolute right-0 top-0 bottom-0 w-1/4 z-20 cursor-pointer"
              />

              {activeStoryStatus.stories[currentStoryIndex].type === "image" ? (
                /* Image Story */
                <div className="h-full w-full flex flex-col justify-center items-center">
                  <img 
                    src={activeStoryStatus.stories[currentStoryIndex].content} 
                    className="max-h-[75%] max-w-full rounded-2xl object-contain shadow-2xl" 
                    alt="" 
                  />
                  {activeStoryStatus.stories[currentStoryIndex].caption && (
                    <p className="absolute bottom-10 left-6 right-6 text-center text-xs font-bold bg-black/60 backdrop-blur-md px-4 py-2.5 rounded-full">
                      {activeStoryStatus.stories[currentStoryIndex].caption}
                    </p>
                  )}
                </div>
              ) : (
                /* Colored Text Story */
                <div className={`h-[60%] w-full rounded-[24px] bg-gradient-to-br ${activeStoryStatus.stories[currentStoryIndex].bg} flex items-center justify-center p-8 text-center shadow-2xl`}>
                  <p className="text-lg font-extrabold italic leading-relaxed text-white">
                    {activeStoryStatus.stories[currentStoryIndex].content}
                  </p>
                </div>
              )}
            </div>

            {/* Reply Input Bar */}
            <div className="p-4 bg-gradient-to-t from-black/80 to-transparent shrink-0 flex items-center gap-2">
              <input 
                type="text"
                placeholder="Send reply..."
                className="flex-1 bg-white/10 text-xs text-white rounded-full h-10 px-4 border border-white/10 outline-none focus:bg-white/15"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    triggerToast(`Status reply sent to ${activeStoryStatus.name}`);
                    setActiveStoryStatus(null);
                  }
                }}
              />
              <button 
                onClick={() => {
                  triggerToast(`Status reply sent to ${activeStoryStatus.name}`);
                  setActiveStoryStatus(null);
                }}
                className="h-10 px-4 bg-white/10 hover:bg-white/20 rounded-full text-xs font-bold"
              >
                Send
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
