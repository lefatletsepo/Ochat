import React, { useState, useRef, useEffect } from "react";
import { 
  ArrowLeft, 
  Phone, 
  Video, 
  MoreVertical, 
  Send, 
  Smile, 
  Plus, 
  Mic, 
  Paperclip, 
  File, 
  Image as ImageIcon, 
  Music, 
  MapPin, 
  User, 
  Check, 
  ChevronRight, 
  X, 
  Camera, 
  PhoneOff, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Clock, 
  Heart, 
  Play, 
  Pause,
  Maximize2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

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
  isActive?: boolean;
}

interface ChatViewsProps {
  isDarkMode: boolean;
  accentColor: string;
  contacts: Contact[];
  activeContactId: string | null;
  onBackToHome: () => void;
  messages: Message[];
  onSendMessage: (text: string, options?: Partial<Message>) => void;
  triggerToast: (msg: string) => void;
  currentView: string; // "select_contact" | "chat" | "audio_call" | "video_call"
  setCurrentView: (view: string) => void;
  onViewContactProfile: (contactId: string) => void;
  audioCallState: { active: boolean; duration: string; callType: "audio" | "video" };
  setAudioCallState: (state: any) => void;
}

// Pre-seeded cute chat emojis
const SIMULATED_EMOJIS = ["❤️", "😍", "😂", "👍", "🔥", "🙌", "😊", "✨", "🎉", "💩", "😎", "🥺", "👀", "🥳", "🤔", "💡"];

