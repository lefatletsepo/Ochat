import React, { useState, useRef, useEffect } from "react";
import { 
  Smartphone, 
  Send, 
  Check, 
  Copy, 
  Folder, 
  File, 
  Palette, 
  Layers, 
  Info, 
  Sparkles, 
  User, 
  Download, 
  ChevronRight,
  Terminal,
  FileCode,
  Sliders,
  CheckCircle2,
  Plus,
  Reply,
  Trash2,
  Settings,
  Sun,
  Moon,
  Mic,
  Play,
  Pause,
  Forward,
  Search,
  ArrowLeft,
  ArrowDown,
  MoreVertical,
  Ban,
  UserPlus,
  MessageSquare,
  Lock,
  Key,
  Megaphone,
  Bell,
  Database,
  Accessibility,
  Globe,
  HelpCircle,
  Infinity,
  Pencil,
  QrCode,
  Gem,
  List
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { androidCodebase, AndroidFile } from "./androidCodebase";
const profileAvatar = "/src/assets/images/profile_avatar_1783800497504.jpg";
import ProfileView from "./components/ProfileView";

interface Message {
  id: string;
  text: string;
  time: string;
  isSent: boolean;
  date?: string;
  isVoiceNote?: boolean;
  duration?: string;
  durationSeconds?: number;
  reactions?: string[];
}

const PRESETS = [
  { name: "Clean Indigo", hex: "#4F46E5", hover: "hover:bg-[#4F46E5]/10" },
  { name: "Apple Blue", hex: "#007AFF", hover: "hover:bg-[#007AFF]/10" },
  { name: "Emerald Green", hex: "#10B981", hover: "hover:bg-[#10B981]/10" },
  { name: "Coral Sunset", hex: "#FF7F50", hover: "hover:bg-[#FF7F50]/10" },
  { name: "Cyberpunk Pink", hex: "#EC4899", hover: "hover:bg-[#EC4899]/10" },
  { name: "Amber Gold", hex: "#F59E0B", hover: "hover:bg-[#F59E0B]/10" }
];

interface Contact {
  id: string;
  name: string;
  initials: string;
  color: string;
  handle: string;
  blocked?: boolean;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
}

const MOCK_CONTACTS: Contact[] = [
  { id: "1", name: "Tshepo Lefatle", initials: "TL", color: "#4F46E5", handle: "@tshepo_lefatle" },
  { id: "2", name: "Neo Matsunyane", initials: "NM", color: "#10B981", handle: "@neo_m" },
  { id: "3", name: "Kagiso Ndlovu", initials: "KN", color: "#F59E0B", handle: "@kagiso_n" },
  { id: "4", name: "Zama Khumalo", initials: "ZK", color: "#EC4899", handle: "@zama_k" },
  { id: "5", name: "Amogelang Seko", initials: "AS", color: "#3B82F6", handle: "@amogelang_s" },
  { id: "6", name: "Lerato Dlamini", initials: "LD", color: "#8B5CF6", handle: "@lerato_d" },
  { id: "7", name: "Thabo Mokoena", initials: "TM", color: "#EF4444", handle: "@thabo_m" },
];

export default function App() {
  // App variables / configurable items
  const [accentColor, setAccentColor] = useState("#4F46E5");
  const [selectedFile, setSelectedFile] = useState<AndroidFile>(androidCodebase[0]);
  const [copied, setCopied] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>("Java Classes");
  
  const generateUniqueId = () => {
    return `${Date.now()}-${Math.floor(Math.random() * 1000000000)}`;
  };

  // Helper to generate ISO date strings relative to today
  const getRelativeDateString = (daysAgo: number) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  // Helper to parse dates into human-friendly representation
  const getFriendlyDateString = (dateStr: string) => {
    try {
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      if (dateStr === todayStr) {
        return "Today";
      } else if (dateStr === yesterdayStr) {
        return "Yesterday";
      } else {
        const dateParts = dateStr.split('-');
        if (dateParts.length === 3) {
          const year = parseInt(dateParts[0]);
          const month = parseInt(dateParts[1]) - 1;
          const day = parseInt(dateParts[2]);
          const parsedDate = new Date(year, month, day);
          return parsedDate.toLocaleDateString("en-US", {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          });
        }
        return dateStr;
      }
    } catch (e) {
      return dateStr;
    }
  };

  // Forward Feature States
  const [forwardMessageContent, setForwardMessageContent] = useState<string | null>(null);
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [contactSearchQuery, setContactSearchQuery] = useState("");

  // Active Navigation & View States
  const [currentView, setCurrentView] = useState<"home" | "chat" | "profile">("home");
  const [activeContactId, setActiveContactId] = useState<string | null>(null);

  // User Profile States
  const [profileName, setProfileName] = useState(() => localStorage.getItem("ochat_profile_name") || "<Me/>");
  const [profileHandle, setProfileHandle] = useState(() => localStorage.getItem("ochat_profile_handle") || "@darksouled_boy");
  const [profileStatus, setProfileStatus] = useState(() => localStorage.getItem("ochat_profile_status") || "Ending the day with...");

  useEffect(() => {
    localStorage.setItem("ochat_profile_name", profileName);
  }, [profileName]);

  useEffect(() => {
    localStorage.setItem("ochat_profile_handle", profileHandle);
  }, [profileHandle]);

  useEffect(() => {
    localStorage.setItem("ochat_profile_status", profileStatus);
  }, [profileStatus]);

  // Search & Filters for Home Screen
  const [homeSearchQuery, setHomeSearchQuery] = useState("");
  const [homeTab, setHomeTab] = useState("All");

  // Add Contact Form States
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [newContactName, setNewContactName] = useState("");
  const [newContactHandle, setNewContactHandle] = useState("");
  const [newContactColor, setNewContactColor] = useState("#4F46E5");

  // Contact options menu state
  const [selectedContactForMenu, setSelectedContactForMenu] = useState<Contact | null>(null);

  // Dynamic contacts list backed by localStorage
  const [contacts, setContacts] = useState<Contact[]>(() => {
    const saved = localStorage.getItem("ochat_contacts");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      { id: "1", name: "Tshepo Lefatle", initials: "TL", color: "#4F46E5", handle: "@tshepo_lefatle", lastMessage: "Give it a try. Type a message...", lastMessageTime: "11:44 AM", unreadCount: 1 },
      { id: "2", name: "Neo Matsunyane", initials: "NM", color: "#10B981", handle: "@neo_m", lastMessage: "Let's test custom accent colors and rounded layouts!", lastMessageTime: "09:30 AM", unreadCount: 0 },
      { id: "3", name: "Kagiso Ndlovu", initials: "KN", color: "#F59E0B", handle: "@kagiso_n", lastMessage: "Greetings! Kagiso Ndlovu here. Ready to...", lastMessageTime: "10:15 AM", unreadCount: 0 },
      { id: "4", name: "Zama Khumalo", initials: "ZK", color: "#EC4899", handle: "@zama_k", lastMessage: "Hi! Try out message option sheets...", lastMessageTime: "Yesterday", unreadCount: 0 },
      { id: "5", name: "Amogelang Seko", initials: "AS", color: "#3B82F6", handle: "@amogelang_s", lastMessage: "Let's explore Ochat core assets.", lastMessageTime: "4 days ago", unreadCount: 0 },
      { id: "6", name: "Lerato Dlamini", initials: "LD", color: "#8B5CF6", handle: "@lerato_d", lastMessage: "Awesome layout details here.", lastMessageTime: "5 days ago", unreadCount: 0 },
      { id: "7", name: "Thabo Mokoena", initials: "TM", color: "#EF4444", handle: "@thabo_m", lastMessage: "Can we start designing XML buttons?", lastMessageTime: "1 week ago", unreadCount: 0 }
    ];
  });

  // Conversations dictionary backed by localStorage
  const [allConversations, setAllConversations] = useState<Record<string, Message[]>>(() => {
    const saved = localStorage.getItem("ochat_conversations");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    const defaultMsgs: Message[] = [
      { id: "1", text: "Hey! Welcome to Ochat 🚀", time: "11:40 AM", isSent: false, date: getRelativeDateString(2) },
      { id: "2", text: "This is a premium dark-themed interface built specifically for LefatleStudios.", time: "11:41 AM", isSent: false, date: getRelativeDateString(2) },
      { id: "3", text: "Wow, it looks incredibly clean and super-rounded! 😍", time: "11:42 AM", isSent: true, date: getRelativeDateString(1) },
      { id: "4", text: "Yes, absolutely! Every detail conforms to the smooth rounded aesthetic.", time: "11:43 AM", isSent: false, date: getRelativeDateString(0) },
      { id: "5", text: "Give it a try. Type a message and tap the circular send button below!", time: "11:44 AM", isSent: false, date: getRelativeDateString(0) }
    ];
    return {
      "1": defaultMsgs,
      "2": [
        { id: "n1", text: "Hey! This is Neo Matsunyane from LefatleStudios system receiver. Let's test custom accent colors and rounded layouts!", time: "09:30 AM", isSent: false, date: getRelativeDateString(1) }
      ],
      "3": [
        { id: "k1", text: "Greetings! Kagiso Ndlovu here. Ready to write some elegant Android templates?", time: "10:15 AM", isSent: false, date: getRelativeDateString(1) }
      ],
      "4": [
        { id: "z1", text: "Hi! Try out message option sheets by long pressing, right clicking, or double clicking on any message. It's fully functional!", time: "Yesterday", isSent: false, date: getRelativeDateString(2) }
      ]
    };
  });

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem("ochat_contacts", JSON.stringify(contacts));
  }, [contacts]);

  useEffect(() => {
    localStorage.setItem("ochat_conversations", JSON.stringify(allConversations));
  }, [allConversations]);

  // Chat simulator active messages state
  const [messages, setMessages] = useState<Message[]>([]);

  // Sync local messages state to master allConversations and update contact summary
  useEffect(() => {
    if (activeContactId && messages.length > 0) {
      setAllConversations(prev => {
        const existing = prev[activeContactId];
        if (existing && JSON.stringify(existing) === JSON.stringify(messages)) {
          return prev;
        }

        const last = messages[messages.length - 1];
        setContacts(cPrev => {
          const lastText = last.isVoiceNote ? "🎙️ Voice Note" : last.text;
          const hasChanged = cPrev.some(c => c.id === activeContactId && (c.lastMessage !== lastText || c.lastMessageTime !== last.time));
          if (!hasChanged) return cPrev;
          return cPrev.map(c => {
            if (c.id === activeContactId) {
              return {
                ...c,
                lastMessage: lastText,
                lastMessageTime: last.time
              };
            }
            return c;
          });
        });

        return {
          ...prev,
          [activeContactId]: messages
        };
      });
    }
  }, [messages, activeContactId]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showScrollToBottomBtn, setShowScrollToBottomBtn] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const { scrollTop, scrollHeight, clientHeight } = target;
    const isScrolledUp = scrollHeight - scrollTop - clientHeight > 150;
    setShowScrollToBottomBtn(isScrolledUp);
  };
  const [selectedMessageForSheet, setSelectedMessageForSheet] = useState<{ msg: Message; index: number } | null>(null);
  const [activePressTimer, setActivePressTimer] = useState<any>(null);
  const [showToast, setShowToast] = useState<string | null>(null);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);
  const [showCodeExplorer, setShowCodeExplorer] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isHighContrast, setIsHighContrast] = useState(false);

  const triggerToast = (message: string) => {
    setShowToast(message);
    setTimeout(() => {
      setShowToast(null);
    }, 2000);
  };

  // Recording & Playback States for Voice Notes
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [playbackTime, setPlaybackTime] = useState(0);

  const recordingIntervalRef = useRef<any>(null);
  const playbackTimerRef = useRef<any>(null);
  const recordingStartTimestampRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
      if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
    };
  }, []);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleStartRecording = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!activeContactId) return;
    const currentContact = contacts.find(c => c.id === activeContactId);
    if (currentContact?.blocked) {
      triggerToast("Cannot record for a blocked contact.");
      return;
    }
    setIsRecording(true);
    setRecordingDuration(0);
    recordingStartTimestampRef.current = Date.now();

    if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    recordingIntervalRef.current = setInterval(() => {
      setRecordingDuration(prev => prev + 1);
    }, 1000);
  };

  const handleStopRecording = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isRecording || !activeContactId) return;
    setIsRecording(false);
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }

    const durationSecs = Math.round((Date.now() - recordingStartTimestampRef.current) / 1000);
    
    if (durationSecs < 1) {
      triggerToast("Hold to record voice note");
      return;
    }

    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const durationFormatted = formatDuration(durationSecs);

    const voiceMsg: Message = {
      id: generateUniqueId(),
      text: `Voice Note (${durationFormatted})`,
      time: timeString,
      isSent: true,
      date: getRelativeDateString(0),
      isVoiceNote: true,
      duration: durationFormatted,
      durationSeconds: durationSecs
    };

    setMessages(prev => [...prev, voiceMsg]);

    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      
      const contactCheck = contacts.find(c => c.id === activeContactId);
      if (contactCheck?.blocked) return;

      const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMessages(prev => [
        ...prev,
        {
          id: generateUniqueId(),
          text: "Thanks for the voice note! Sounds great on the LefatleStudios receiver! 🎙️✨",
          time: replyTime,
          isSent: false,
          date: getRelativeDateString(0)
        }
      ]);
    }, 1500);
  };

  const handleCancelRecordingIfActive = () => {
    if (isRecording) {
      setIsRecording(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
      triggerToast("Recording cancelled");
    }
  };

  const togglePlayVoiceNote = (msgId: string) => {
    const targetMsg = messages.find(m => m.id === msgId);
    if (!targetMsg) return;

    if (playingAudioId === msgId) {
      setPlayingAudioId(null);
      if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
    } else {
      if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
      setPlayingAudioId(msgId);
      setPlaybackTime(0);

      const maxSeconds = targetMsg.durationSeconds || 5;
      let currentSecs = 0;
      playbackTimerRef.current = setInterval(() => {
        currentSecs += 1;
        setPlaybackTime(currentSecs);
        if (currentSecs >= maxSeconds) {
          setPlayingAudioId(null);
          setPlaybackTime(0);
          if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
        }
      }, 1000);
    }
  };

  const playTypingSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "triangle";
      
      // Pitch ranges between 450Hz and 650Hz for a subtle, natural, satisfying key click
      const pitch = 450 + Math.random() * 200;
      osc.frequency.setValueAtTime(pitch, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.05);
      
      // Extremely low, warm volume to keep it subtle, premium, and unobtrusive
      gain.gain.setValueAtTime(0.012, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch (e) {
      // Ignored
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    playTypingSound();
  };

  const handleToggleReaction = (msgId: string, emoji: string) => {
    setMessages(prev => prev.map(msg => {
      if (msg.id === msgId) {
        const reactions = msg.reactions || [];
        const hasReaction = reactions.includes(emoji);
        const updatedReactions = hasReaction
          ? reactions.filter(r => r !== emoji)
          : [...reactions, emoji];
        return {
          ...msg,
          reactions: updatedReactions
        };
      }
      return msg;
    }));

    setSelectedMessageForSheet(prev => {
      if (prev && prev.msg.id === msgId) {
        const reactions = prev.msg.reactions || [];
        const hasReaction = reactions.includes(emoji);
        const updatedReactions = hasReaction
          ? reactions.filter(r => r !== emoji)
          : [...reactions, emoji];
        return {
          ...prev,
          msg: {
            ...prev.msg,
            reactions: updatedReactions
          }
        };
      }
      return prev;
    });

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const ctx = new AudioContextClass();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.015, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.09);
      }
    } catch (e) {
      // Ignored
    }
  };

  const handleCopyMessage = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      triggerToast("Copied to clipboard!");
    }).catch(() => {
      // Fallback
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      triggerToast("Copied to clipboard!");
    });
    setSelectedMessageForSheet(null);
  };

  const handleDeleteMessage = (index: number) => {
    setMessages(prev => prev.filter((_, i) => i !== index));
    triggerToast("Message deleted");
    setSelectedMessageForSheet(null);
  };

  const handleReplyMessage = (text: string) => {
    setInputText(`Replying to "${text}": `);
    triggerToast("Replying...");
    setSelectedMessageForSheet(null);
  };

  const handleForwardClick = (text: string) => {
    setForwardMessageContent(text);
    setSelectedContacts([]);
    setContactSearchQuery("");
    setSelectedMessageForSheet(null);
  };

  const handleToggleContactSelection = (contactId: string) => {
    setSelectedContacts(prev => 
      prev.includes(contactId) 
        ? prev.filter(id => id !== contactId) 
        : [...prev, contactId]
    );
  };

  const handleExecuteForward = () => {
    if (selectedContacts.length === 0 || !forwardMessageContent) return;
    
    const selectedNames = contacts
      .filter(c => selectedContacts.includes(c.id))
      .map(c => c.name);
      
    const namesString = selectedNames.join(", ");
    
    // Simulate forwarding
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const forwardLogMsg: Message = {
      id: generateUniqueId(),
      text: `↪️ Forwarded to ${namesString}:\n"${forwardMessageContent}"`,
      time: timeString,
      isSent: true,
      date: getRelativeDateString(0)
    };
    
    setMessages(prev => [...prev, forwardLogMsg]);
    triggerToast(`Shared with ${selectedNames[0]}${selectedNames.length > 1 ? ` and ${selectedNames.length - 1} others` : ""}`);
    
    // Clear and close
    setForwardMessageContent(null);
    setSelectedContacts([]);
    setContactSearchQuery("");

    // Simulate an automatic acknowledgment from the primary recipient after a small delay
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMessages(prev => [
        ...prev,
        {
          id: generateUniqueId(),
          text: `Got your forwarded message! Thanks for sharing this. 🙏📱`,
          time: replyTime,
          isSent: false,
          date: getRelativeDateString(0)
        }
      ]);
    }, 1800);
  };

  const messageEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of simulated chat
  const scrollToBottom = () => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const getSimulatedReplyText = (contactId: string, userMsg: string) => {
    const contact = contacts.find(c => c.id === contactId);
    if (!contact) return "Message received! Your Ochat UI looks incredible! 💫";
    
    const name = contact.name;
    const lowerMsg = userMsg.toLowerCase();
    
    if (lowerMsg.includes("hello") || lowerMsg.includes("hey") || lowerMsg.includes("hi")) {
      return `Hey there! Great to hear from you. This is ${name} on LefatleStudios server! 😊`;
    }
    if (lowerMsg.includes("how are you")) {
      return `I'm doing great, thank you! Hope you are enjoying Ochat's super-rounded design! 🌸`;
    }
    if (lowerMsg.includes("app") || lowerMsg.includes("design") || lowerMsg.includes("ui")) {
      return `Yes, the UI is styled with Inter & JetBrains Mono, fully custom built. Do you like it? ✨`;
    }
    
    // Contact specific standard response
    if (contactId === "1") {
      return `Awesome! Thanks for checking out Ochat. LefatleStudios rules! 🚀`;
    }
    if (contactId === "2") {
      return `Got your message! I'm reviewing the Android XML codebase and recycler views right now. 💻`;
    }
    if (contactId === "3") {
      return `Greetings! Kagiso here. Let's build some more premium features for LefatleStudios! 👍`;
    }
    
    return `Message received by ${name}! Your Ochat UI is incredibly beautiful! 💫`;
  };

  // Handle message sending
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !activeContactId) return;

    const currentContact = contacts.find(c => c.id === activeContactId);
    if (currentContact?.blocked) {
      triggerToast("You cannot message a blocked contact.");
      return;
    }

    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userText = inputText;

    const newMsg: Message = {
      id: generateUniqueId(),
      text: userText,
      time: timeString,
      isSent: true,
      date: getRelativeDateString(0)
    };

    setMessages(prev => [...prev, newMsg]);
    setInputText("");

    // Trigger typing simulation only if not blocked
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);

      const contactCheck = contacts.find(c => c.id === activeContactId);
      if (contactCheck?.blocked) return;

      const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const replyText = getSimulatedReplyText(activeContactId, userText);
      setMessages(prev => [
        ...prev,
        {
          id: generateUniqueId(),
          text: replyText,
          time: replyTime,
          isSent: false,
          date: getRelativeDateString(0)
        }
      ]);
    }, 1500);
  };

  const handleAttachImage = () => {
    if (!activeContactId) return;
    const currentContact = contacts.find(c => c.id === activeContactId);
    if (currentContact?.blocked) {
      triggerToast("You cannot send attachments to a blocked contact.");
      return;
    }

    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Simulate appending an image attachment message
    const attachMsg: Message = {
      id: generateUniqueId(),
      text: "Sent an image attachment 🖼️",
      time: timeString,
      isSent: true,
      date: getRelativeDateString(0)
    };

    setMessages(prev => [...prev, attachMsg]);

    // Trigger typing simulation only if not blocked
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);

      const contactCheck = contacts.find(c => c.id === activeContactId);
      if (contactCheck?.blocked) return;

      const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMessages(prev => [
        ...prev,
        {
          id: generateUniqueId(),
          text: "Awesome photo! Received perfectly on Ochat core server. 📸",
          time: replyTime,
          isSent: false,
          date: getRelativeDateString(0)
        }
      ]);
    }, 1500);
  };

  // Helper to dynamically replace default accent color (#5352ED) in raw XML/Java file contents
  const getProcessedContent = (content: string) => {
    return content.replace(/#5352ED/gi, accentColor.toUpperCase());
  };

  // Copy codebase file to clipboard
  const handleCopyCode = () => {
    navigator.clipboard.writeText(getProcessedContent(selectedFile.content));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Group files by category
  const groupedFiles = androidCodebase.reduce((acc, file) => {
    if (!acc[file.category]) acc[file.category] = [];
    acc[file.category].push(file);
    return acc;
  }, {} as Record<string, AndroidFile[]>);

  const handleToggleBlockContact = (contactId: string) => {
    setContacts(prev => prev.map(c => {
      if (c.id === contactId) {
        const nextState = !c.blocked;
        triggerToast(nextState ? `${c.name} blocked` : `${c.name} unblocked`);
        return { ...c, blocked: nextState };
      }
      return c;
    }));
    setSelectedContactForMenu(null);
  };

  const handleDeleteContact = (contactId: string) => {
    const contactName = contacts.find(c => c.id === contactId)?.name || "Contact";
    setContacts(prev => prev.filter(c => c.id !== contactId));
    setAllConversations(prev => {
      const copy = { ...prev };
      delete copy[contactId];
      return copy;
    });
    
    if (activeContactId === contactId) {
      setActiveContactId(null);
      setCurrentView("home");
    }
    
    triggerToast(`${contactName} deleted`);
    setSelectedContactForMenu(null);
  };

  const handleClearChatHistory = (contactId: string) => {
    setAllConversations(prev => ({
      ...prev,
      [contactId]: []
    }));
    setContacts(prev => prev.map(c => {
      if (c.id === contactId) {
        return {
          ...c,
          lastMessage: "No messages yet",
          lastMessageTime: ""
        };
      }
      return c;
    }));
    if (activeContactId === contactId) {
      setMessages([]);
    }
    triggerToast("Chat history cleared");
    setSelectedContactForMenu(null);
  };

  const handleSelectContact = (contactId: string) => {
    setActiveContactId(contactId);
    setMessages(allConversations[contactId] || []);
    setContacts(prev => prev.map(c => {
      if (c.id === contactId) {
        return { ...c, unreadCount: 0 };
      }
      return c;
    }));
    setShowScrollToBottomBtn(false);
    setCurrentView("chat");
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim() || !newContactHandle.trim()) {
      triggerToast("Please enter name and handle");
      return;
    }
    
    let handleVal = newContactHandle.trim();
    if (!handleVal.startsWith("@")) {
      handleVal = "@" + handleVal;
    }

    const id = generateUniqueId();
    const initials = newContactName.trim().split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
    
    const newContact: Contact = {
      id,
      name: newContactName.trim(),
      initials,
      color: newContactColor,
      handle: handleVal,
      lastMessage: "No messages yet",
      lastMessageTime: "",
      unreadCount: 0
    };

    setContacts(prev => [newContact, ...prev]);
    
    const greetMessage: Message = {
      id: `greet-${id}`,
      text: `Hey! I'm ${newContactName.trim()}. Nice to meet you here on Ochat! 🚀`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSent: false,
      date: getRelativeDateString(0)
    };
    
    setAllConversations(prev => ({
      ...prev,
      [id]: [greetMessage]
    }));

    // Update last message
    newContact.lastMessage = greetMessage.text;
    newContact.lastMessageTime = greetMessage.time;

    triggerToast(`${newContactName} added successfully!`);
    
    setNewContactName("");
    setNewContactHandle("");
    setShowAddContactModal(false);
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? "bg-[#09090B] text-[#F3F4F6]" : "bg-[#F3F4F6] text-[#1F2937]"} font-sans flex items-center justify-center transition-colors duration-300`}>
      
      {/* Full screen / centered responsive container */}
      <div className={`w-full max-w-md h-screen md:h-[94vh] md:my-[3vh] ${
        isDarkMode 
          ? "bg-[#0F0F12] md:border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.8)]" 
          : "bg-white md:border-gray-200 shadow-[0_20px_50px_rgba(0,0,0,0.1)]"
      } md:rounded-[32px] md:border overflow-hidden flex flex-col relative transition-colors duration-300`}>
        {currentView === "home" ? (
          /* Ochat HOME App Header */
          <div className={`h-16 ${
            isDarkMode 
              ? "bg-[#141417] border-b border-white/5 shadow-md" 
              : "bg-[#F9FAFB] border-b border-gray-200 shadow-sm"
          } px-4 flex items-center justify-between z-10 shrink-0 transition-colors duration-300`}>
            <div className="flex items-center gap-3">
              {/* Circular profile drawable simulation */}
              <button 
                onClick={() => setCurrentView("profile")}
                className={`h-10 w-10 rounded-full flex items-center justify-center border ${isDarkMode ? "border-white/10" : "border-gray-200"} shadow-md overflow-hidden transition-all duration-300 shrink-0 cursor-pointer hover:scale-105 active:scale-95`}
                title="View Profile Settings"
              >
                <img src={profileAvatar} className="h-full w-full object-cover" alt="Profile" referrerPolicy="no-referrer" />
              </button>
              <div className="text-left">
                <h2 className={`text-sm font-extrabold ${isDarkMode ? "text-white" : "text-gray-900"} leading-tight font-sans`}>Ochat Home</h2>
                <p className={`text-[10px] ${isDarkMode ? "text-white/45 font-medium" : "text-gray-500 font-semibold"} tracking-wide`}>
                  LefatleStudios • {contacts.length} {contacts.length === 1 ? "chat" : "chats"}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Add New Contact Button */}
              <button
                onClick={() => setShowAddContactModal(true)}
                className={`h-9 w-9 rounded-full flex items-center justify-center ${
                  isDarkMode 
                    ? "bg-white/5 hover:bg-white/10 border-white/10 text-white/70 hover:text-white" 
                    : "bg-gray-100 hover:bg-gray-200 border-gray-300 text-gray-700 hover:text-gray-900"
                } border transition-all active:scale-95 cursor-pointer`}
                title="Add New Contact"
              >
                <UserPlus className="h-4.5 w-4.5" />
              </button>

              {/* Action Gear/Settings icon to toggle Developer Drawer / Customizer */}
              <button
                onClick={() => setShowSettingsDrawer(true)}
                className={`h-9 w-9 rounded-full flex items-center justify-center ${
                  isDarkMode 
                    ? "bg-white/5 hover:bg-white/10 border-white/10 text-white/70 hover:text-white" 
                    : "bg-gray-100 hover:bg-gray-200 border-gray-300 text-gray-700 hover:text-gray-900"
                } border transition-all active:scale-95 cursor-pointer`}
                title="Developer Options & Source Code"
              >
                <Settings className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        ) : currentView === "profile" ? (
          null
        ) : (
          /* Ochat CHAT App Header */
          <div className={`h-16 ${
            isDarkMode 
              ? "bg-[#141417] border-b border-white/5 shadow-md" 
              : "bg-[#F9FAFB] border-b border-gray-200 shadow-sm"
          } px-4 flex items-center justify-between z-10 shrink-0 transition-colors duration-300`}>
            <div className="flex items-center gap-2.5">
              {/* Back Arrow Button */}
              <button
                onClick={() => {
                  setCurrentView("home");
                  setActiveContactId(null);
                }}
                className={`h-9 w-9 rounded-full flex items-center justify-center ${
                  isDarkMode 
                    ? "hover:bg-white/5 text-white/70 hover:text-white" 
                    : "hover:bg-gray-100 text-gray-700 hover:text-gray-900"
                } transition-all active:scale-95 cursor-pointer`}
                title="Back to Home"
              >
                <ArrowLeft className="h-4.5 w-4.5" />
              </button>

              {/* Selected Contact Avatar and Status */}
              {(() => {
                const activeContact = contacts.find(c => c.id === activeContactId);
                if (!activeContact) return null;
                return (
                  <div className="flex items-center gap-2.5">
                    <div 
                      className="h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: activeContact.color }}
                    >
                      {activeContact.initials}
                    </div>
                    <div className="text-left">
                      <h2 className={`text-sm font-extrabold ${isDarkMode ? "text-white" : "text-gray-900"} leading-tight font-sans flex items-center gap-1.5`}>
                        <span>{activeContact.name}</span>
                        {activeContact.blocked && (
                          <span className="text-[9px] bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 py-0.2 rounded-full font-bold flex items-center gap-0.5">
                            <Ban className="h-2 w-2" /> Blocked
                          </span>
                        )}
                      </h2>
                      <p className={`text-[10px] ${isDarkMode ? "text-emerald-400 font-medium" : "text-emerald-600 font-semibold"} tracking-wide flex items-center gap-1`}>
                        {activeContact.blocked ? (
                          <span className="text-gray-500">Offline</span>
                        ) : (
                          <>
                            <span className={`h-1.5 w-1.5 rounded-full ${isDarkMode ? "bg-emerald-500 animate-pulse" : "bg-emerald-600 animate-pulse"} inline-block`} />
                            <span>Active Now</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                );
              })()}
            </div>
            
            {/* Action Gear/Settings icon */}
            <button
              onClick={() => setShowSettingsDrawer(true)}
              className={`h-9 w-9 rounded-full flex items-center justify-center ${
                isDarkMode 
                  ? "bg-white/5 hover:bg-white/10 border-white/10 text-white/70 hover:text-white" 
                  : "bg-gray-100 hover:bg-gray-200 border-gray-300 text-gray-700 hover:text-gray-900"
              } border transition-all active:scale-95 cursor-pointer`}
              title="Developer Options & Source Code"
            >
              <Settings className="h-4.5 w-4.5" />
            </button>
          </div>
        )}

        {currentView === "home" ? (
          /* =========================================================================
             HOME VIEW: CONTACTS & CHAT LIST
             ========================================================================= */
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Search Bar */}
            <div className="px-4 py-2 shrink-0">
              <div className="relative">
                <input
                  type="text"
                  value={homeSearchQuery}
                  onChange={(e) => setHomeSearchQuery(e.target.value)}
                  placeholder="Search chats, names, or handles..."
                  className={`w-full h-10 pl-10 pr-4 rounded-full text-xs outline-none border transition-all duration-300 ${
                    isDarkMode 
                      ? "bg-[#1E1E22] border-white/5 text-white focus:border-white/20 focus:ring-1 focus:ring-white/10 placeholder-white/20" 
                      : "bg-gray-100 border-gray-200 text-gray-900 focus:border-gray-300 focus:ring-1 focus:ring-gray-200 placeholder-gray-400"
                  }`}
                />
                <div className={`absolute left-3.5 top-3 ${isDarkMode ? "text-white/30" : "text-gray-400"}`}>
                  <Search className="h-4 w-4" />
                </div>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="px-4 pb-2.5 flex gap-1.5 shrink-0 overflow-x-auto scrollbar-none">
              {["All", "Unread", "Blocked"].map((tab) => {
                const isActive = homeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setHomeTab(tab)}
                    className={`px-3.5 py-1.5 rounded-full text-[10px] font-extrabold transition-all duration-300 shrink-0 cursor-pointer ${
                      isActive
                        ? "text-white shadow-md"
                        : (isDarkMode ? "bg-white/5 border border-white/5 text-white/55 hover:bg-white/10" : "bg-gray-100 border border-gray-200 text-gray-600 hover:bg-gray-200")
                    }`}
                    style={{ backgroundColor: isActive ? accentColor : undefined }}
                  >
                    <span>{tab}</span>
                    {tab === "Unread" && contacts.filter(c => c.unreadCount && c.unreadCount > 0).length > 0 && (
                      <span className="ml-1.5 px-1.5 py-0.2 bg-white text-[9px] font-extrabold rounded-full" style={{ color: isActive ? accentColor : "#FF3B30" }}>
                        {contacts.reduce((acc, c) => acc + (c.unreadCount || 0), 0)}
                      </span>
                    )}
                    {tab === "Blocked" && contacts.filter(c => c.blocked).length > 0 && (
                      <span className="ml-1 text-[9px] opacity-65">
                        ({contacts.filter(c => c.blocked).length})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Contacts Scrollable Recycler List */}
            <div className="flex-1 overflow-y-auto px-4 py-1 space-y-2 scrollbar-none">
              {(() => {
                const filtered = contacts.filter(contact => {
                  // Search query matching name or handle
                  const query = homeSearchQuery.toLowerCase();
                  const matchesSearch = contact.name.toLowerCase().includes(query) || contact.handle.toLowerCase().includes(query);
                  if (!matchesSearch) return false;

                  // Tab matching
                  if (homeTab === "Unread") {
                    return contact.unreadCount && contact.unreadCount > 0;
                  }
                  if (homeTab === "Blocked") {
                    return contact.blocked;
                  }
                  return true;
                });

                if (filtered.length === 0) {
                  return (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <div className={`h-12 w-12 rounded-full flex items-center justify-center mb-3 ${isDarkMode ? "bg-white/5 text-white/20" : "bg-gray-100 text-gray-400"}`}>
                        <MessageSquare className="h-5 w-5" />
                      </div>
                      <p className={`text-xs font-semibold ${isDarkMode ? "text-white/40" : "text-gray-500"}`}>
                        {homeSearchQuery ? "No matches found" : `No ${homeTab === "All" ? "" : homeTab.toLowerCase()} chats`}
                      </p>
                      {homeTab === "All" && !homeSearchQuery && (
                        <button
                          onClick={() => setShowAddContactModal(true)}
                          className="mt-3 text-[11px] font-extrabold text-white px-4 py-1.5 rounded-full transition-transform active:scale-95"
                          style={{ backgroundColor: accentColor }}
                        >
                          Add Contact
                        </button>
                      )}
                    </div>
                  );
                }

                return (
                  <AnimatePresence initial={false}>
                    {filtered.map((contact, index) => {
                      const hasUnread = contact.unreadCount && contact.unreadCount > 0;
                      return (
                        <motion.div
                          key={contact.id}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.22, delay: Math.min(index * 0.03, 0.2) }}
                          onClick={() => handleSelectContact(contact.id)}
                          className={`group relative flex items-center justify-between p-3.5 rounded-[20px] border transition-all duration-300 cursor-pointer select-none ${
                            isDarkMode 
                              ? "bg-[#141417] border-white/5 hover:border-white/10 hover:bg-[#18181C]" 
                              : "bg-white border-gray-100 shadow-sm hover:border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          <div className="flex items-center gap-3.5 flex-1 min-w-0">
                            {/* Contact Avatar with Status indicator */}
                            <div className="relative shrink-0">
                              <div 
                                className="h-11 w-11 rounded-full flex items-center justify-center text-sm font-extrabold text-white shadow-md transition-transform group-hover:scale-105 duration-300"
                                style={{ backgroundColor: contact.color }}
                              >
                                {contact.initials}
                              </div>
                              
                              {/* Green Active Dot or Block Indicator */}
                              {contact.blocked ? (
                                <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-red-500 border-2 border-[#0F0F12] flex items-center justify-center text-[8px] text-white font-bold shadow-md">
                                  <Ban className="h-2 w-2" />
                                </div>
                              ) : (
                                <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-[#0F0F12] shadow-md flex items-center justify-center">
                                  <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping absolute" />
                                </div>
                              )}
                            </div>

                            {/* Text Summary */}
                            <div className="text-left flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1.5">
                                <h3 className={`text-xs font-bold leading-tight truncate ${isDarkMode ? "text-white" : "text-gray-900"} transition-colors`}>
                                  <span>{contact.name}</span>
                                </h3>
                                <span className={`text-[9px] font-medium shrink-0 ${hasUnread ? "font-bold" : "opacity-45"} ${isDarkMode ? "text-white/40" : "text-gray-500"}`}>
                                  {contact.lastMessageTime || ""}
                                </span>
                              </div>
                              <p className={`text-[9.5px] truncate font-sans mt-0.5 ${
                                hasUnread 
                                  ? (isDarkMode ? "text-white font-extrabold" : "text-gray-900 font-extrabold") 
                                  : (isDarkMode ? "text-white/45" : "text-gray-500")
                              }`}>
                                {contact.lastMessage || "No messages yet"}
                              </p>
                              <p className={`text-[8.5px] font-mono tracking-tight ${isDarkMode ? "text-white/20" : "text-gray-400"} mt-0.5`}>
                                {contact.handle}
                              </p>
                            </div>
                          </div>

                          {/* Options menu button and unread count */}
                          <div className="flex items-center gap-2 shrink-0 ml-3" onClick={(e) => e.stopPropagation()}>
                            {hasUnread && (
                              <span 
                                className="h-5 min-w-5 px-1.5 rounded-full flex items-center justify-center text-[10px] font-extrabold text-white animate-bounce"
                                style={{ backgroundColor: accentColor }}
                              >
                                {contact.unreadCount}
                              </span>
                            )}

                            {/* Contact Context Actions Trigger */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedContactForMenu(contact);
                              }}
                              className={`h-8 w-8 rounded-full flex items-center justify-center opacity-100 md:opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity ${
                                isDarkMode ? "hover:bg-white/5 text-white/50 hover:text-white" : "hover:bg-gray-100 text-gray-400 hover:text-gray-700"
                              }`}
                              title="Contact Options"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                );
              })()}
            </div>
          </div>
        ) : currentView === "profile" ? (
          /* =========================================================================
             PROFILE VIEW: WHATSAPP-LIKE PROFILE & SETTINGS SCREEN
             ========================================================================= */
          <ProfileView 
            isDarkMode={isDarkMode}
            accentColor={accentColor}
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
        ) : (
          /* =========================================================================
             CHAT VIEW: CONVERSATION BUBBLES
             ========================================================================= */
          <>
            <div 
              ref={chatContainerRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-none flex flex-col"
            >
              <div className="flex-1" /> {/* Pushes content to stack from end */}
              
              <AnimatePresence initial={false}>
                {messages.map((msg, index) => {
                  const msgDate = msg.date || getRelativeDateString(0);
                  const prevMsg = index > 0 ? messages[index - 1] : null;
                  const prevMsgDate = prevMsg ? (prevMsg.date || getRelativeDateString(0)) : null;
                  const showDateSeparator = !prevMsg || prevMsgDate !== msgDate;

                  return (
                    <React.Fragment key={msg.id}>
                      {showDateSeparator && (
                        <motion.div
                          key={`sep-${msg.id}`}
                          initial={{ opacity: 0, scale: 0.9, y: 5 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          className="flex justify-center my-3 shrink-0"
                        >
                          <div className={`px-3.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border shadow-sm select-none transition-colors duration-300 ${
                            isDarkMode 
                              ? "bg-[#1E1E22]/80 border-white/5 text-white/40" 
                              : "bg-gray-100 border-gray-200 text-gray-500"
                          }`}>
                            {getFriendlyDateString(msgDate)}
                          </div>
                        </motion.div>
                      )}
                      <motion.div
                        key={`bubble-${msg.id}`}
                        initial={{ opacity: 0, y: 15, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 350, damping: 25 }}
                        className={`flex w-full ${msg.isSent ? "justify-end" : "justify-start"}`}
                      >
                    {/* Received item has the avatar layout */}
                    {!msg.isSent && (
                      <div className={`h-7 w-7 rounded-full ${isDarkMode ? "bg-white/10 border-white/5" : "bg-gray-100 border-gray-200"} border flex items-center justify-center mr-2 self-end shadow-md shrink-0`}>
                        <User className={`h-4 w-4 ${isDarkMode ? "text-white/30" : "text-gray-400"}`} />
                      </div>
                    )}

                    {/* Chat message bubbles - Highly Rounded and Selective tail sharpness */}
                    <div
                      onMouseDown={() => {
                        const timer = setTimeout(() => {
                          setSelectedMessageForSheet({ msg, index });
                        }, 500);
                        setActivePressTimer(timer);
                      }}
                      onMouseUp={() => {
                        if (activePressTimer) clearTimeout(activePressTimer);
                      }}
                      onMouseLeave={() => {
                        if (activePressTimer) clearTimeout(activePressTimer);
                      }}
                      onTouchStart={() => {
                        const timer = setTimeout(() => {
                          setSelectedMessageForSheet({ msg, index });
                        }, 500);
                        setActivePressTimer(timer);
                      }}
                      onTouchEnd={() => {
                        if (activePressTimer) clearTimeout(activePressTimer);
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setSelectedMessageForSheet({ msg, index });
                      }}
                      onDoubleClick={() => {
                        setSelectedMessageForSheet({ msg, index });
                      }}
                      className={`max-w-[75%] p-4 text-xs shadow-md transition-all duration-300 border ${
                        isDarkMode ? "border-white/5" : "border-gray-200/50"
                      } cursor-pointer active:scale-[0.98] select-none relative group ${
                        msg.reactions && msg.reactions.length > 0 ? "mb-2.5" : ""
                      }`}
                      style={{
                        backgroundColor: msg.isSent ? accentColor : (isDarkMode ? "#1E1E22" : "#F3F4F6"),
                        color: msg.isSent ? "#FFFFFF" : (isDarkMode ? "#FFFFFF" : "#1F2937"),
                        borderRadius: msg.isSent 
                          ? "24px 24px 6px 24px"  // Clean rounded-tr-lg styling matching target look
                          : "24px 24px 24px 6px", // Clean rounded-tl-lg styling matching target look
                      }}
                      title="Long-press, right-click, or double-click for options"
                    >
                      {msg.isVoiceNote ? (
                        <div className="flex items-center gap-3 py-1 pr-1 min-w-[200px]" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePlayVoiceNote(msg.id);
                            }}
                            className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-90 ${
                              msg.isSent 
                                ? "bg-white/20 hover:bg-white/30 text-white" 
                                : (isDarkMode ? "bg-white/10 hover:bg-white/20 text-white" : "bg-gray-200 hover:bg-gray-300 text-gray-800")
                            }`}
                          >
                            {playingAudioId === msg.id ? (
                              <Pause className="h-3.5 w-3.5 fill-current text-current" />
                            ) : (
                              <Play className="h-3.5 w-3.5 fill-current text-current translate-x-[1px]" />
                            )}
                          </button>
                          
                          <div className="flex-1 flex flex-col justify-center gap-1">
                            {/* Audio track simulator bar */}
                            <div className="flex items-end gap-0.5 h-5">
                              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((bar) => {
                                const isPlaying = playingAudioId === msg.id;
                                const heightFactor = Math.abs(Math.sin(bar * 0.5));
                                const maxBarHeight = 16;
                                const minBarHeight = 3;
                                const calculatedHeight = minBarHeight + (maxBarHeight - minBarHeight) * heightFactor;
                                
                                return (
                                  <motion.div
                                    key={bar}
                                    animate={isPlaying ? {
                                      height: [`${minBarHeight}px`, `${calculatedHeight}px`, `${minBarHeight}px`]
                                    } : {
                                      height: [`${calculatedHeight}px`]
                                    }}
                                    transition={{
                                      repeat: Infinity,
                                      duration: 1 + (bar % 4) * 0.15,
                                      ease: "easeInOut"
                                    }}
                                    className="w-[3px] rounded-full"
                                    style={{ 
                                      backgroundColor: msg.isSent 
                                        ? "rgba(255, 255, 255, 0.85)" 
                                        : (isDarkMode ? "rgba(255, 255, 255, 0.5)" : "rgba(31, 41, 55, 0.5)")
                                    }}
                                  />
                                );
                              })}
                            </div>
                            <div className="flex items-center justify-between text-[9px] select-none">
                              <span className={msg.isSent ? "text-white/70" : (isDarkMode ? "text-white/50" : "text-gray-500")}>
                                Voice Note
                              </span>
                              <span className={`font-mono font-semibold ${msg.isSent ? "text-white/80" : (isDarkMode ? "text-white/60" : "text-gray-500")}`}>
                                {playingAudioId === msg.id ? formatDuration(playbackTime) : msg.duration}
                              </span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className={`leading-relaxed font-normal whitespace-pre-wrap ${msg.isSent ? "text-white" : (isDarkMode ? "text-white/80" : "text-gray-800")}`}>{msg.text}</p>
                      )}
                      <span 
                        className={`block text-[8px] text-right mt-1.5 select-none font-mono ${
                          msg.isSent ? "text-white/40" : (isDarkMode ? "text-white/20" : "text-gray-400")
                        }`}
                      >
                        {msg.time}
                      </span>

                      {/* Quick indicator cue for desktop hover */}
                      <div className={`absolute -top-6 right-2 ${isDarkMode ? "bg-black/90 border-white/10 text-white/70" : "bg-white border-gray-200 text-gray-700 shadow-sm"} border px-2 py-0.5 rounded text-[8px] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30`}>
                        Hold/Double-click for menu
                      </div>

                      {/* Message Reactions display capsule */}
                      {msg.reactions && msg.reactions.length > 0 && (
                        <div 
                          className={`absolute -bottom-2.5 ${msg.isSent ? "right-3" : "left-3"} flex items-center gap-1 z-30`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMessageForSheet({ msg, index });
                          }}
                        >
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 450, damping: 15 }}
                            className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] border shadow-sm select-none ${
                              isDarkMode 
                                ? "bg-[#1E1E22] border-white/10 text-white/80 hover:bg-white/10" 
                                : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
                            } transition-colors cursor-pointer`}
                          >
                            <div className="flex items-center gap-0.5">
                              {msg.reactions.map((emoji, i) => (
                                <span key={i} className="inline-block hover:scale-125 transition-transform">{emoji}</span>
                              ))}
                            </div>
                            {msg.reactions.length > 0 && (
                              <span className={`text-[8px] font-mono font-bold ${isDarkMode ? "text-white/40" : "text-gray-400"}`}>
                                {msg.reactions.length}
                              </span>
                            )}
                          </motion.div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                    </React.Fragment>
                  );
                })}
              </AnimatePresence>

              {/* Simulated Typing Indicator Bubble */}
              {isTyping && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex justify-start items-center"
                >
                  <div className={`h-7 w-7 rounded-full ${isDarkMode ? "bg-white/10 border-white/5" : "bg-gray-100 border-gray-200"} border flex items-center justify-center mr-2 self-end shadow-md shrink-0`}>
                    <User className={`h-4 w-4 ${isDarkMode ? "text-white/30" : "text-gray-400"}`} />
                  </div>
                  <div className={`px-4.5 py-3 rounded-[24px_24px_24px_6px] flex items-center gap-1.5 border shadow-sm ${
                    isDarkMode ? "bg-[#1E1E22] border-white/5" : "bg-gray-100 border-gray-200"
                  }`}>
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        initial={{ opacity: 0.3, y: 0, scale: 0.8 }}
                        animate={{
                          opacity: [0.3, 1, 0.3],
                          y: [-3, 3, -3],
                          scale: [0.8, 1.15, 0.8],
                        }}
                        transition={{
                          duration: 1.2,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: i * 0.16,
                        }}
                        className={`w-1.5 h-1.5 rounded-full ${isDarkMode ? "bg-white" : "bg-gray-700"}`}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
              
              <div ref={messageEndRef} />
            </div>

            {/* Floating Action Scroll-to-Bottom Button */}
            <AnimatePresence>
              {showScrollToBottomBtn && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.7, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.7, y: 10 }}
                  onClick={scrollToBottom}
                  className="absolute bottom-20 right-4 h-10 w-10 rounded-full shadow-lg z-30 flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 border border-white/10"
                  style={{
                    backgroundColor: accentColor,
                    boxShadow: `0 4px 14px 0 ${accentColor}4D`
                  }}
                  title="Scroll to bottom"
                >
                  <ArrowDown className="h-5 w-5 text-white" />
                </motion.button>
              )}
            </AnimatePresence>

            {/* Bottom Input Area or Blocked Indicator */}
            {(() => {
              const activeContact = contacts.find(c => c.id === activeContactId);
              if (activeContact?.blocked) {
                return (
                  <div className={`p-4 w-full flex flex-col items-center justify-center gap-2.5 shrink-0 ${
                    isDarkMode ? "bg-[#141417] text-white/50 border-t border-white/5" : "bg-gray-50 text-gray-500 border-t border-gray-200"
                  } text-center font-sans`}>
                    <p className="text-xs font-bold flex items-center gap-1.5"><Ban className="h-3.5 w-3.5 text-red-500" /> This contact is blocked</p>
                    <button
                      type="button"
                      onClick={() => handleToggleBlockContact(activeContact.id)}
                      className="px-4 py-1.5 rounded-full text-[10px] font-extrabold text-white transition-transform active:scale-95 cursor-pointer shadow-md"
                      style={{ backgroundColor: accentColor }}
                    >
                      Unblock Contact
                    </button>
                  </div>
                );
              }

              return (
                <form 
                  onSubmit={handleSendMessage}
                  className={`p-3 ${isDarkMode ? "bg-[#0F0F12] border-white/5" : "bg-white border-gray-100"} flex items-center gap-2 border-t shrink-0 transition-colors duration-300`}
                >
                  {/* Oval input wrapper */}
                  <div className={`flex-1 h-11 px-2.5 ${
                    isRecording
                      ? (isDarkMode ? "bg-red-500/5 border-red-500/20" : "bg-red-50 border-red-200")
                      : (isDarkMode 
                          ? "bg-[#1E1E22] border-white/5 focus-within:border-white/20 focus-within:ring-white/10" 
                          : "bg-gray-100 border-gray-200 focus-within:border-gray-300 focus-within:ring-gray-200")
                  } border rounded-full flex items-center gap-1.5 focus-within:ring-1 transition-all duration-300 overflow-hidden`}>
                    
                    {/* Plus icon attachment button */}
                    <button
                      type="button"
                      onClick={handleAttachImage}
                      disabled={isRecording}
                      title="Attach Image"
                      className={`h-7 w-7 rounded-full flex items-center justify-center ${
                        isRecording 
                          ? "opacity-20 cursor-not-allowed" 
                          : (isDarkMode ? "text-white/40 hover:text-white/80 hover:bg-white/5" : "text-gray-500 hover:text-gray-800 hover:bg-gray-200")
                      } transition-all active:scale-90`}
                    >
                      <Plus className="h-4 w-4" />
                    </button>

                    {isRecording ? (
                      /* High-fidelity Recording Visualizer inside the oval input wrapper */
                      <div className="flex-grow flex items-center justify-between px-1 text-xs select-none">
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping absolute" />
                          <span className="w-2 h-2 rounded-full bg-red-500 relative" />
                          <span className={`font-mono font-bold ${isDarkMode ? "text-red-400" : "text-red-600"}`}>
                            {formatDuration(recordingDuration)}
                          </span>
                        </div>
                        
                        {/* Visualizer waves */}
                        <div className="flex items-end gap-1 h-5 overflow-hidden mx-3 flex-1 justify-center max-w-[120px]">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((bar) => {
                            const delay = (bar % 4) * 150;
                            return (
                              <motion.div
                                key={bar}
                                animate={{
                                  height: ["3px", "16px", "3px"]
                                }}
                                transition={{
                                  repeat: Infinity,
                                  duration: 0.6,
                                  delay: delay / 1000,
                                  ease: "easeInOut"
                                }}
                                className="w-[3px] rounded-full"
                                style={{ backgroundColor: accentColor }}
                              />
                            );
                          })}
                        </div>

                        <span className={`text-[9px] ${isDarkMode ? "text-white/40" : "text-gray-400"} animate-pulse shrink-0`}>
                          Release to send
                        </span>
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={inputText}
                        onChange={handleInputChange}
                        placeholder="Type a message..."
                        className={`flex-1 h-full bg-transparent text-xs ${
                          isDarkMode ? "text-white placeholder-white/20" : "text-gray-900 placeholder-gray-400"
                        } outline-none font-sans`}
                      />
                    )}

                    {/* Microphone Button */}
                    {isRecording ? (
                      <button
                        type="button"
                        onMouseUp={handleStopRecording}
                        onTouchEnd={handleStopRecording}
                        onContextMenu={(e) => e.preventDefault()}
                        className="h-7 w-7 rounded-full flex items-center justify-center bg-red-500 text-white animate-pulse transition-all duration-200 select-none shrink-0 cursor-pointer"
                        title="Release to send voice note"
                      >
                        <Mic className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onMouseDown={handleStartRecording}
                        onMouseUp={handleStopRecording}
                        onMouseLeave={handleCancelRecordingIfActive}
                        onTouchStart={handleStartRecording}
                        onTouchEnd={handleStopRecording}
                        onTouchCancel={handleCancelRecordingIfActive}
                        onContextMenu={(e) => e.preventDefault()}
                        title="Hold to record voice note"
                        className={`h-7 w-7 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer select-none shrink-0 ${
                          isDarkMode 
                            ? "text-white/40 hover:text-white/80 hover:bg-white/5" 
                            : "text-gray-500 hover:text-gray-800 hover:bg-gray-200"
                        }`}
                      >
                        <Mic className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Circular Send Button */}
                  <button
                    type="submit"
                    disabled={isRecording}
                    className={`h-11 w-11 rounded-full flex items-center justify-center text-white shrink-0 shadow-xl border border-white/10 transition-transform active:scale-95 duration-200 cursor-pointer ${
                      isRecording ? "opacity-25 cursor-not-allowed" : ""
                    }`}
                    style={{ 
                      backgroundColor: accentColor,
                      boxShadow: isRecording ? "none" : `0 10px 15px -3px ${accentColor}33`
                    }}
                  >
                    <Send className="h-4 w-4 translate-x-[1px]" />
                  </button>
                </form>
              );
            })()}
          </>
        )}

        {/* Custom Bottom Options Sheet Simulation for Message Options */}
        <AnimatePresence>
          {selectedMessageForSheet && (
            <>
              {/* Dimmed backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedMessageForSheet(null)}
                className="absolute inset-0 bg-black z-40 md:rounded-[32px]"
              />

              {/* Bottom Sheet Card */}
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className={`absolute bottom-0 left-0 right-0 ${
                  isDarkMode 
                    ? "bg-[#141417] border-white/10 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]" 
                    : "bg-white border-gray-200 shadow-[0_-10px_30px_rgba(0,0,0,0.1)]"
                } rounded-t-[24px] border-t p-5 z-50 select-none transition-colors duration-300`}
              >
                {/* Pull handle indicator */}
                <div className={`w-10 h-1 ${isDarkMode ? "bg-[#2C2C2E]" : "bg-gray-300"} rounded-full mx-auto mb-4`} />

                {/* Reaction Picker Row */}
                <div className="mb-4">
                  <p className={`text-[10px] font-bold tracking-wider uppercase mb-2 ${isDarkMode ? "text-white/40" : "text-gray-400"}`}>
                    Select Reaction
                  </p>
                  <div className={`flex items-center justify-between p-2 rounded-2xl border ${
                    isDarkMode ? "bg-white/5 border-white/5" : "bg-gray-50 border-gray-150"
                  }`}>
                    {["❤️", "👍", "🔥", "😂", "😮", "😢", "🙏"].map((emoji) => {
                      const hasReaction = selectedMessageForSheet.msg.reactions?.includes(emoji);
                      return (
                        <motion.button
                          key={emoji}
                          whileHover={{ scale: 1.25, rotate: [0, -5, 5, 0] }}
                          whileTap={{ scale: 0.9 }}
                          type="button"
                          onClick={() => {
                            handleToggleReaction(selectedMessageForSheet.msg.id, emoji);
                            setSelectedMessageForSheet(null);
                          }}
                          className={`text-xl p-2 rounded-xl transition-all relative ${
                            hasReaction 
                              ? (isDarkMode ? "bg-white/10 text-white border border-white/10" : "bg-gray-200 text-gray-900 border border-gray-300") 
                              : "hover:bg-white/5"
                          }`}
                        >
                          <span className="block active:scale-125 transition-transform">{emoji}</span>
                          {hasReaction && (
                            <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#4F46E5]" style={{ backgroundColor: accentColor }} />
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Message preview text */}
                <div className={`p-3 rounded-lg text-[11px] italic mb-4 max-h-16 overflow-y-auto border line-clamp-2 ${
                  isDarkMode ? "bg-[#1C1C1E] border-white/5 text-white/95" : "bg-gray-50 border-gray-150 text-gray-700"
                }`}>
                  {selectedMessageForSheet.msg.text}
                </div>

                {/* Action Options matching exact layout_message_options_sheet.xml layout */}
                <div className="space-y-1">
                  {/* Reply option */}
                  <button
                    type="button"
                    onClick={() => handleReplyMessage(selectedMessageForSheet.msg.text)}
                    className={`w-full h-11 px-3 flex items-center gap-3 rounded-xl ${
                      isDarkMode ? "hover:bg-white/5 text-white/90" : "hover:bg-gray-100 text-gray-800"
                    } text-xs font-semibold transition-all active:scale-[0.98] text-left`}
                  >
                    <Reply className="h-4 w-4 opacity-70" />
                    <span>Reply</span>
                  </button>

                  {/* Copy Option */}
                  <button
                    type="button"
                    onClick={() => handleCopyMessage(selectedMessageForSheet.msg.text)}
                    className={`w-full h-11 px-3 flex items-center gap-3 rounded-xl ${
                      isDarkMode ? "hover:bg-white/5 text-white/90" : "hover:bg-gray-100 text-gray-800"
                    } text-xs font-semibold transition-all active:scale-[0.98] text-left`}
                  >
                    <Copy className="h-4 w-4 opacity-70" />
                    <span>Copy Message</span>
                  </button>

                  {/* Forward Option */}
                  <button
                    type="button"
                    onClick={() => handleForwardClick(selectedMessageForSheet.msg.text)}
                    className={`w-full h-11 px-3 flex items-center gap-3 rounded-xl ${
                      isDarkMode ? "hover:bg-white/5 text-white/90" : "hover:bg-gray-100 text-gray-800"
                    } text-xs font-semibold transition-all active:scale-[0.98] text-left`}
                  >
                    <Forward className="h-4 w-4 opacity-70" />
                    <span>Forward</span>
                  </button>

                  {/* Delete option */}
                  <button
                    type="button"
                    onClick={() => handleDeleteMessage(selectedMessageForSheet.index)}
                    className="w-full h-11 px-3 flex items-center gap-3 rounded-xl hover:bg-[#FF453A]/10 text-[#FF453A] text-xs font-bold transition-all active:scale-[0.98] text-left"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Custom Bottom Settings & Developer Option Sheet */}
        <AnimatePresence>
          {showSettingsDrawer && (
            <>
              {/* Dimmed backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowSettingsDrawer(false)}
                className="absolute inset-0 bg-black z-40 md:rounded-[32px]"
              />

              {/* Bottom Sheet Card */}
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className={`absolute bottom-0 left-0 right-0 ${
                  isDarkMode 
                    ? "bg-[#141417] border-white/10 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]" 
                    : "bg-white border-gray-200 shadow-[0_-10px_30px_rgba(0,0,0,0.1)]"
                } rounded-t-[24px] border-t p-5 z-50 flex flex-col max-h-[85%] select-none overflow-hidden transition-all duration-300`}
              >
                {/* Pull handle indicator */}
                <div className={`w-10 h-1 ${isDarkMode ? "bg-[#2C2C2E]" : "bg-gray-300"} rounded-full mx-auto mb-4 shrink-0`} />
                
                <div className="flex items-center justify-between mb-4 shrink-0">
                  <h3 className={`text-sm font-bold ${isDarkMode ? "text-white" : "text-gray-900"} flex items-center gap-2`}>
                    <Sliders className="h-4 w-4" style={{ color: accentColor }} />
                    <span>Developer Settings</span>
                  </h3>
                  <button 
                    onClick={() => setShowSettingsDrawer(false)}
                    className={`text-xs ${isDarkMode ? "text-white/40 hover:text-white" : "text-gray-500 hover:text-gray-800"} font-semibold`}
                  >
                    Close
                  </button>
                </div>

                {/* Switch between Accent Theme & Source Code */}
                <div className={`flex ${isDarkMode ? "bg-[#0F0F12] border-white/5" : "bg-gray-100 border-gray-200"} p-1 rounded-xl border mb-4 shrink-0 transition-all duration-300`}>
                  <button
                    onClick={() => setShowCodeExplorer(false)}
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                      !showCodeExplorer 
                        ? (isDarkMode ? "bg-white/5 text-white shadow-md" : "bg-white text-gray-900 shadow-sm border border-gray-200/50") 
                        : (isDarkMode ? "text-white/40 hover:text-white/60" : "text-gray-500 hover:text-gray-800")
                    }`}
                  >
                    Accent Color
                  </button>
                  <button
                    onClick={() => setShowCodeExplorer(true)}
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                      showCodeExplorer 
                        ? (isDarkMode ? "bg-white/5 text-white shadow-md" : "bg-white text-gray-900 shadow-sm border border-gray-200/50") 
                        : (isDarkMode ? "text-white/40 hover:text-white/60" : "text-gray-500 hover:text-gray-800")
                    }`}
                  >
                    Android Source
                  </button>
                </div>

                {/* Content Area */}
                <div className="flex-grow overflow-y-auto pr-1">
                  {!showCodeExplorer ? (
                    <div className="space-y-4 py-2">
                      <p className={`text-[11px] ${isDarkMode ? "text-white/40" : "text-gray-500"} leading-relaxed`}>
                        Customize the live application preview theme. Updates elements on-the-fly inside the simulation and matching code bases.
                      </p>
                      
                      {/* Theme Toggle Section */}
                      <div className={`border ${isDarkMode ? "bg-[#1E1E22] border-white/5" : "bg-gray-50 border-gray-200"} rounded-xl p-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between transition-colors duration-300`}>
                        <div className="flex items-center gap-2">
                          <Palette className={`h-4 w-4 ${isDarkMode ? "text-white/60" : "text-gray-600"}`} />
                          <span className={`text-xs ${isDarkMode ? "text-white/80" : "text-gray-700"} font-semibold`}>Theme Style:</span>
                        </div>
                        <div className={`flex ${isDarkMode ? "bg-[#0F0F12] border-white/5" : "bg-gray-200 border-gray-300/60"} p-0.5 rounded-lg border transition-all`}>
                          <button
                            type="button"
                            onClick={() => setIsDarkMode(true)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold rounded-md transition-all ${
                              isDarkMode
                                ? "bg-white/5 text-white shadow"
                                : "text-white/40 hover:text-white/60"
                            }`}
                          >
                            <Moon className="h-3.5 w-3.5" />
                            <span>Dark Premium</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsDarkMode(false)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold rounded-md transition-all ${
                              !isDarkMode
                                ? "bg-[#007AFF] text-white shadow"
                                : (isDarkMode ? "text-white/40 hover:text-white/60" : "text-gray-500 hover:text-gray-700")
                            }`}
                          >
                            <Sun className="h-3.5 w-3.5" />
                            <span>Light High-Contrast</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {PRESETS.map((preset) => (
                          <button
                            key={preset.name}
                            onClick={() => setAccentColor(preset.hex)}
                            className={`p-3 rounded-xl border flex items-center gap-2 transition-all text-left ${
                              accentColor === preset.hex
                                ? (isDarkMode ? "border-white bg-white/5 font-bold" : "border-gray-900 bg-gray-100 font-bold")
                                : (isDarkMode ? "border-white/5 bg-[#1E1E22] hover:bg-white/5" : "border-gray-200 bg-gray-50 hover:bg-gray-100")
                            }`}
                          >
                            <div className="h-4 w-4 rounded-full shrink-0" style={{ backgroundColor: preset.hex }} />
                            <span className={`text-[11px] ${isDarkMode ? "text-white/80" : "text-gray-800"} truncate`}>{preset.name}</span>
                          </button>
                        ))}
                      </div>

                      {/* Custom color input */}
                      <div className={`border ${isDarkMode ? "bg-[#1E1E22] border-white/5" : "bg-gray-50 border-gray-200"} rounded-xl p-3 flex items-center justify-between transition-colors duration-300`}>
                        <span className={`text-xs ${isDarkMode ? "text-white/60" : "text-gray-600"} font-semibold`}>Custom HEX Code:</span>
                        <div className="flex items-center gap-2">
                          <input 
                            type="color" 
                            value={accentColor}
                            onChange={(e) => setAccentColor(e.target.value)}
                            className={`h-7 w-7 rounded cursor-pointer bg-transparent border ${isDarkMode ? "border-white/10" : "border-gray-300"} overflow-hidden`}
                          />
                          <span className={`text-xs font-mono font-bold ${isDarkMode ? "bg-black/40 text-white border-white/5" : "bg-white text-gray-800 border-gray-200"} px-2 py-1 rounded border`}>
                            {accentColor.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 py-2 flex flex-col h-full min-h-[350px]">
                      {/* Dropdown menu to pick files */}
                      <div className="flex flex-col gap-1.5">
                        <label className={`text-[10px] uppercase font-bold ${isDarkMode ? "text-white/40" : "text-gray-500"} tracking-wider`}>Select Android File</label>
                        <select
                          value={selectedFile.name}
                          onChange={(e) => {
                            const file = androidCodebase.find(f => f.name === e.target.value);
                            if (file) setSelectedFile(file);
                          }}
                          className={`w-full ${
                            isDarkMode ? "bg-[#1E1E22] border-white/5 text-white" : "bg-gray-50 border-gray-200 text-gray-900"
                          } border rounded-xl p-2.5 text-xs outline-none focus:border-white/20 transition-all`}
                        >
                          {androidCodebase.map((file) => (
                            <option key={file.name} value={file.name}>
                              {file.category} — {file.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Path & Description */}
                      <div className={`border ${isDarkMode ? "bg-white/2 border-white/5" : "bg-gray-50 border-gray-200"} p-3 rounded-xl`}>
                        <span className={`text-[10px] font-mono ${isDarkMode ? "text-white/40" : "text-gray-500"} block mb-1`}>{selectedFile.path}</span>
                        <p className={`text-[11px] ${isDarkMode ? "text-white/60" : "text-gray-700"} leading-normal`}>{selectedFile.description}</p>
                      </div>

                      {/* Interactive syntax display */}
                      <div className={`flex-1 min-h-[180px] ${
                        isDarkMode ? "bg-[#0F0F12] border-white/5" : "bg-gray-100 border-gray-200"
                      } rounded-xl border p-3 font-mono text-[11px] overflow-auto text-left relative transition-colors duration-300`}>
                        <button
                          onClick={handleCopyCode}
                          className={`absolute top-2 right-2 px-2.5 py-1 rounded-lg ${
                            isDarkMode 
                              ? "bg-white/5 hover:bg-white/10 border-white/10 text-white" 
                              : "bg-white hover:bg-gray-50 border-gray-200 text-gray-700 shadow-sm"
                          } border text-[10px] font-semibold transition-all active:scale-95 flex items-center gap-1.5`}
                        >
                          {copied ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" />
                              <span className="text-emerald-300">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3 text-white/60" />
                              <span>Copy File</span>
                            </>
                          )}
                        </button>
                        <pre className={`whitespace-pre overflow-x-auto ${isDarkMode ? "text-white/75" : "text-gray-800"} mt-6 font-mono leading-relaxed`}>
                          <code>{getProcessedContent(selectedFile.content)}</code>
                        </pre>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer info */}
                <div className={`pt-3 border-t ${isDarkMode ? "border-white/5 text-white/20" : "border-gray-200 text-gray-400"} text-center shrink-0`}>
                  <p className="text-[10px]">
                    Designed for LefatleStudios • com.lefatlestudios.ochat
                  </p>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Contact Selection Overlay (Simulated) */}
        <AnimatePresence>
          {forwardMessageContent !== null && (
            <>
              {/* Dimmed backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setForwardMessageContent(null)}
                className="absolute inset-0 bg-black/60 z-50 md:rounded-[32px]"
              />

              {/* Centered Modal Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 350 }}
                className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-[340px] max-h-[80%] ${
                  isDarkMode 
                    ? "bg-[#141417] border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)]" 
                    : "bg-white border-gray-200 shadow-[0_20px_50px_rgba(0,0,0,0.15)]"
                } rounded-[24px] border p-5 z-50 flex flex-col overflow-hidden select-none transition-colors duration-300`}
              >
                {/* Header */}
                <div className="flex items-center gap-2.5 mb-3 shrink-0">
                  <div className="h-8 w-8 rounded-full flex items-center justify-center" style={{ backgroundColor: `${accentColor}20`, color: accentColor }}>
                    <Forward className="h-4 w-4" />
                  </div>
                  <div className="text-left">
                    <h3 className={`text-sm font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>Forward Message</h3>
                    <p className={`text-[10px] ${isDarkMode ? "text-white/40" : "text-gray-500"}`}>Share content with contacts</p>
                  </div>
                </div>

                {/* Message preview block */}
                <div className={`p-2.5 rounded-xl text-[11px] mb-3 border shrink-0 text-left line-clamp-2 max-h-[50px] overflow-hidden ${
                  isDarkMode ? "bg-white/5 border-white/5 text-white/70" : "bg-gray-50 border-gray-150 text-gray-600"
                }`}>
                  <span className="font-semibold text-[9px] block opacity-50 mb-0.5 uppercase tracking-wider">Message Content</span>
                  "{forwardMessageContent}"
                </div>

                {/* Search Bar */}
                <div className="mb-3 shrink-0 relative">
                  <input
                    type="text"
                    value={contactSearchQuery}
                    onChange={(e) => setContactSearchQuery(e.target.value)}
                    placeholder="Search contacts..."
                    className={`w-full h-9 pl-3 pr-8 rounded-xl text-xs outline-none border transition-all ${
                      isDarkMode 
                        ? "bg-[#1E1E22] border-white/5 text-white focus:border-white/20 placeholder-white/20" 
                        : "bg-gray-100 border-gray-200 text-gray-900 focus:border-gray-300 placeholder-gray-400"
                    }`}
                  />
                  <div className={`absolute right-2.5 top-2.5 ${isDarkMode ? "text-white/20" : "text-gray-400"}`}>
                    <Search className="h-4 w-4" />
                  </div>
                </div>

                {/* Contacts List */}
                <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5 mb-4 max-h-[180px] scrollbar-thin">
                  {contacts.filter(contact => 
                    contact.name.toLowerCase().includes(contactSearchQuery.toLowerCase())
                  ).length > 0 ? (
                    contacts.filter(contact => 
                      contact.name.toLowerCase().includes(contactSearchQuery.toLowerCase())
                    ).map((contact) => {
                      const isSelected = selectedContacts.includes(contact.id);
                      return (
                        <div
                          key={contact.id}
                          onClick={() => handleToggleContactSelection(contact.id)}
                          className={`flex items-center justify-between p-2 rounded-xl border transition-all cursor-pointer ${
                            isSelected 
                              ? (isDarkMode ? "bg-white/5 border-white/10" : "bg-gray-50 border-gray-200") 
                              : "border-transparent hover:bg-white/2"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            {/* Contact Avatar */}
                            <div 
                              className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-sm"
                              style={{ backgroundColor: contact.color }}
                            >
                              {contact.initials}
                            </div>
                            <div className="text-left">
                              <p className={`text-xs font-bold ${isDarkMode ? "text-white/90" : "text-gray-800"}`}>{contact.name}</p>
                              <p className={`text-[9px] ${isDarkMode ? "text-white/40" : "text-gray-400"}`}>{contact.handle}</p>
                            </div>
                          </div>

                          {/* Check Circle Selection state */}
                          <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center transition-all ${
                            isSelected 
                              ? "border-transparent text-white" 
                              : (isDarkMode ? "border-white/10 text-transparent" : "border-gray-300 text-transparent")
                          }`}
                          style={{ backgroundColor: isSelected ? accentColor : "transparent" }}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-6 text-center">
                      <p className={`text-xs ${isDarkMode ? "text-white/30" : "text-gray-400"}`}>No contacts found</p>
                    </div>
                  )}
                </div>

                {/* Footer Buttons */}
                <div className="flex items-center gap-2.5 shrink-0 pt-3 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setForwardMessageContent(null)}
                    className={`flex-1 h-9 rounded-xl text-xs font-semibold border ${
                      isDarkMode 
                        ? "bg-transparent border-white/5 text-white/60 hover:bg-white/5 hover:text-white" 
                        : "bg-transparent border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                    } transition-colors active:scale-95`}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={selectedContacts.length === 0}
                    onClick={handleExecuteForward}
                    className={`flex-1 h-9 rounded-xl text-xs font-semibold text-white transition-all active:scale-95 flex items-center justify-center gap-1.5 ${
                      selectedContacts.length === 0 ? "opacity-40 cursor-not-allowed" : "hover:opacity-90"
                    }`}
                    style={{ backgroundColor: accentColor }}
                  >
                    <span>Send</span>
                    {selectedContacts.length > 0 && (
                      <span className="h-4 min-w-4 px-1 bg-white/20 rounded-full flex items-center justify-center text-[9px] font-bold font-mono">
                        {selectedContacts.length}
                      </span>
                    )}
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Toast Notification Overlay */}
        <AnimatePresence>
          {showToast && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-20 left-1/2 transform -translate-x-1/2 bg-black/95 px-4 py-2 rounded-full border border-white/10 z-50 shadow-lg pointer-events-none"
            >
              <span className="text-[10px] font-semibold text-white/90 tracking-wider font-sans">
                {showToast}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
