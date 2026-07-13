import React, { useState } from "react";
import { 
  ArrowLeft, 
  ChevronRight, 
  Volume2, 
  VolumeX, 
  Star, 
  Trash2, 
  Clock, 
  Users, 
  File, 
  Link as LinkIcon, 
  Image as ImageIcon, 
  Check, 
  X,
  Lock
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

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
}

interface ContactProfileViewProps {
  isDarkMode: boolean;
  accentColor: string;
  contact: Contact;
  onBack: () => void;
  triggerToast: (msg: string) => void;
}

// Simulated shared assets for the Media Tab
const SHARED_MEDIA_IMAGES = [
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=300&auto=format&fit=crop&q=80", // cafe
  "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=300&auto=format&fit=crop&q=80", // car cruising
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&auto=format&fit=crop&q=80", // coffee morning
  "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=300&auto=format&fit=crop&q=80", // tech
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80", // model ZK
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80", // model NM
];

const SHARED_DOCUMENTS = [
  { name: "Project_Proposal_Hichat.pdf", size: "4.2 MB", date: "July 10, 2026" },
  { name: "H Havana_Cafe_Menu_v3.pdf", size: "1.8 MB", date: "July 8, 2026" },
  { name: "Invoice_LefatleStudios_239.xlsx", size: "782 KB", date: "July 5, 2026" },
  { name: "Architecture_Vite_React4.png", size: "12.4 MB", date: "July 1, 2026" },
];

const SHARED_LINKS = [
  { title: "LefatleStudios Official Web Portfolio", url: "https://lefatlestudios.com", desc: "Crafting beautiful interactive user interfaces across platforms." },
  { title: "Vite + React Onboarding & Routing Guidelines", url: "https://vite.dev", desc: "Official Vite build tool and development documentation." },
  { title: "Tailwind CSS Utility Design Presets", url: "https://tailwindcss.com", desc: "A utility-first CSS framework for rapid UI styling on-the-fly." },
];