export default function ChatViews({
  isDarkMode,
  accentColor,
  contacts,
  activeContactId,
  onBackToHome,
  messages,
  onSendMessage,
  triggerToast,
  currentView,
  setCurrentView,
  onViewContactProfile,
  audioCallState,
  setAudioCallState
}: ChatViewsProps) {

  const activeContact = contacts.find(c => c.id === activeContactId) || contacts[0];
  const [selectSearch, setSelectSearch] = useState("");
  const [inputText, setInputText] = useState("");
  
  // Custom interactive drawers
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showEmojiKeyboard, setShowEmojiKeyboard] = useState(false);
  const [showChatOptionsMenu, setShowChatOptionsMenu] = useState(false);

  // Voice recording real and simulation states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const recordingTimerRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef<number>(0);

  // Audio player states for speech notes
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [audioPlaybackProgress, setAudioPlaybackProgress] = useState<{ [id: string]: number }>({});
  const audioIntervalRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Camera permissions and Web camera streams for the Video call
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pipVideoRef = useRef<HTMLVideoElement | null>(null);
  const [webcamActive, setWebcamActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);

  // Chat scroll container bottom reference
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (currentView === "chat" && chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, currentView]);

  // Handle Voice Recording timer simulation
  useEffect(() => {
    if (isRecording) {
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    }
    return () => clearInterval(recordingTimerRef.current);
  }, [isRecording]);

  // Handle audio message playback (real base64 playing + simulated fallback)
  const toggleVoiceNotePlay = (msgId: string, audioUrl?: string) => {
    if (playingAudioId === msgId) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setPlayingAudioId(null);
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
    } else {
      // Stop current playing audio if any
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
      
      setPlayingAudioId(msgId);
      
      if (audioUrl) {
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        audio.play().catch(err => {
          console.error("Audio playback failed", err);
          triggerToast("Failed to play voice note.");
          setPlayingAudioId(null);
        });
        
        audio.ontimeupdate = () => {
          const progress = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
          setAudioPlaybackProgress(prev => ({ ...prev, [msgId]: progress }));
        };
        
        audio.onended = () => {
          setPlayingAudioId(null);
          setAudioPlaybackProgress(prev => ({ ...prev, [msgId]: 100 }));
        };
      } else {
        // Fallback progress for old/mock voice notes
        const currentProg = audioPlaybackProgress[msgId] || 0;
        if (currentProg >= 100) {
          setAudioPlaybackProgress(prev => ({ ...prev, [msgId]: 0 }));
        }
        
        audioIntervalRef.current = setInterval(() => {
          setAudioPlaybackProgress(prev => {
            const nextVal = (prev[msgId] || 0) + 12.5;
            if (nextVal >= 100) {
              setPlayingAudioId(null);
              clearInterval(audioIntervalRef.current);
              return { ...prev, [msgId]: 100 };
            }
            return { ...prev, [msgId]: nextVal };
          });
        }, 500);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // Web camera activation for full-screen Video Call
  useEffect(() => {
    if (currentView === "video_call") {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then((stream) => {
          setWebcamActive(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          if (pipVideoRef.current) {
            pipVideoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.warn("Webcam blocked or restricted in frame:", err);
          setWebcamActive(false);
        });
    } else {
      setWebcamActive(false);
    }
    return () => {
      // Turn off webcam tracks
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [currentView]);

  // Format recording timer seconds to MM:SS
  const formatTimeSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // Sent text message click handler
  const handleSendText = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText("");
    setShowEmojiKeyboard(false);
  };

  // Emoji tap insert handler
  const handleEmojiClick = (emoji: string) => {
    setInputText(prev => prev + emoji);
  };

  // Record mic click handler with MediaRecorder API
  const startRecordingVoice = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      
      let mimeType = "audio/webm";
      if (!MediaRecorder.isTypeSupported("audio/webm")) {
        if (MediaRecorder.isTypeSupported("audio/mp4")) {
          mimeType = "audio/mp4";
        } else {
          mimeType = "";
        }
      }
      
      const mediaRecorder = mimeType 
        ? new MediaRecorder(stream, { mimeType }) 
        : new MediaRecorder(stream);
        
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType || "audio/ogg" });
        stream.getTracks().forEach(track => track.stop());
        
        const elapsedSecs = Math.round((Date.now() - startTimeRef.current) / 1000);
        
        if (elapsedSecs >= 1) {
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = () => {
            const base64data = reader.result as string;
            onSendMessage("", {
              isVoiceNote: true,
              duration: formatTimeSeconds(elapsedSecs),
              durationSeconds: elapsedSecs,
              audioUrl: base64data
            });
            triggerToast("Voice note sent!");
          };
        } else {
          triggerToast("Hold longer to record voice note");
        }
      };

      startTimeRef.current = Date.now();
      setIsRecording(true);
      setRecordingSeconds(0);
      mediaRecorder.start();
      triggerToast("🎙️ Recording... Speak now!");
    } catch (err) {
      console.error("Mic access error:", err);
      triggerToast("⚠️ Mic access denied. Enable mic in settings.");
    }
  };

  const finishRecordingVoice = () => {
    if (!isRecording) return;
    setIsRecording(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  };

  // Mock attachments upload action
  const handleAttachItem = (type: string) => {
    setShowAttachMenu(false);
    if (type === "Gallery") {
      // Simulate attaching the restaurant picture from UI kit!
      onSendMessage("", {
        imageUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop&q=80",
        text: "Sharing our amazing memories at Havana Restaurant!"
      });
      triggerToast("Gallery restaurant image attached");
    } else if (type === "Document") {
      onSendMessage("📁 Hichat_App_Blueprint_Design_v2.pdf", {});
      triggerToast("Document attachment simulated");
    } else if (type === "Location") {
      onSendMessage("📍 Shared Location: Havana Cafe, NYC", {});
      triggerToast("Location pin attached");
    } else {
      triggerToast(`${type} simulated successfully`);
    }
  };

  // Filter contacts on "Select Contact" list
  const filteredSelectContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(selectSearch.toLowerCase()) ||
    c.handle.toLowerCase().includes(selectSearch.toLowerCase())
  );

  const textBg = isDarkMode ? "bg-[#1E1E22] border-white/5 text-white" : "bg-gray-100 border-gray-200 text-gray-900";
  const labelColor = isDarkMode ? "text-white/40" : "text-gray-500";

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden select-none relative">
      
      {/* =========================================================================
         SUBVIEW 1: SELECT CONTACT GRID (Search contacts before chatting)
         ========================================================================= */}
      {currentView === "select_contact" && (
        <div className={`flex-1 flex flex-col h-full ${isDarkMode ? "bg-[#0F0F12]" : "bg-white"}`}>
          {/* Top Bar with back */}
          <div className="h-14 px-4 flex items-center gap-2 border-b border-white/5 shrink-0">
            <button
              onClick={onBackToHome}
              className={`p-2 rounded-full ${isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"}`}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h3 className={`text-base font-black ${isDarkMode ? "text-white" : "text-gray-900"}`}>
              Select Contact
            </h3>
          </div>

          {/* Search bar */}
          <div className="px-4 py-3 border-b border-white/5 shrink-0">
            <div className={`flex items-center gap-2 h-10 px-3 rounded-xl border ${textBg}`}>
              <Smile className="h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={selectSearch}
                onChange={(e) => setSelectSearch(e.target.value)}
                placeholder="Search contact or enter username..."
                className="bg-transparent w-full outline-none border-none text-xs"
              />
              {selectSearch && <button onClick={() => setSelectSearch("")} className="text-gray-400"><X className="h-4 w-4" /></button>}
            </div>
          </div>

          {/* New Actions */}
          <div className="px-4 py-2 space-y-2 border-b border-white/5 shrink-0 text-left">
            <button 
              onClick={() => triggerToast("New Group creation simulated")}
              className={`w-full h-11 px-3 flex items-center gap-3 rounded-xl ${isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"}`}
            >
              <div className="h-8 w-8 bg-blue-500/10 text-blue-500 rounded-full flex items-center justify-center">
                <Plus className="h-4.5 w-4.5" />
              </div>
              <span className="text-xs font-bold">New Group</span>
            </button>

            <button 
              onClick={() => triggerToast("Add New Contact wizard...")}
              className={`w-full h-11 px-3 flex items-center gap-3 rounded-xl ${isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"}`}
            >
              <div className="h-8 w-8 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center">
                <User className="h-4.5 w-4.5" />
              </div>
              <span className="text-xs font-bold">New Contact</span>
            </button>
          </div>

          {/* List Scroll */}
          <div className="flex-1 overflow-y-auto divide-y divide-white/2 p-2 text-left">
            {filteredSelectContacts.map((contact) => (
              <button
                key={contact.id}
                onClick={() => {
                  onSendMessage("", { isSent: true }); // trigger initial selection
                  setCurrentView("chat");
                  onBackToHome(); // this closes parent tabs or re-routes to single chat
                  triggerToast(`Starting chat with ${contact.name}`);
                }}
                className={`w-full py-3 px-3 flex items-center gap-3.5 rounded-xl transition-all ${
                  isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-50 text-gray-800"
                }`}
              >
                <div 
                  className="h-9 w-9 rounded-full flex items-center justify-center text-xs font-black text-white shadow"
                  style={{ backgroundColor: contact.color }}
                >
                  {contact.initials}
                </div>
                <div>
                  <h4 className="text-xs font-black">{contact.name}</h4>
                  <p className="text-[10px] text-gray-400 mt-0.5">{contact.handle}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
         SUBVIEW 2: CHAT DETAIL VIEW (Conversations bubbles, keyboard)
         ========================================================================= */}
      {currentView === "chat" && activeContact && (
        <div className={`flex-grow flex flex-col h-full relative overflow-hidden ${
          isDarkMode ? "bg-[#09090B]" : "bg-[#F3F4F6]"
        }`}>
          
          {/* Header toolbar */}
          <div className={`h-16 px-4 flex items-center justify-between border-b shrink-0 z-20 shadow-md ${
            isDarkMode ? "bg-[#141417]/95 border-white/5 text-white" : "bg-white/95 border-gray-150 text-gray-900"
          }`}>
            <div className="flex items-center gap-2">
              <button
                onClick={onBackToHome}
                className={`p-2 rounded-full ${isDarkMode ? "hover:bg-white/5" : "hover:bg-gray-100"}`}
              >
                <ArrowLeft className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => onViewContactProfile(activeContact.id)}>
                <div 
                  className="h-10 w-10 rounded-full flex items-center justify-center text-xs font-black text-white shadow-sm"
                  style={{ backgroundColor: activeContact.color }}
                >
                  {activeContact.initials}
                </div>

                <div className="text-left">
                  <h4 className="text-xs font-black truncate max-w-[100px] sm:max-w-xs">{activeContact.name}</h4>
                  <p className="text-[9px] text-emerald-400 font-semibold tracking-wide flex items-center gap-1 mt-0.5">
                    <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full inline-block animate-pulse" />
                    <span>Active Now</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button 
                onClick={() => {
                  setAudioCallState({ active: true, duration: "00:00", callType: "audio" });
                  setCurrentView("audio_call");
                }}
                className={`h-9 w-9 rounded-full flex items-center justify-center transition-all ${isDarkMode ? "hover:bg-white/5 text-blue-400" : "hover:bg-gray-100 text-blue-600"}`}
                title="Voice Call"
              >
                <Phone className="h-4.5 w-4.5" />
              </button>

              <button 
                onClick={() => {
                  setAudioCallState({ active: true, duration: "00:00", callType: "video" });
                  setCurrentView("video_call");
                }}
                className={`h-9 w-9 rounded-full flex items-center justify-center transition-all ${isDarkMode ? "hover:bg-white/5 text-emerald-400" : "hover:bg-gray-100 text-emerald-600"}`}
                title="Video Call"
              >
                <Video className="h-4.5 w-4.5" />
              </button>

              <button 
                onClick={() => setShowChatOptionsMenu(!showChatOptionsMenu)}
                className={`h-9 w-9 rounded-full flex items-center justify-center transition-all ${isDarkMode ? "hover:bg-white/5" : "hover:bg-gray-100"}`}
              >
                <MoreVertical className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          {/* Option Menu Toggle drawer */}
          <AnimatePresence>
            {showChatOptionsMenu && (
              <>
                <div className="absolute inset-0 z-30" onClick={() => setShowChatOptionsMenu(false)} />
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`absolute right-4 top-14 w-48 rounded-xl border p-2 shadow-2xl z-40 text-left ${
                    isDarkMode ? "bg-[#141417] border-white/10 text-white" : "bg-white border-gray-200 text-gray-800"
                  }`}
                >
                  {["Mute Notifications", "Disappearing Messages", "Clear Chat History", "Block User"].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        setShowChatOptionsMenu(false);
                        triggerToast(`${opt} executed for ${activeContact.name}`);
                      }}
                      className={`w-full py-2.5 px-3 rounded-lg text-[11px] font-bold transition-all text-left ${
                        opt === "Block User" ? "text-red-500 hover:bg-red-500/10" : (isDarkMode ? "hover:bg-white/5 text-white/95" : "hover:bg-gray-50 text-gray-800")
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Bubble timeline area */}
          <div 
            className="flex-1 overflow-y-auto px-4 py-4 space-y-4 relative scrollbar-none"
            style={{
              backgroundImage: isDarkMode 
                ? "radial-gradient(circle, rgba(255,255,255,0.01) 1px, transparent 1px)" 
                : "radial-gradient(circle, rgba(0,0,0,0.03) 1px, transparent 1px)",
              backgroundSize: "20px 20px"
            }}
          >
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-10">
                <Clock className="h-8 w-8 text-gray-500 mb-2 animate-bounce" />
                <p className="text-xs text-gray-400 font-bold">No messages yet. Send a friendly hello! 👋</p>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isSent = msg.isSent;
                return (
                  <motion.div
                    key={msg.id || index}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${isSent ? "justify-end" : "justify-start"} items-end gap-1`}
                  >
                    {/* Speech bubble frame */}
                    <div className={`max-w-[80%] rounded-2xl p-3 shadow-sm ${
                      isSent 
                        ? "bg-blue-600 text-white rounded-br-none" 
                        : (isDarkMode ? "bg-[#1E1E22] text-white rounded-bl-none border border-white/5" : "bg-white text-gray-800 rounded-bl-none border border-gray-150")
                    }`}>
                      
                      {/* Attached media Image inside bubble */}
                      {msg.imageUrl && (
                        <div className="mb-2 rounded-xl overflow-hidden max-w-full">
                          <img src={msg.imageUrl} className="h-40 w-full object-cover" alt="Attached" />
                        </div>
                      )}

                      {/* VOICE NOTE WAVEFORM SIMULATOR */}
                      {msg.isVoiceNote ? (
                        <div className="flex items-center gap-3.5 min-w-[180px] py-1 select-none">
                          <button
                            onClick={() => toggleVoiceNotePlay(msg.id, msg.audioUrl)}
                            className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 transition-all active:scale-90 ${
                              isSent ? "bg-white text-blue-600 shadow" : "bg-blue-500 text-white"
                            }`}
                          >
                            {playingAudioId === msg.id ? <Pause className="h-4.5 w-4.5 fill-current" /> : <Play className="h-4.5 w-4.5 fill-current ml-0.5" />}
                          </button>

                          {/* Sound wave graphics bar */}
                          <div className="flex-1 space-y-1">
                            <div className="flex gap-0.6 items-center h-6 overflow-hidden">
                              {[1, 2, 3, 4, 3, 2, 3, 4, 5, 4, 3, 4, 5, 6, 5, 4, 3, 2, 3, 4, 5, 4, 3, 2].map((h, i) => {
                                const fillPercentage = audioPlaybackProgress[msg.id] || 0;
                                const barPosPercentage = (i / 24) * 100;
                                const isActive = fillPercentage > barPosPercentage;
                                return (
                                  <div
                                    key={i}
                                    className={`w-0.8 rounded-full transition-all duration-300 ${
                                      isActive 
                                        ? (isSent ? "bg-white h-[85%]" : "bg-blue-500 h-[85%]") 
                                        : (isSent ? "bg-white/30 h-[45%]" : "bg-gray-400 h-[45%]")
                                    }`}
                                    style={{ height: `${h * 15}%` }}
                                  />
                                );
                              })}
                            </div>
                            <div className="flex justify-between items-center text-[8px] opacity-75 font-semibold">
                              <span>Voice Note</span>
                              <span>{msg.duration}</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* Text message content */
                        <p className="text-xs font-semibold leading-relaxed break-words whitespace-pre-wrap text-left">
                          {msg.text}
                        </p>
                      )}

                      {/* Message bottom indicators */}
                      <div className="flex items-center justify-end gap-1 mt-1 opacity-60">
                        <span className="text-[8px] font-bold font-mono">
                          {msg.time}
                        </span>
                        {isSent && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* INPUT BAR AT BOTTOM (Simulated keyboard triggers) */}
          <div className={`p-3 border-t shrink-0 select-none z-20 ${
            isDarkMode ? "bg-[#141417]/95 border-white/5" : "bg-white/95 border-gray-150"
          }`}>
            <div className="flex items-center gap-2">
              
              {/* Attachment Paperclip button */}
              <button
                onMouseDown={() => setShowAttachMenu(!showAttachMenu)}
                className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 transition-all active:scale-95 cursor-pointer ${
                  isDarkMode ? "bg-white/5 text-gray-300 hover:bg-white/10" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
                title="Attach"
              >
                <Paperclip className="h-4.5 w-4.5" />
              </button>

              {/* Text input area */}
              <div className={`flex-grow h-10 px-3.5 rounded-full flex items-center border outline-none gap-2 relative transition-all ${textBg}`}>
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendText()}
                  placeholder={isRecording ? "Voice recording active..." : "Type message..."}
                  className="bg-transparent flex-grow text-xs outline-none border-none py-1.5"
                  disabled={isRecording}
                />
                
                {/* Smiley emoji key */}
                <button 
                  onClick={() => setShowEmojiKeyboard(!showEmojiKeyboard)}
                  className="text-gray-400 hover:text-gray-200 cursor-pointer active:scale-90"
                >
                  <Smile className="h-5 w-5" />
                </button>
              </div>

              {/* Mic / Send CTA Button */}
              {inputText.trim() ? (
                /* Send Text Button */
                <button
                  onClick={handleSendText}
                  className="h-10 w-10 rounded-full text-white flex items-center justify-center transition-all cursor-pointer active:scale-90 shrink-0"
                  style={{ backgroundColor: accentColor }}
                >
                  <Send className="h-4 w-4 ml-0.5" />
                </button>
              ) : (
                /* Interactive Voice mic recording button */
                <button
                  onMouseDown={startRecordingVoice}
                  onMouseUp={finishRecordingVoice}
                  onMouseLeave={finishRecordingVoice}
                  onTouchStart={startRecordingVoice}
                  onTouchEnd={finishRecordingVoice}
                  className={`h-10 w-10 rounded-full flex items-center justify-center transition-all duration-300 shrink-0 cursor-pointer ${
                    isRecording 
                      ? "bg-red-500 text-white animate-ping scale-95" 
                      : "bg-blue-500 hover:bg-blue-600 text-white active:scale-90"
                  }`}
                  title="HOLD TO RECORD VOICE NOTE"
                >
                  <Mic className="h-4.5 w-4.5" />
                </button>
              )}
            </div>

            {/* Hold countdown visual */}
            {isRecording && (
              <div className="text-center py-1 mt-1 bg-red-500/10 text-red-500 border border-red-500/15 rounded-full text-[10px] font-black animate-pulse">
                🎙️ RECORDING VOICE: {formatTimeSeconds(recordingSeconds)} • RELEASE TO SEND
              </div>
            )}
          </div>

          {/* COLLAPSIBLE ATTACHMENT MENU DRAWER */}
          <AnimatePresence>
            {showAttachMenu && (
              <>
                <div className="absolute inset-0 z-10" onClick={() => setShowAttachMenu(false)} />
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  className={`absolute bottom-16 left-0 right-0 p-5 rounded-t-[24px] border-t z-20 transition-all ${
                    isDarkMode ? "bg-[#141417] border-white/10" : "bg-white border-gray-200 shadow-2xl"
                  }`}
                >
                  <div className="grid grid-cols-3 gap-y-4 gap-x-2 text-center select-none pt-2">
                    {[
                      { type: "Document", color: "bg-orange-500", icon: File },
                      { type: "Camera", color: "bg-pink-500", icon: Camera },
                      { type: "Gallery", color: "bg-purple-500", icon: ImageIcon },
                      { type: "Audio", color: "bg-emerald-500", icon: Music },
                      { type: "Location", color: "bg-teal-500", icon: MapPin },
                      { type: "Contact", color: "bg-blue-500", icon: User }
                    ].map((item) => (
                      <button
                        key={item.type}
                        onClick={() => handleAttachItem(item.type)}
                        className="flex flex-col items-center gap-1.5 cursor-pointer hover:scale-105 active:scale-95 transition-all"
                      >
                        <div className={`h-11 w-11 ${item.color} text-white rounded-full flex items-center justify-center shadow-lg`}>
                          <item.icon className="h-5 w-5" />
                        </div>
                        <span className={`text-[10px] font-bold ${isDarkMode ? "text-white/60" : "text-gray-600"}`}>
                          {item.type}
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* MOCK EMOJI KEYBOARD DRAWER */}
          <AnimatePresence>
            {showEmojiKeyboard && (
              <>
                <div className="absolute inset-0 z-10" onClick={() => setShowEmojiKeyboard(false)} />
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  className={`absolute bottom-16 left-0 right-0 p-4 rounded-t-[20px] border-t z-20 text-left transition-all ${
                    isDarkMode ? "bg-[#1C1C1E] border-white/10" : "bg-gray-100 border-gray-200 shadow-2xl"
                  }`}
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">Select Emoji</span>
                    <button onClick={() => setShowEmojiKeyboard(false)} className="text-gray-400"><X className="h-4 w-4" /></button>
                  </div>
                  <div className="grid grid-cols-8 gap-3 py-2 justify-items-center">
                    {SIMULATED_EMOJIS.map((em) => (
                      <button
                        key={em}
                        onClick={() => handleEmojiClick(em)}
                        className="text-2xl hover:scale-125 transition-all cursor-pointer active:scale-90"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

        </div>
      )}

      {/* =========================================================================
         SUBVIEW 3: AUDIO CALL VIEW (Pulsing card screen)
         ========================================================================= */}
      {currentView === "audio_call" && activeContact && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-gradient-to-b from-[#141417] to-[#09090B] z-50 flex flex-col justify-between p-6 text-white"
        >
          {/* Header */}
          <div className="text-center pt-8 shrink-0 space-y-1">
            <h3 className="text-xl font-black">{activeContact.name}</h3>
            <p className="text-xs text-blue-400 font-bold tracking-widest animate-pulse uppercase">Hichat Call ringing...</p>
          </div>

          {/* Calling Body - Pulsing Avatar */}
          <div className="my-auto flex flex-col items-center justify-center relative">
            <div className="relative">
              {/* Pulsing circles */}
              <div className="absolute inset-0 bg-blue-500/20 rounded-full animate-ping scale-150" />
              <div className="absolute inset-0 bg-blue-500/10 rounded-full animate-pulse scale-125" />
              
              <div 
                className="h-32 w-32 rounded-full overflow-hidden border-[4px] border-blue-500 shadow-2xl relative"
                style={{ backgroundColor: activeContact.color }}
              >
                {activeContact.avatarUrl ? (
                  <img src={activeContact.avatarUrl} className="h-full w-full object-cover" alt="" />
                ) : (
                  <span className="text-4xl font-black text-white h-full w-full flex items-center justify-center">{activeContact.initials}</span>
                )}
              </div>
            </div>
            
            <span className="text-xs text-gray-400 font-semibold mt-10">05:46 minutes</span>
          </div>

          {/* Bottom control buttons */}
          <div className="pb-10 shrink-0 space-y-6">
            <div className="flex items-center justify-center gap-6">
              
              {/* Speaker key */}
              <button
                onClick={() => {
                  setIsSpeakerOn(!isSpeakerOn);
                  triggerToast(isSpeakerOn ? "Speaker Off" : "Speaker On");
                }}
                className={`h-12 w-12 rounded-full border border-white/10 flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
                  isSpeakerOn ? "bg-white/15 text-white" : "bg-transparent text-white/50"
                }`}
              >
                {isSpeakerOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              </button>

              {/* End Call CTA */}
              <button
                onClick={() => {
                  setCurrentView("chat");
                  triggerToast("Call ended");
                }}
                className="h-14 w-14 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg hover:bg-red-600 transition-all cursor-pointer active:scale-90"
              >
                <PhoneOff className="h-6 w-6 stroke-[2]" />
              </button>

              {/* Mute key */}
              <button
                onClick={() => {
                  setIsMuted(!isMuted);
                  triggerToast(isMuted ? "Microphone active" : "Microphone muted");
                }}
                className={`h-12 w-12 rounded-full border border-white/10 flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
                  isMuted ? "bg-white/15 text-white" : "bg-transparent text-white/50"
                }`}
              >
                <MicOff className="h-5 w-5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* =========================================================================
         SUBVIEW 4: VIDEO CALL VIEW (Uses user webcam or mock feed)
         ========================================================================= */}
      {currentView === "video_call" && activeContact && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black z-50 flex flex-col justify-between text-white overflow-hidden"
        >
          {/* Main stream view background (Simulates active calling background) */}
          <div className="absolute inset-0 z-0 bg-gray-900">
            {webcamActive ? (
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            ) : (
              /* Fallback illustration face of active contact */
              <div className="h-full w-full relative flex flex-col items-center justify-center">
                <img 
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&auto=format&fit=crop&q=80" 
                  className="w-full h-full object-cover opacity-60" 
                  alt="" 
                />
                <div className="absolute inset-0 bg-black/40 backdrop-blur-md" />
                <div className="absolute flex flex-col items-center gap-3">
                  <div className="h-24 w-24 rounded-full border-4 border-blue-500 overflow-hidden shadow-2xl">
                    <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80" className="h-full w-full object-cover" alt="" />
                  </div>
                  <h3 className="text-lg font-black">{activeContact.name}</h3>
                  <span className="text-xs text-emerald-400 font-bold animate-pulse">Connected on high quality</span>
                </div>
              </div>
            )}
          </div>

          {/* Floating PIP box (Self selfie camera view in corner) */}
          <div className="absolute top-6 right-6 h-36 w-24 rounded-xl overflow-hidden border-2 border-white/20 shadow-2xl z-10 bg-black/80">
            {webcamActive ? (
              <video ref={pipVideoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center bg-gray-800 text-gray-500 p-1 text-center">
                <User className="h-8 w-8 animate-pulse text-gray-400" />
                <span className="text-[8px] mt-1">Camera PIP</span>
              </div>
            )}
          </div>

          {/* Top layout detailing name */}
          <div className="p-4 bg-gradient-to-b from-black/80 to-transparent shrink-0 z-10 flex items-center justify-between">
            <div className="text-left">
              <h3 className="text-sm font-black">{activeContact.name}</h3>
              <p className="text-[10px] text-gray-300">03:45 minutes</p>
            </div>
            
            <button 
              onClick={() => triggerToast("Maximizing stream controls...")}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20"
            >
              <Maximize2 className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Bottom call actions overlay */}
          <div className="p-6 bg-gradient-to-t from-black/80 to-transparent shrink-0 z-10 flex items-center justify-center gap-6">
            {/* Toggle Mic */}
            <button
              onClick={() => {
                setIsMuted(!isMuted);
                triggerToast(isMuted ? "Microphone active" : "Microphone muted");
              }}
              className={`h-11 w-11 rounded-full border border-white/10 flex items-center justify-center cursor-pointer active:scale-90 transition-all ${
                isMuted ? "bg-white/15 text-white" : "bg-transparent text-white/60"
              }`}
            >
              <MicOff className="h-4.5 w-4.5" />
            </button>

            {/* End Call red button */}
            <button
              onClick={() => {
                setCurrentView("chat");
                triggerToast("Call ended");
              }}
              className="h-14 w-14 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg hover:bg-red-600 transition-all cursor-pointer active:scale-90"
            >
              <PhoneOff className="h-5 w-5 stroke-[2]" />
            </button>

            {/* Swap video stream */}
            <button
              onClick={() => {
                setWebcamActive(!webcamActive);
                triggerToast(`Self camera stream ${!webcamActive ? "active" : "paused"}`);
              }}
              className="h-11 w-11 rounded-full border border-white/10 bg-transparent text-white/60 flex items-center justify-center cursor-pointer active:scale-90"
            >
              <Camera className="h-4.5 w-4.5" />
            </button>
          </div>
        </motion.div>
      )}

    </div>
  );
}
