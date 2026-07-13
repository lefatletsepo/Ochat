import React, { useState, useRef, useEffect } from "react";
import { db, auth } from "./lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  query, 
  orderBy, 
  getDocs, 
  getDoc
} from "firebase/firestore";
import { 
  Smartphone, 
  Layers, 
  Palette, 
  Settings, 
  Sun, 
  Moon, 
  Terminal, 
  FileCode, 
  Sliders, 
  CheckCircle2, 
  Copy, 
  Plus, 
  Download,
  Folder,
  File,
  ChevronRight,
  Info,
  Sparkles,
  Smartphone as PhoneIcon,
  Globe,
  Grid,
  Menu,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { androidCodebase, AndroidFile } from "./androidCodebase";

// Import modular subviews
import OnboardingFlow from "./components/OnboardingFlow";
import HomeViews from "./components/HomeViews";
import ChatViews from "./components/ChatViews";
import ContactProfileView from "./components/ContactProfileView";
import ProfileView from "./components/ProfileView";

const profileAvatar = "/src/assets/images/profile_avatar_1783800497504.jpg";

interface Message {
  id: string;
  text: string;
  time: string;
  isSent: boolean;
  isVoiceNote?: boolean;
  duration?: string;
  durationSeconds?: number;
  reactions?: string[];
  imageUrl?: string;
  audioUrl?: string;
}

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

const PRESETS = [
  { name: "Clean Indigo", hex: "#4F46E5", hover: "hover:bg-[#4F46E5]/10" },
  { name: "Apple Blue", hex: "#007AFF", hover: "hover:bg-[#007AFF]/10" },
  { name: "Emerald Green", hex: "#10B981", hover: "hover:bg-[#10B981]/10" },
  { name: "Coral Sunset", hex: "#FF7F50", hover: "hover:bg-[#FF7F50]/10" },
  { name: "Cyberpunk Pink", hex: "#EC4899", hover: "hover:bg-[#EC4899]/10" },
  { name: "Amber Gold", hex: "#F59E0B", hover: "hover:bg-[#F59E0B]/10" }
];

export default function App() {
  // Global States
  const [accentColor, setAccentColor] = useState(() => localStorage.getItem("hichat_accentColor") || "#007AFF");
  const [currentView, setCurrentView] = useState<string>("splash"); // Start from Splash Screen
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem("hichat_isDarkMode") === "true");
  const [isHighContrast, setIsHighContrast] = useState(() => localStorage.getItem("hichat_isHighContrast") === "true");
  const [showToast, setShowToast] = useState<string | null>(null);

  // Profile data state
  const [profileName, setProfileName] = useState(() => localStorage.getItem("hichat_profileName") || "");
  const [profileHandle, setProfileHandle] = useState(() => localStorage.getItem("hichat_profileHandle") || "");
  const [profileStatus, setProfileStatus] = useState(() => localStorage.getItem("hichat_profileStatus") || "Always available, just contact me 💌");

  // Save changes to localStorage via effects
  useEffect(() => {
    localStorage.setItem("hichat_accentColor", accentColor);
  }, [accentColor]);

  useEffect(() => {
    localStorage.setItem("hichat_isDarkMode", String(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem("hichat_isHighContrast", String(isHighContrast));
  }, [isHighContrast]);

  useEffect(() => {
    localStorage.setItem("hichat_profileName", profileName);
    if (profileName) {
      // derive/update handle if empty
      if (!profileHandle) {
        setProfileHandle("@" + profileName.toLowerCase().replace(/\s+/g, "_"));
      }
    }
  }, [profileName]);

  useEffect(() => {
    localStorage.setItem("hichat_profileHandle", profileHandle);
  }, [profileHandle]);

  useEffect(() => {
    localStorage.setItem("hichat_profileStatus", profileStatus);
  }, [profileStatus]);

  // Code Explorer states
  const [selectedFile, setSelectedFile] = useState<AndroidFile>(androidCodebase[0]);
  const [copied, setCopied] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>("Java Classes");
  
  // Mobile Drawers
  const [mobileLeftMenu, setMobileLeftMenu] = useState(false);
  const [mobileRightMenu, setMobileRightMenu] = useState(false);

  // Home Tab State
  const [homeTab, setHomeTab] = useState("Chats");

  const triggerToast = (message: string) => {
    setShowToast(message);
    setTimeout(() => {
      setShowToast(null);
    }, 2200);
  };

  // Contacts Seed representing the Hichat design (Row 4, Screen 18)
  // Contacts State
  const [contacts, setContacts] = useState<Contact[]>(() => {
    const saved = localStorage.getItem("hichat_contacts");
    if (saved) return JSON.parse(saved);
    return [
      { id: "1", name: "Jenny Wilson", initials: "JW", color: "#EC4899", handle: "@jenny_w", avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80", lastMessage: "Sharing our amazing memories at Havana Cafe!", lastMessageTime: "11:24 AM", unreadCount: 1, isActive: true },
      { id: "2", name: "Aileen Fulbright", initials: "AF", color: "#10B981", handle: "@aileen_f", lastMessage: "Wow, this is a beautiful chat app!", lastMessageTime: "10:15 AM", unreadCount: 0, isActive: true },
      { id: "3", name: "Office Work (Team)", initials: "OW", color: "#4F46E5", handle: "@office_group", lastMessage: "Let's align on the Hichat presentation", lastMessageTime: "Yesterday", unreadCount: 2, isGroup: true },
      { id: "4", name: "Alfonso Schuessler", initials: "AS", color: "#F59E0B", handle: "@alfonso_s", lastMessage: "Always coding!", lastMessageTime: "Yesterday", unreadCount: 0, isActive: false },
      { id: "5", name: "Fredo Varner", initials: "FV", color: "#8B5CF6", handle: "@fredo_v", lastMessage: "Thank you so much Andrew! 🙏", lastMessageTime: "July 10", unreadCount: 0, isActive: true },
      { id: "6", name: "My Beloved Family", initials: "BF", color: "#EF4444", handle: "@family_group", lastMessage: "Zama: Good morning family! ❤️", lastMessageTime: "July 8", unreadCount: 0, isGroup: true },
      { id: "7", name: "Willard Purnell", initials: "WP", color: "#3B82F6", handle: "@willard_p", lastMessage: "Check out the design specs", lastMessageTime: "July 5", unreadCount: 0, isActive: false },
      { id: "8", name: "Annabel Rohan", initials: "AR", color: "#EC4899", handle: "@annabel_r", lastMessage: "See you at Havana Restaurant at 7!", lastMessageTime: "July 1", unreadCount: 0, isActive: true },
    ];
  });

  // Selected Active Chat Contact ID (Defaults to Jenny Wilson)
  const [activeContactId, setActiveContactId] = useState<string | null>("1");

  // Call duration state
  const [audioCallState, setAudioCallState] = useState({ active: false, duration: "05:46", callType: "audio" });

  // Conversation threads dictionary
  const [conversations, setConversations] = useState<Record<string, Message[]>>(() => {
    const saved = localStorage.getItem("hichat_conversations");
    if (saved) return JSON.parse(saved);
    return {
      "1": [
        { id: "101", text: "Hi, good morning Jenny Wilson!", time: "09:41 AM", isSent: false },
        { id: "102", text: "Haven't seen you in a long time since we were in college. How have you been? 🎓", time: "09:42 AM", isSent: false },
        { id: "103", text: "Hello Andrew! I am doing great! How about you?", time: "09:45 AM", isSent: true },
        { id: "104", text: "I'm planning to hang out with our old friends while studying at Havana Restaurant Saturday at 19 PM 🍔🍕", time: "11:20 AM", isSent: false },
        { id: "105", text: "", time: "11:24 AM", isSent: true, isVoiceNote: true, duration: "0:24", durationSeconds: 24 }
      ],
      "2": [
        { id: "201", text: "Aileen, the Ochat linter builds successfully!", time: "10:14 AM", isSent: true },
        { id: "202", text: "Wow, this is a beautiful chat app! Let's ship it.", time: "10:15 AM", isSent: false }
      ],
      "3": [
        { id: "301", text: "Welcome developers! Aligning on the Hichat presentation deck.", time: "Yesterday", isSent: false }
      ]
    };
  });

  // Firebase auth state tracking
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Helper to seed Firestore default database
  const seedDefaultChats = async () => {
    const defaultContacts = [
      { id: "1", name: "Jenny Wilson", initials: "JW", color: "#EC4899", handle: "@jenny_w", avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80", lastMessage: "Sharing our amazing memories at Havana Cafe!", lastMessageTime: "11:24 AM", unreadCount: 1, isActive: true },
      { id: "2", name: "Aileen Fulbright", initials: "AF", color: "#10B981", handle: "@aileen_f", lastMessage: "Wow, this is a beautiful chat app!", lastMessageTime: "10:15 AM", unreadCount: 0, isActive: true },
      { id: "3", name: "Office Work (Team)", initials: "OW", color: "#4F46E5", handle: "@office_group", lastMessage: "Let's align on the Hichat presentation", lastMessageTime: "Yesterday", unreadCount: 2, isGroup: true },
      { id: "4", name: "Alfonso Schuessler", initials: "AS", color: "#F59E0B", handle: "@alfonso_s", lastMessage: "Always coding!", lastMessageTime: "Yesterday", unreadCount: 0, isActive: false },
      { id: "5", name: "Fredo Varner", initials: "FV", color: "#8B5CF6", handle: "@fredo_v", lastMessage: "Thank you so much Andrew! 🙏", lastMessageTime: "July 10", unreadCount: 0, isActive: true },
      { id: "6", name: "My Beloved Family", initials: "BF", color: "#EF4444", handle: "@family_group", lastMessage: "Zama: Good morning family! ❤️", lastMessageTime: "July 8", unreadCount: 0, isGroup: true },
      { id: "7", name: "Willard Purnell", initials: "WP", color: "#3B82F6", handle: "@willard_p", lastMessage: "Check out the design specs", lastMessageTime: "July 5", unreadCount: 0, isActive: false },
      { id: "8", name: "Annabel Rohan", initials: "AR", color: "#EC4899", handle: "@annabel_r", lastMessage: "See you at Havana Restaurant at 7!", lastMessageTime: "July 1", unreadCount: 0, isActive: true },
    ];

    for (const contact of defaultContacts) {
      await setDoc(doc(db, "chats", contact.id), contact);
    }

    const defaultMessages: Record<string, any[]> = {
      "1": [
        { id: "101", text: "Hi, good morning Jenny Wilson!", time: "09:41 AM", isSent: false },
        { id: "102", text: "Haven't seen you in a long time since we were in college. How have you been? 🎓", time: "09:42 AM", isSent: false },
        { id: "103", text: "Hello Andrew! I am doing great! How about you?", time: "09:45 AM", isSent: true },
        { id: "104", text: "I'm planning to hang out with our old friends while studying at Havana Restaurant Saturday at 19 PM 🍔🍕", time: "11:20 AM", isSent: false },
        { id: "105", text: "", time: "11:24 AM", isSent: true, isVoiceNote: true, duration: "0:24", durationSeconds: 24 }
      ],
      "2": [
        { id: "201", text: "Aileen, the Ochat linter builds successfully!", time: "10:14 AM", isSent: true },
        { id: "202", text: "Wow, this is a beautiful chat app! Let's ship it.", time: "10:15 AM", isSent: false }
      ],
      "3": [
        { id: "301", text: "Welcome developers! Aligning on the Hichat presentation deck.", time: "Yesterday", isSent: false }
      ]
    };

    for (const chatId of Object.keys(defaultMessages)) {
      const list = defaultMessages[chatId];
      for (const msg of list) {
        await setDoc(doc(db, "chats", chatId, "messages", msg.id), {
          ...msg,
          senderId: msg.isSent ? "admin_test" : "other_user",
          createdAt: new Date().toISOString()
        });
      }
    }
  };

  // Auth State Changed & Real-Time Sync Effect
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        setProfileName(user.displayName || "Google User");
        const formattedHandle = "@" + (user.displayName || "user").toLowerCase().replace(/\s+/g, "_");
        setProfileHandle(formattedHandle);
        if (user.photoURL) {
          localStorage.setItem("hichat_profileAvatar", user.photoURL);
        }

        // Listen to chats collection in Firestore
        const unsubChats = onSnapshot(collection(db, "chats"), async (snapshot) => {
          if (snapshot.empty) {
            await seedDefaultChats();
          } else {
            const list: Contact[] = [];
            snapshot.forEach((doc) => {
              list.push(doc.data() as Contact);
            });
            setContacts(list);
          }
        });

        return () => {
          unsubChats();
        };
      }
    });
    return () => unsubscribe();
  }, []);

  // Real-Time Active Chat Message Listener
  useEffect(() => {
    if (!currentUser || !activeContactId) return;

    const messagesQuery = query(
      collection(db, "chats", activeContactId, "messages"),
      orderBy("createdAt", "asc")
    );

    const unsubMessages = onSnapshot(messagesQuery, (snapshot) => {
      const list: Message[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        list.push({
          id: data.id,
          text: data.text || "",
          time: data.time || "",
          isSent: data.senderId === currentUser.uid || data.senderId === "admin_test",
          isVoiceNote: data.isVoiceNote,
          duration: data.duration,
          durationSeconds: data.durationSeconds,
          audioUrl: data.audioUrl,
          imageUrl: data.imageUrl,
          reactions: data.reactions
        });
      });

      setConversations(prev => ({
        ...prev,
        [activeContactId]: list
      }));
    });

    return () => unsubMessages();
  }, [activeContactId, currentUser]);

  useEffect(() => {
    localStorage.setItem("hichat_contacts", JSON.stringify(contacts));
  }, [contacts]);

  useEffect(() => {
    localStorage.setItem("hichat_conversations", JSON.stringify(conversations));
  }, [conversations]);

  // Handle send message logic with direct Firestore support
  const handleSendMessage = async (text: string, options: Partial<Message> = {}) => {
    if (!activeContactId) return;

    const activeChatKey = activeContactId;
    const timeNow = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    });

    const msgId = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const newMsg: Message = {
      id: msgId,
      text,
      time: timeNow,
      isSent: true,
      ...options
    };

    if (currentUser) {
      const messageDocRef = doc(db, "chats", activeChatKey, "messages", msgId);
      const payload = {
        id: msgId,
        text: text || "",
        time: timeNow,
        senderId: currentUser.uid,
        senderName: currentUser.displayName || "Me",
        isVoiceNote: options.isVoiceNote || false,
        duration: options.duration || "",
        durationSeconds: options.durationSeconds || 0,
        audioUrl: options.audioUrl || "",
        imageUrl: options.imageUrl || "",
        createdAt: new Date().toISOString()
      };

      try {
        await setDoc(messageDocRef, payload);
        
        // Update last message in active chat metadata
        const chatDocRef = doc(db, "chats", activeChatKey);
        await setDoc(chatDocRef, {
          lastMessage: text || (options.isVoiceNote ? "🎙️ Voice Note" : "Sent an attachment"),
          lastMessageTime: timeNow,
          unreadCount: 0
        }, { merge: true });
      } catch (err) {
        console.error("Failed to write message:", err);
      }
    } else {
      // Local fallback
      setConversations(prev => ({
        ...prev,
        [activeChatKey]: [...(prev[activeChatKey] || []), newMsg]
      }));

      setContacts(prev => prev.map(c => {
        if (c.id === activeChatKey) {
          return {
            ...c,
            lastMessage: text || (options.isVoiceNote ? "🎙️ Voice Note" : "Sent an attachment"),
            lastMessageTime: timeNow,
            unreadCount: 0
          };
        }
        return c;
      }));
    }
  };

  // List of all 18 screens in the UI Kit sidebar
  const UI_KIT_SCREENS = [
    { id: "splash", name: "1. Splash Loader", category: "Onboarding Flow", badge: "Pulsing" },
    { id: "welcome", name: "2. Welcome Onboard", category: "Onboarding Flow", badge: "Interactive" },
    { id: "landing_options", name: "3. Landing / Socials", category: "Onboarding Flow", badge: "Socials" },
    { id: "login_phone", name: "4. Login Phone", category: "Onboarding Flow", badge: "Keypad" },
    { id: "login_pin", name: "5. Login PIN", category: "Onboarding Flow", badge: "Secure" },
    { id: "register_phone", name: "6. Create Account", category: "Onboarding Flow", badge: "Form" },
    { id: "otp_verification", name: "7. OTP verification", category: "Onboarding Flow", badge: "Countdown" },
    { id: "fill_profile", name: "8. Fill Profile Info", category: "Onboarding Flow", badge: "Avatar" },
    { id: "create_pin", name: "9. Set Account PIN", category: "Onboarding Flow", badge: "Dialpad" },
    { id: "set_fingerprint", name: "10. Fingerprint scan", category: "Onboarding Flow", badge: "Hold-Scan" },
    { id: "success", name: "11. Success screen", category: "Onboarding Flow", badge: "Auto" },
    
    { id: "home_chats", name: "12. Hichat Home Chats", category: "Messenger Hub", badge: "Tabs" },
    { id: "home_status", name: "13. Status Stories", category: "Messenger Hub", badge: "Autoplay" },
    { id: "home_calls", name: "14. Voice/Video logs", category: "Messenger Hub", badge: "Active" },
    { id: "select_contact", name: "15. Select contact list", category: "Messenger Hub", badge: "Search" },
    
    { id: "chat", name: "16. Chat Detail Screen", category: "Rich Interface", badge: "Bubbles" },
    { id: "audio_call", name: "17. Voice calling ring", category: "Rich Interface", badge: "Pulsing" },
    { id: "video_call", name: "18. Video calling stream", category: "Rich Interface", badge: "Webcam" },
    { id: "contact_profile", name: "19. Contact profile bio", category: "Rich Interface", badge: "Details" },
    { id: "profile", name: "20. My settings profile", category: "Rich Interface", badge: "Form" },
  ];

  // Grouped list of android source code files
  const groupedFiles = androidCodebase.reduce((acc, file) => {
    const cat = file.category || "Java Classes";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(file);
    return acc;
  }, {} as Record<string, typeof androidCodebase>);

  // Handle direct sidebar screen selection click
  const handleSelectScreen = (screenId: string) => {
    setMobileLeftMenu(false);
    if (screenId === "home_chats") {
      setCurrentView("home");
      setHomeTab("Chats");
    } else if (screenId === "home_status") {
      setCurrentView("home");
      setHomeTab("Status");
    } else if (screenId === "home_calls") {
      setCurrentView("home");
      setHomeTab("Calls");
    } else {
      setCurrentView(screenId);
    }
    triggerToast(`Switched preview to: ${screenId.toUpperCase().replace("_", " ")}`);
  };

  // Copy Android Code helper
  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.code);
    setCopied(true);
    triggerToast("Android Source Code copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`min-h-screen w-full flex items-center justify-center transition-all duration-300 font-sans ${
      isDarkMode ? "bg-[#09090B]" : "bg-[#F3F4F6]"
    }`}>
      <div className={`w-full max-w-md min-h-screen md:min-h-[85vh] md:max-h-[92vh] md:rounded-[40px] md:shadow-2xl md:border ${
        isDarkMode 
          ? "bg-[#0F0F12] border-white/10 text-gray-200" 
          : "bg-white border-gray-200 text-gray-800"
      } flex flex-col overflow-hidden relative shadow-2xl`}>

        {/* ACTIVE VIEW RENDERING */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
            
            {/* IF ONBOARDING SCENE */}
            {UI_KIT_SCREENS.filter(s => s.category === "Onboarding Flow").map(s => s.id).includes(currentView) && (
              <OnboardingFlow
                isDarkMode={isDarkMode}
                accentColor={accentColor}
                currentScreen={currentView}
                setCurrentScreen={setCurrentView}
                profileName={profileName}
                setProfileName={setProfileName}
                profileHandle={profileHandle}
                setProfileHandle={setProfileHandle}
                profileStatus={profileStatus}
                setProfileStatus={setProfileStatus}
                onComplete={() => {
                  setCurrentView("home");
                  triggerToast("Onboarding Complete! Logged into Hichat Chats");
                }}
                triggerToast={triggerToast}
              />
            )}

            {/* MAIN APP HOME VIEW */}
            {currentView === "home" && (
              <HomeViews
                isDarkMode={isDarkMode}
                accentColor={accentColor}
                contacts={contacts}
                onSelectContact={(contactId) => {
                  setActiveContactId(contactId);
                  setCurrentView("chat");
                }}
                onOpenProfile={() => setCurrentView("profile")}
                onOpenSettings={() => setMobileRightMenu(true)}
                triggerToast={triggerToast}
                onStartCall={(contactId, type) => {
                  setActiveContactId(contactId);
                  setAudioCallState({ active: true, duration: "00:00", callType: type });
                  setCurrentView(type === "audio" ? "audio_call" : "video_call");
                }}
                onViewContactProfile={(contactId) => {
                  setActiveContactId(contactId);
                  setCurrentView("contact_profile");
                }}
                onStartNewChat={() => setCurrentView("select_contact")}
                homeTab={homeTab}
                setHomeTab={setHomeTab}
              />
            )}

            {/* SELECT CONTACT CHATS */}
            {currentView === "select_contact" && (
              <ChatViews
                isDarkMode={isDarkMode}
                accentColor={accentColor}
                contacts={contacts}
                activeContactId={activeContactId}
                onBackToHome={() => setCurrentView("home")}
                messages={conversations[activeContactId || "1"] || []}
                onSendMessage={handleSendMessage}
                triggerToast={triggerToast}
                currentView={currentView}
                setCurrentView={setCurrentView}
                onViewContactProfile={(id) => {
                  setActiveContactId(id);
                  setCurrentView("contact_profile");
                }}
                audioCallState={audioCallState}
                setAudioCallState={setAudioCallState}
              />
            )}

            {/* ACTIVE RECIPIENT CHAT SCREEN */}
            {currentView === "chat" && (
              <ChatViews
                isDarkMode={isDarkMode}
                accentColor={accentColor}
                contacts={contacts}
                activeContactId={activeContactId}
                onBackToHome={() => setCurrentView("home")}
                messages={conversations[activeContactId || "1"] || []}
                onSendMessage={handleSendMessage}
                triggerToast={triggerToast}
                currentView={currentView}
                setCurrentView={setCurrentView}
                onViewContactProfile={(id) => {
                  setActiveContactId(id);
                  setCurrentView("contact_profile");
                }}
                audioCallState={audioCallState}
                setAudioCallState={setAudioCallState}
              />
            )}

            {/* VOICE CALL / VIDEO CALL SCREENS */}
            {(currentView === "audio_call" || currentView === "video_call") && (
              <ChatViews
                isDarkMode={isDarkMode}
                accentColor={accentColor}
                contacts={contacts}
                activeContactId={activeContactId}
                onBackToHome={() => setCurrentView("home")}
                messages={conversations[activeContactId || "1"] || []}
                onSendMessage={handleSendMessage}
                triggerToast={triggerToast}
                currentView={currentView}
                setCurrentView={setCurrentView}
                onViewContactProfile={(id) => {
                  setActiveContactId(id);
                  setCurrentView("contact_profile");
                }}
                audioCallState={audioCallState}
                setAudioCallState={setAudioCallState}
              />
            )}

            {/* CONTACT DETAILS BIOGRAPHICS */}
            {currentView === "contact_profile" && activeContactId && (
              <ContactProfileView
                isDarkMode={isDarkMode}
                accentColor={accentColor}
                contact={contacts.find(c => c.id === activeContactId) || contacts[0]}
                onBack={() => setCurrentView("chat")}
                triggerToast={triggerToast}
              />
            )}

            {/* MY OWN PROFILE SETTINGS SCREEN */}
            {currentView === "profile" && (
              <ProfileView 
                isDarkMode={isDarkMode}
                setIsDarkMode={setIsDarkMode}
                accentColor={accentColor}
                setAccentColor={setAccentColor}
                profileName={profileName}
                setProfileName={setProfileName}
                profileHandle={profileHandle}
                setProfileHandle={setProfileHandle}
                profileStatus={profileStatus}
                setProfileStatus={setProfileStatus}
                onBack={() => {
                  setCurrentView("home");
                }}
                triggerToast={triggerToast}
                isHighContrast={isHighContrast}
                setIsHighContrast={setIsHighContrast}
              />
            )}

          </div>

      </div>

      {/* Global Toast Overlay Notifications */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-black/95 px-5 py-2.5 rounded-full border border-white/10 z-50 shadow-2xl pointer-events-none"
          >
            <span className="text-[10px] font-black text-white/95 tracking-widest uppercase">
              {showToast}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
