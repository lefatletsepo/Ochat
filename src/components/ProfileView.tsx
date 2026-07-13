import React, { useState, useRef } from "react";
import { 
  ArrowLeft, 
  Search, 
  Pencil, 
  QrCode, 
  Plus, 
  Sparkles, 
  Key, 
  Lock, 
  List, 
  MessageSquare, 
  Megaphone, 
  Bell, 
  Database, 
  Accessibility, 
  Globe, 
  HelpCircle, 
  UserPlus, 
  Infinity, 
  Check, 
  X,
  Palette
} from "lucide-react";

const profileAvatar = "/src/assets/images/profile_avatar_1783800497504.jpg";

interface ProfileViewProps {
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  accentColor: string;
  setAccentColor: (val: string) => void;
  profileName: string;
  setProfileName: (val: string) => void;
  profileHandle: string;
  setProfileHandle: (val: string) => void;
  profileStatus: string;
  setProfileStatus: (val: string) => void;
  onBack: () => void;
  triggerToast: (msg: string) => void;
  isHighContrast?: boolean;
  setIsHighContrast?: (val: boolean) => void;
}

export default function ProfileView({
  isDarkMode,
  setIsDarkMode,
  accentColor,
  setAccentColor,
  profileName,
  setProfileName,
  profileHandle,
  setProfileHandle,
  profileStatus,
  setProfileStatus,
  onBack,
  triggerToast,
  isHighContrast = false,
  setIsHighContrast
}: ProfileViewProps) {
  const [scrollY, setScrollY] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  
  // Local edit inputs
  const [tempName, setTempName] = useState(profileName);
  const [tempHandle, setTempHandle] = useState(profileHandle);
  const [tempStatus, setTempStatus] = useState(profileStatus);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollY(e.currentTarget.scrollTop);
  };

  const handleSave = () => {
    if (!tempName.trim()) {
      triggerToast("Name cannot be empty");
      return;
    }
    setProfileName(tempName);
    setProfileHandle(tempHandle.startsWith("@") ? tempHandle : "@" + tempHandle);
    setProfileStatus(tempStatus);
    setIsEditing(false);
    triggerToast("Profile updated successfully!");
  };

  const startEditing = () => {
    setTempName(profileName);
    setTempHandle(profileHandle);
    setTempStatus(profileStatus);
    setIsEditing(true);
  };

  // Menu settings items matching the images
  const settingsItems = [
    {
      id: "subscriptions",
      title: "Subscriptions",
      description: "Explore premium benefits",
      icon: Sparkles,
      color: "text-amber-500"
    },
    {
      id: "account",
      title: "Account",
      description: "Security notifications, change number",
      icon: Key,
      color: "text-blue-500"
    },
    {
      id: "privacy",
      title: "Privacy",
      description: "Blocked accounts, disappearing messages",
      icon: Lock,
      color: "text-emerald-500"
    },
    {
      id: "lists",
      title: "Lists",
      description: "Manage people and groups",
      icon: List,
      color: "text-indigo-500"
    },
    {
      id: "chats",
      title: "Chats",
      description: "Theme, wallpapers, chat history",
      icon: MessageSquare,
      color: "text-teal-500",
      action: () => setIsThemeModalOpen(true)
    },
    {
      id: "broadcasts",
      title: "Broadcasts",
      description: "Manage lists and send broadcasts",
      icon: Megaphone,
      color: "text-purple-500"
    },
    {
      id: "notifications",
      title: "Notifications",
      description: "Message, group & call tones",
      icon: Bell,
      color: "text-rose-500"
    },
    {
      id: "storage",
      title: "Storage and data",
      description: "Network usage, auto-download",
      icon: Database,
      color: "text-cyan-500"
    },
    {
      id: "accessibility",
      title: "Accessibility",
      description: "Increase contrast, animation",
      icon: Accessibility,
      color: "text-orange-500",
      action: () => {
        if (setIsHighContrast) {
          setIsHighContrast(!isHighContrast);
          triggerToast(`High contrast mode ${!isHighContrast ? "enabled" : "disabled"}`);
        } else {
          triggerToast("Accessibility options toggled");
        }
      }
    },
    {
      id: "language",
      title: "App language",
      description: "English (device's language)",
      icon: Globe,
      color: "text-sky-500"
    },
    {
      id: "help",
      title: "Help and feedback",
      description: "Help centre, contact us, privacy policy",
      icon: HelpCircle,
      color: "text-gray-500"
    },
    {
      id: "invite",
      title: "Invite a friend",
      description: "Share the Ochat experience",
      icon: UserPlus,
      color: "text-emerald-600"
    }
  ];

  // Subtle CSS WhatsApp-like wallpaper doodle pattern
  const doodleBackgroundStyle = isDarkMode
    ? {
        backgroundImage: `radial-gradient(circle at 20px 20px, rgba(255, 255, 255, 0.03) 2px, transparent 0)`,
        backgroundSize: "24px 24px"
      }
    : {
        backgroundImage: `radial-gradient(circle at 20px 20px, rgba(0, 0, 0, 0.03) 2px, transparent 0)`,
        backgroundSize: "24px 24px"
      };

  return (
    <div 
      className="flex-1 flex flex-col overflow-hidden h-full select-none"
      style={{ backgroundColor: isDarkMode ? "#0F0F12" : "#FFFFFF" }}
    >
      {/* 1. Header Toolbar (Sticky) */}
      <div 
        className={`h-16 px-4 flex items-center justify-between z-30 shrink-0 transition-all duration-300 border-b ${
          scrollY > 60 
            ? (isDarkMode ? "bg-[#141417]/95 border-white/10 shadow-md" : "bg-white/95 border-gray-200/80 shadow-sm")
            : "bg-transparent border-transparent"
        }`}
        style={{
          backdropFilter: scrollY > 60 ? "blur(8px)" : "none"
        }}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className={`h-9 w-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95 ${
              isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"
            }`}
            title="Back to Home"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          
          {/* Centered Name title shown ONLY when scrolled past the large name avatar block */}
          <div className={`transition-all duration-300 ${scrollY > 150 ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2 pointer-events-none"}`}>
            <h2 className={`text-base font-extrabold flex items-center gap-1.5 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
              <span>{profileName}</span>
              <span className="inline-flex h-4.5 w-4.5 rounded-full bg-emerald-500 text-white items-center justify-center text-[9px] font-bold">
                <Plus className="h-2.5 w-2.5" />
              </span>
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => triggerToast("Search profile settings...")}
            className={`h-9 w-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95 ${
              isDarkMode ? "hover:bg-white/5 text-white/80 hover:text-white" : "hover:bg-gray-100 text-gray-700 hover:text-gray-900"
            }`}
            title="Search settings"
          >
            <Search className="h-4.5 w-4.5" />
          </button>
          <button
            onClick={startEditing}
            className={`h-9 w-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95 ${
              isDarkMode ? "hover:bg-white/5 text-white/80 hover:text-white" : "hover:bg-gray-100 text-gray-700 hover:text-gray-900"
            }`}
            title="Edit profile"
          >
            <Pencil className="h-4.5 w-4.5" />
          </button>
          <button
            onClick={() => triggerToast("Displaying personal QR code...")}
            className={`h-9 w-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95 ${
              isDarkMode ? "hover:bg-white/5 text-white/80 hover:text-white" : "hover:bg-gray-100 text-gray-700 hover:text-gray-900"
            }`}
            title="My QR code"
          >
            <QrCode className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* 2. Scrollable Body Content */}
      <div 
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto scrollbar-none"
      >
        
        {/* Profile Card Header with Wallpaper Background */}
        <div 
          className={`relative pt-4 pb-8 flex flex-col items-center justify-center transition-all duration-300 ${
            isDarkMode ? "bg-[#182229]" : "bg-[#efeae2]"
          }`}
          style={doodleBackgroundStyle}
        >
          {/* Subtle Doodle SVG shapes floating overlay to enrich the WhatsApp/Ochat theme */}
          <div className="absolute inset-0 pointer-events-none opacity-10 select-none overflow-hidden">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className="absolute top-0 left-0">
              <path d="M20,40 Q40,30 60,40 T100,40" stroke={isDarkMode ? "white" : "black"} fill="none" strokeWidth="1" />
              <circle cx="280" cy="50" r="15" stroke={isDarkMode ? "white" : "black"} fill="none" strokeWidth="1" />
              <rect x="50" y="100" width="20" height="20" rx="4" stroke={isDarkMode ? "white" : "black"} fill="none" strokeWidth="1" />
              <path d="M150,110 L170,130 M170,110 L150,130" stroke={isDarkMode ? "white" : "black"} strokeWidth="1" />
              <circle cx="340" cy="140" r="5" fill={isDarkMode ? "white" : "black"} />
            </svg>
          </div>

          {/* Thought Bubble - Status message */}
          <div className="relative mb-3 animate-bounce shadow-md">
            <button 
              onClick={startEditing}
              className={`px-4 py-2 rounded-[20px] text-xs font-semibold max-w-[200px] text-center border relative transition-transform duration-200 active:scale-95 ${
                isDarkMode 
                  ? "bg-[#1F2C34] text-white/90 border-white/10" 
                  : "bg-white text-gray-800 border-gray-200"
              }`}
            >
              <span>{profileStatus}</span>
              {/* Bubble Arrow Caret */}
              <div 
                className={`absolute w-3 h-3 rotate-45 border-b border-r bottom-[-6px] left-1/2 -translate-x-1/2 ${
                  isDarkMode ? "bg-[#1F2C34] border-white/10" : "bg-white border-gray-200"
                }`}
              />
            </button>
          </div>

          {/* Circular Profile Avatar image */}
          <div className="relative">
            <div className={`h-28 w-28 rounded-full overflow-hidden border-[4px] shadow-2xl relative transition-transform duration-500 hover:scale-105 ${
              isDarkMode ? "border-[#182229]" : "border-white"
            }`}>
              <img 
                src={profileAvatar} 
                className="h-full w-full object-cover" 
                alt="Profile photo" 
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Circular active dot status badge */}
            <div className="absolute top-1 left-1 h-4 w-4 bg-emerald-500 border-2 rounded-full shadow-md animate-pulse border-white dark:border-[#182229]" />
          </div>

          {/* User Name with verified Green Plus badge */}
          <button 
            onClick={startEditing}
            className={`mt-4 group flex items-center justify-center gap-2 cursor-pointer focus:outline-none`}
          >
            <h1 className={`text-2xl font-black tracking-tight flex items-center gap-2 ${
              isDarkMode ? "text-white" : "text-gray-900"
            }`}>
              <span>{profileName}</span>
              <span className="inline-flex h-6 w-6 rounded-full bg-[#25D366] text-white items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <Plus className="h-4.5 w-4.5" />
              </span>
            </h1>
          </button>

          {/* User Handle */}
          <button 
            onClick={startEditing}
            className="text-xs font-medium mt-1 tracking-wide text-gray-500 hover:text-gray-400 focus:outline-none"
          >
            {profileHandle}
          </button>
        </div>

        {/* 3. Settings Menu Items List */}
        <div className={`py-2 px-1 divide-y ${isDarkMode ? "divide-white/5" : "divide-gray-100"}`}>
          {settingsItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <button
                key={item.id}
                onClick={item.action || (() => triggerToast(`Clicked ${item.title}`))}
                className={`w-full py-4 px-4 flex items-center text-left gap-4 transition-colors cursor-pointer ${
                  isDarkMode 
                    ? "hover:bg-white/5 active:bg-white/10 text-white" 
                    : "hover:bg-gray-50 active:bg-gray-100 text-gray-800"
                }`}
              >
                <div className={`shrink-0 ${item.color}`}>
                  <IconComponent className="h-5.5 w-5.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`text-sm font-bold tracking-tight ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                    {item.title}
                  </h3>
                  <p className={`text-xs mt-0.5 truncate ${isDarkMode ? "text-white/45" : "text-gray-500"}`}>
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}

          {/* Separator */}
          <div className={`h-2.5 ${isDarkMode ? "bg-black/20" : "bg-gray-100/60"}`} />

          {/* Accounts Centre Meta Item */}
          <button
            onClick={() => triggerToast("Opening Accounts Centre...")}
            className={`w-full py-4 px-4 flex items-center text-left gap-4 transition-colors cursor-pointer ${
              isDarkMode 
                ? "hover:bg-white/5 active:bg-white/10 text-white" 
                : "hover:bg-gray-50 active:bg-gray-100 text-gray-800"
            }`}
          >
            <div className="shrink-0 text-indigo-500">
              <Infinity className="h-5.5 w-5.5" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className={`text-sm font-bold tracking-tight flex items-center gap-1.5 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                <span>Accounts Centre</span>
              </h3>
              <p className={`text-xs mt-0.5 whitespace-normal ${isDarkMode ? "text-white/45" : "text-gray-500"} leading-relaxed`}>
                Control your experience across WhatsApp, Facebook, Instagram and more.
              </p>
            </div>
          </button>
        </div>

        {/* Footer info branding matching original theme */}
        <div className={`py-8 text-center text-[10px] uppercase tracking-widest ${isDarkMode ? "text-white/20" : "text-gray-400"}`}>
          Ochat core • LefatleStudios v1.2
        </div>
      </div>

      {/* 4. Edit Profile Modal Dialog Overlay */}
      {isEditing && (
        <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div 
            className={`w-full max-w-sm rounded-[24px] border p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 ${
              isDarkMode 
                ? "bg-[#141417] border-white/10 text-white" 
                : "bg-white border-gray-200 text-gray-900"
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold flex items-center gap-1.5">
                <Pencil className="h-4.5 w-4.5 text-emerald-500" />
                <span>Edit Profile</span>
              </h3>
              <button 
                onClick={() => setIsEditing(false)}
                className={`p-1.5 rounded-full transition-colors ${isDarkMode ? "hover:bg-white/5" : "hover:bg-gray-100"}`}
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-white/40" : "text-gray-500"}`}>
                  Profile Name
                </label>
                <input 
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className={`w-full h-10 px-3.5 rounded-xl text-xs outline-none border transition-all ${
                    isDarkMode 
                      ? "bg-[#1E1E22] border-white/5 text-white focus:border-white/20" 
                      : "bg-gray-50 border-gray-200 text-gray-900 focus:border-gray-300"
                  }`}
                  placeholder="Enter name"
                />
              </div>

              <div>
                <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-white/40" : "text-gray-500"}`}>
                  Profile Handle
                </label>
                <input 
                  type="text"
                  value={tempHandle}
                  onChange={(e) => setTempHandle(e.target.value)}
                  className={`w-full h-10 px-3.5 rounded-xl text-xs outline-none border transition-all ${
                    isDarkMode 
                      ? "bg-[#1E1E22] border-white/5 text-white focus:border-white/20" 
                      : "bg-gray-50 border-gray-200 text-gray-900 focus:border-gray-300"
                  }`}
                  placeholder="Enter handle (e.g. @darksouled_boy)"
                />
              </div>

              <div>
                <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-white/40" : "text-gray-500"}`}>
                  Status Message
                </label>
                <input 
                  type="text"
                  value={tempStatus}
                  onChange={(e) => setTempStatus(e.target.value)}
                  className={`w-full h-10 px-3.5 rounded-xl text-xs outline-none border transition-all ${
                    isDarkMode 
                      ? "bg-[#1E1E22] border-white/5 text-white focus:border-white/20" 
                      : "bg-gray-50 border-gray-200 text-gray-900 focus:border-gray-300"
                  }`}
                  placeholder="Enter status"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => setIsEditing(false)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isDarkMode 
                    ? "bg-white/5 hover:bg-white/10 text-white" 
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                }`}
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white transition-all hover:opacity-90 shadow-md"
                style={{ backgroundColor: accentColor }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Theme Customizer Modal Dialog Overlay */}
      {isThemeModalOpen && (
        <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div 
            className={`w-full max-w-sm rounded-[24px] border p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 ${
              isDarkMode 
                ? "bg-[#141417] border-white/10 text-white" 
                : "bg-white border-gray-200 text-gray-900"
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold flex items-center gap-1.5">
                <Palette className="h-4.5 w-4.5 text-blue-500" />
                <span>Theme & Colors</span>
              </h3>
              <button 
                onClick={() => setIsThemeModalOpen(false)}
                className={`p-1.5 rounded-full transition-colors ${isDarkMode ? "hover:bg-white/5" : "hover:bg-gray-100"}`}
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="space-y-5">
              {/* Dark Mode toggle bar */}
              <div className={`border rounded-xl p-3 flex items-center justify-between transition-colors ${
                isDarkMode ? "bg-[#1E1E22] border-white/5" : "bg-gray-50 border-gray-200"
              }`}>
                <span className="text-xs font-bold">App Theme:</span>
                <div className="flex bg-black/10 p-0.5 rounded-lg border border-white/5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsDarkMode(true);
                      triggerToast("Dark mode enabled");
                    }}
                    className={`flex items-center gap-1 px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                      isDarkMode ? "bg-blue-500 text-white shadow" : "text-gray-400 hover:text-gray-300"
                    }`}
                  >
                    <span>Dark</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsDarkMode(false);
                      triggerToast("Light mode enabled");
                    }}
                    className={`flex items-center gap-1 px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                      !isDarkMode ? "bg-blue-500 text-white shadow" : "text-gray-400 hover:text-gray-500"
                    }`}
                  >
                    <span>Light</span>
                  </button>
                </div>
              </div>

              {/* Accent Color Presets */}
              <div className="space-y-2.5">
                <label className={`block text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? "text-white/40" : "text-gray-500"}`}>
                  Accent Color
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: "Clean Indigo", hex: "#4F46E5" },
                    { name: "Apple Blue", hex: "#007AFF" },
                    { name: "Emerald Green", hex: "#10B981" },
                    { name: "Coral Sunset", hex: "#FF7F50" },
                    { name: "Cyberpunk Pink", hex: "#EC4899" },
                    { name: "Amber Gold", hex: "#F59E0B" }
                  ].map((p) => {
                    const active = accentColor === p.hex;
                    return (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => {
                          setAccentColor(p.hex);
                          triggerToast(`Accent configured: ${p.name}`);
                        }}
                        className={`p-2 rounded-xl border flex items-center gap-2 transition-all text-left cursor-pointer ${
                          active
                            ? (isDarkMode ? "border-white bg-white/5 font-bold" : "border-gray-900 bg-gray-100 font-bold")
                            : (isDarkMode ? "border-white/5 bg-[#1E1E22] hover:bg-white/5" : "border-gray-200 bg-gray-50 hover:bg-gray-100")
                        }`}
                      >
                        <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: p.hex }} />
                        <span className="text-[10px] truncate">{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex mt-6">
              <button 
                onClick={() => setIsThemeModalOpen(false)}
                type="button"
                className="w-full py-2.5 bg-blue-500 hover:opacity-90 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                style={{ backgroundColor: accentColor }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