export default function ContactProfileView({
  isDarkMode,
  accentColor,
  contact,
  onBack,
  triggerToast
}: ContactProfileViewProps) {

  const [activeProfileTab, setActiveProfileTab] = useState<"details" | "media_gallery">("details");
  const [gallerySubTab, setGallerySubTab] = useState<"media" | "links" | "docs">("media");
  
  // Toggle states
  const [muteNotification, setMuteNotification] = useState(false);
  const [customNotification, setCustomNotification] = useState(false);
  const [mediaVisibility, setMediaVisibility] = useState(true);
  
  // Lightbox modal image zoom state
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  const textBg = isDarkMode ? "bg-[#1E1E22] border-white/5 text-white" : "bg-gray-100 border-gray-200 text-gray-900";
  const cardBg = isDarkMode ? "bg-[#141417]/95 border-white/5 text-white" : "bg-white border-gray-150 text-gray-900 shadow-sm";
  const labelColor = isDarkMode ? "text-white/40" : "text-gray-500";

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden select-none relative">
      
      {/* =========================================================================
         SCREEN 1: DETAILED CONTACT PROFILE OVERVIEW
         ========================================================================= */}
      {activeProfileTab === "details" && (
        <div className={`flex-1 flex flex-col h-full overflow-y-auto scrollbar-none ${isDarkMode ? "bg-[#09090B]" : "bg-[#F3F4F6]"}`}>
          
          {/* Header */}
          <div className="h-14 px-4 flex items-center shrink-0 mb-2 relative">
            <button
              onClick={onBack}
              className={`p-2 rounded-full ${isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"}`}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h3 className={`text-base font-black ml-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
              Contact Details
            </h3>
          </div>

          {/* Profile Author Badge */}
          <div className="flex flex-col items-center justify-center py-6 shrink-0">
            <div 
              className="h-28 w-28 rounded-full border-[4px] border-blue-500 shadow-2xl flex items-center justify-center text-4xl font-black text-white shrink-0 mb-4 overflow-hidden"
              style={{ backgroundColor: contact.color }}
            >
              {contact.id === "1" ? (
                <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80" className="h-full w-full object-cover" alt="" />
              ) : (
                <span>{contact.initials}</span>
              )}
            </div>

            <h2 className={`text-xl font-black ${isDarkMode ? "text-white" : "text-gray-900"}`}>
              {contact.name}
            </h2>
            <p className="text-xs text-gray-400 mt-1 font-semibold">{contact.handle}</p>
            <p className={`text-[10px] mt-2.5 px-3.5 py-1.5 rounded-full font-bold uppercase tracking-wider ${
              isDarkMode ? "bg-white/5 text-emerald-400" : "bg-emerald-500/10 text-emerald-600"
            }`}>
              Always available, just contact me 💌
            </p>
          </div>

          {/* Media Links & Docs Section */}
          <div className={`m-4 p-4 rounded-2xl border ${cardBg} text-left`}>
            <button
              onClick={() => setActiveProfileTab("media_gallery")}
              className="w-full flex items-center justify-between mb-3 text-xs font-black"
            >
              <span className={isDarkMode ? "text-white" : "text-gray-800"}>Media, Links & Documents (269)</span>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </button>

            {/* Horizontal row previewing recent shared photos */}
            <div className="grid grid-cols-3 gap-2 py-1">
              {SHARED_MEDIA_IMAGES.slice(0, 3).map((img, i) => (
                <div 
                  key={i} 
                  className="h-20 rounded-xl overflow-hidden cursor-pointer hover:opacity-90 active:scale-95 transition-all"
                  onClick={() => {
                    setActiveProfileTab("media_gallery");
                    setGallerySubTab("media");
                  }}
                >
                  <img src={img} className="h-full w-full object-cover" alt="" />
                </div>
              ))}
            </div>
          </div>

          {/* Setting Preference Lists */}
          <div className={`mx-4 mb-6 p-4 rounded-2xl border text-left divide-y ${
            isDarkMode ? "bg-[#141417]/95 border-white/5 divide-white/5 text-white" : "bg-white border-gray-150 divide-gray-100 text-gray-900 shadow-sm"
          }`}>
            
            {/* Mute Notifications */}
            <div className="flex items-center justify-between py-3">
              <div>
                <h4 className="text-xs font-black">Mute Notifications</h4>
                <p className="text-[10px] text-gray-400 mt-0.5">Silence incoming calls & text popups</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={muteNotification}
                  onChange={() => {
                    setMuteNotification(!muteNotification);
                    triggerToast(`Notifications for ${contact.name} ${!muteNotification ? "muted" : "unmuted"}`);
                  }}
                  className="sr-only peer"
                />
                <div className="w-10 h-6 bg-gray-300 dark:bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500" />
              </label>
            </div>

            {/* Custom Notifications */}
            <div className="flex items-center justify-between py-3">
              <div>
                <h4 className="text-xs font-black">Custom Notification Ring</h4>
                <p className="text-[10px] text-gray-400 mt-0.5">Customize ringtone melodies</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={customNotification}
                  onChange={() => setCustomNotification(!customNotification)}
                  className="sr-only peer"
                />
                <div className="w-10 h-6 bg-gray-300 dark:bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500" />
              </label>
            </div>

            {/* Media Visibility */}
            <div className="flex items-center justify-between py-3">
              <div>
                <h4 className="text-xs font-black">Media Visibility</h4>
                <p className="text-[10px] text-gray-400 mt-0.5">Save shared media photos to device storage</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={mediaVisibility}
                  onChange={() => setMediaVisibility(!mediaVisibility)}
                  className="sr-only peer"
                />
                <div className="w-10 h-6 bg-gray-300 dark:bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500" />
              </label>
            </div>

            {/* Disappearing Messages */}
            <button
              onClick={() => triggerToast("Disappearing messages configured to 24 hours")}
              className="w-full flex items-center justify-between py-3 text-left"
            >
              <div>
                <h4 className="text-xs font-black">Disappearing Messages</h4>
                <p className="text-[10px] text-gray-400 mt-0.5">Automatically clear messages after set period</p>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.6 rounded-full border uppercase ${
                isDarkMode ? "bg-white/5 border-white/10 text-white/60" : "bg-gray-100 border-gray-200 text-gray-600"
              }`}>
                Off
              </span>
            </button>
          </div>

          {/* Groups in Common */}
          <div className="px-4 pb-12 text-left">
            <h5 className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500 mb-3 px-1">
              Groups in Common
            </h5>
            <div className={`p-4 rounded-2xl border ${cardBg} divide-y divide-white/5 space-y-3`}>
              <div className="flex items-center gap-3 py-1">
                <div className="h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center text-xs font-black text-white">OW</div>
                <div>
                  <h4 className="text-xs font-black">Office Work</h4>
                  <p className="text-[9px] text-gray-400 mt-0.5">8 Mutual Members</p>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-3">
                <div className="h-8 w-8 bg-emerald-500 rounded-full flex items-center justify-center text-xs font-black text-white">FL</div>
                <div>
                  <h4 className="text-xs font-black">Family Love</h4>
                  <p className="text-[9px] text-gray-400 mt-0.5">24 Mutual Members</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* =========================================================================
         SCREEN 2: MEDIA LINKS & DOCUMENTS TABBED GALLERY
         ========================================================================= */}
      {activeProfileTab === "media_gallery" && (
        <div className={`flex-grow flex flex-col h-full overflow-hidden ${isDarkMode ? "bg-[#0F0F12]" : "bg-white"}`}>
          {/* Header */}
          <div className="h-14 px-4 flex items-center gap-2 border-b border-white/5 shrink-0">
            <button
              onClick={() => setActiveProfileTab("details")}
              className={`p-2 rounded-full ${isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"}`}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h3 className={`text-base font-black ${isDarkMode ? "text-white" : "text-gray-900"}`}>
              Media, Links & Docs
            </h3>
          </div>

          {/* Segmented sub-navigation tabs */}
          <div className="flex shrink-0 p-3 bg-transparent border-b border-white/5">
            <div className={`flex w-full p-1 rounded-xl border ${isDarkMode ? "bg-[#1E1E22] border-white/5" : "bg-gray-100 border-gray-250"}`}>
              {[
                { id: "media", label: "Media" },
                { id: "links", label: "Links" },
                { id: "docs", label: "Docs" }
              ].map((tab) => {
                const active = gallerySubTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setGallerySubTab(tab.id as any)}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                      active 
                        ? (isDarkMode ? "bg-white/5 text-white shadow-md" : "bg-white text-gray-950 shadow") 
                        : "text-gray-400 hover:text-gray-500"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sub-tab displays scrollable */}
          <div className="flex-1 overflow-y-auto p-4 scrollbar-none">
            
            {/* Display Media Gallery photo Grid */}
            {gallerySubTab === "media" && (
              <div className="grid grid-cols-3 gap-2.5">
                {SHARED_MEDIA_IMAGES.map((imgUrl, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="h-24 rounded-xl overflow-hidden cursor-pointer shadow-inner relative"
                    onClick={() => setZoomedImage(imgUrl)}
                  >
                    <img src={imgUrl} className="h-full w-full object-cover" alt="" />
                  </motion.div>
                ))}
              </div>
            )}

            {/* Display Documents lists */}
            {gallerySubTab === "docs" && (
              <div className="space-y-3.5 text-left">
                {SHARED_DOCUMENTS.map((doc, idx) => (
                  <button
                    key={idx}
                    onClick={() => triggerToast(`Downloading ${doc.name}...`)}
                    className={`w-full p-3.5 rounded-xl border flex items-center justify-between gap-4 cursor-pointer transition-all ${
                      isDarkMode ? "bg-white/2 border-white/5 hover:bg-white/5" : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 bg-orange-500/15 text-orange-500 rounded-lg flex items-center justify-center shrink-0">
                        <File className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h4 className={`text-xs font-black truncate max-w-[160px] ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                          {doc.name}
                        </h4>
                        <p className="text-[10px] text-gray-400 mt-1 font-semibold">
                          {doc.size} • {doc.date}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />
                  </button>
                ))}
              </div>
            )}

            {/* Display Links list */}
            {gallerySubTab === "links" && (
              <div className="space-y-3.5 text-left">
                {SHARED_LINKS.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`block p-4 rounded-xl border transition-all ${
                      isDarkMode ? "bg-white/2 border-white/5 hover:bg-white/5" : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <LinkIcon className="h-4 w-4 text-blue-500 shrink-0" />
                      <h4 className="text-xs font-black text-blue-500 truncate">{link.title}</h4>
                    </div>
                    <p className={`text-[10px] truncate mt-1.5 font-mono ${isDarkMode ? "text-white/45" : "text-gray-500"}`}>
                      {link.url}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-2.5 font-semibold leading-relaxed">
                      {link.desc}
                    </p>
                  </a>
                ))}
              </div>
            )}

          </div>
        </div>
      )}

      {/* =========================================================================
         SCREEN 3: FULL SCREEN LIGHTBOX MODAL FOR ZOOMING PHOTO MEDIA
         ========================================================================= */}
      <AnimatePresence>
        {zoomedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/95 z-50 flex flex-col justify-between p-4"
          >
            {/* Top Row Toolbar */}
            <div className="flex items-center justify-between pt-4 shrink-0">
              <span className="text-xs font-bold text-white/80">Shared Photo Attachment</span>
              <button
                onClick={() => setZoomedImage(null)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Image display center */}
            <div className="my-auto max-h-[75%] max-w-full flex items-center justify-center p-2">
              <motion.img 
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                src={zoomedImage} 
                className="rounded-2xl max-h-full max-w-full object-contain shadow-[0_0_40px_rgba(255,255,255,0.15)]" 
                alt="" 
              />
            </div>

            {/* Actions bottom */}
            <div className="pb-6 text-center shrink-0">
              <button
                onClick={() => triggerToast("Photo successfully saved to gallery")}
                className="px-6 py-3 bg-white/10 hover:bg-white/15 text-xs font-black rounded-full border border-white/15"
              >
                Save to device storage
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
