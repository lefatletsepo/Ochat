import React, { useState, useRef, useEffect } from "react";
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  Music, 
  Volume2, 
  VolumeX, 
  Plus, 
  Play, 
  Pause, 
  Camera, 
  X, 
  Send, 
  ChevronDown, 
  ChevronUp,
  Sparkles,
  Trash2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { db, auth } from "../lib/firebase";
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  query, 
  orderBy, 
  deleteDoc
} from "firebase/firestore";

export interface Reel {
  id: string;
  username: string;
  avatarUrl: string;
  videoUrl: string;
  caption: string;
  musicName: string;
  likes: number;
  commentsCount: number;
  isLiked: boolean;
  comments: Array<{ username: string; text: string; time: string }>;
}

interface ReelsViewProps {
  isDarkMode: boolean;
  accentColor: string;
  triggerToast: (msg: string) => void;
}

const DEFAULT_REELS: Reel[] = [
  {
    id: "reel-1",
    username: "@cyber_dancer",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-dancing-in-front-of-a-neon-wall-41611-large.mp4",
    caption: "Feeling the retro cyberpunk vibes in the neon lights tonight! ⚡🕺 #cyberpunk #neon #retro #shorts",
    musicName: "Retro Synthwave - Lofi Beats (Original Audio)",
    likes: 1240,
    commentsCount: 3,
    isLiked: false,
    comments: [
      { username: "@jenny_w", text: "Oh my gosh, you are amazing at dancing! 🔥", time: "2m ago" },
      { username: "@neo_mats", text: "The lighting is so unreal. Love it!", time: "1h ago" },
      { username: "@fredo_v", text: "Drop the track name please!", time: "4h ago" }
    ]
  },
  {
    id: "reel-2",
    username: "@tokyo_drift",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-sign-city-40003-large.mp4",
    caption: "Late night walks around Tokyo is just therapeutic. Who wants to join? 🌆🎌 #tokyo #citylights #cyberpunk #neon",
    musicName: "Tokyo Drift Lo-Fi - Chill Beats",
    likes: 980,
    commentsCount: 2,
    isLiked: false,
    comments: [
      { username: "@aileen_f", text: "Take me with you next time! 🥺", time: "10m ago" },
      { username: "@annabel_r", text: "This looks absolutely breathtaking.", time: "2h ago" }
    ]
  },
  {
    id: "reel-3",
    username: "@skater_sunset",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-skater-doing-tricks-at-sunset-32128-large.mp4",
    caption: "Sunset session at Venice Beach! Skating is not just a sport, it's a lifestyle. 🛹🌅 #skate #sunset #beachvibes",
    musicName: "California Dreaming - Vintage Waves",
    likes: 1450,
    commentsCount: 1,
    isLiked: false,
    comments: [
      { username: "@alfonso_s", text: "What a sick kickflip! Keep it up!", time: "1d ago" }
    ]
  },
  {
    id: "reel-4",
    username: "@ocean_breeze",
    avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-waves-breaking-in-the-ocean-1527-large.mp4",
    caption: "Listen to the waves, let the ocean heal your soul. Happy Sunday everyone! 🌊🏖️ #ocean #peaceful #nature #chill",
    musicName: "Ambient Sea Breeze - Sleep Chill Ambient",
    likes: 830,
    commentsCount: 2,
    isLiked: false,
    comments: [
      { username: "@zama_k", text: "I can literally smell the ocean breeze from my screen!", time: "5h ago" },
      { username: "@lerato_d", text: "Stunning shot. Peace is indeed therapeutic.", time: "12h ago" }
    ]
  }
];

export default function ReelsView({
  isDarkMode,
  accentColor,
  triggerToast
}: ReelsViewProps) {
  const [reels, setReels] = useState<Reel[]>(() => {
    const saved = localStorage.getItem("hichat_reels");
    if (saved) return JSON.parse(saved);
    return DEFAULT_REELS;
  });

  const [currentReelIndex, setCurrentReelIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [showRecordingModal, setShowRecordingModal] = useState(false);
  const [showHeartOverlay, setShowHeartOverlay] = useState(false);
  const [heartPos, setHeartPos] = useState({ x: 0, y: 0 });

  // Recording variables
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [newReelCaption, setNewReelCaption] = useState("");
  
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const videoChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<any>(null);

  const activeReel = reels[currentReelIndex] || reels[0];

  // Seeder for default reels in Firestore
  const seedDefaultReels = async () => {
    if (!auth.currentUser) {
      console.log("Unauthenticated guest: skipping reels Firestore seeding.");
      return;
    }
    try {
      for (const reel of DEFAULT_REELS) {
        const { comments, ...reelData } = reel;
        await setDoc(doc(db, "reels", reel.id), {
          ...reelData,
          createdAt: new Date().toISOString()
        });
        
        // Seed sub-collection comments
        for (const [index, comment] of comments.entries()) {
          const commentId = `comment-${index}-${Date.now()}`;
          await setDoc(doc(db, "reels", reel.id, "comments", commentId), {
            id: commentId,
            username: comment.username,
            text: comment.text,
            time: comment.time,
            createdAt: new Date().toISOString()
          });
        }
      }
    } catch (err) {
      console.error("Failed to seed default reels:", err);
    }
  };

  // Real-Time Reels Synchronizer
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "reels"), async (snapshot) => {
      if (snapshot.empty) {
        await seedDefaultReels();
      } else {
        const list: Reel[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          list.push({
            id: docSnap.id,
            username: data.username || "",
            avatarUrl: data.avatarUrl || "",
            videoUrl: data.videoUrl || "",
            caption: data.caption || "",
            musicName: data.musicName || "",
            likes: data.likes || 0,
            commentsCount: data.commentsCount || 0,
            isLiked: false,
            comments: [] // Loaded in real-time under commentsList
          });
        });
        setReels(list);
      }
    });

    return () => unsubscribe();
  }, []);

  // Real-Time comments listener for active reel
  const [commentsList, setCommentsList] = useState<any[]>([]);

  useEffect(() => {
    if (!activeReel) return;
    const commentsQuery = query(
      collection(db, "reels", activeReel.id, "comments"),
      orderBy("createdAt", "asc")
    );
    const unsub = onSnapshot(commentsQuery, (snapshot) => {
      const list: any[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data());
      });
      setCommentsList(list);
    }, (err) => {
      console.error("Comments subscription failed:", err);
    });
    return () => unsub();
  }, [activeReel?.id]);

  // Auto save reels state to local storage fallback
  useEffect(() => {
    localStorage.setItem("hichat_reels", JSON.stringify(reels));
  }, [reels]);

  // Keep track of recording timer seconds
  useEffect(() => {
    if (isRecording) {
      setRecordingSeconds(0);
      recordTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => {
          if (prev >= 10) { // Limit to 10 seconds reel
            stopVideoRecording();
            return 10;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    }
    return () => clearInterval(recordTimerRef.current);
  }, [isRecording]);

  const handleNextReel = () => {
    if (currentReelIndex < reels.length - 1) {
      setCurrentReelIndex(prev => prev + 1);
    }
  };

  const handlePrevReel = () => {
    if (currentReelIndex > 0) {
      setCurrentReelIndex(prev => prev - 1);
    }
  };

  const handleLikeToggle = async () => {
    if (!activeReel) return;
    const isLikedNow = !activeReel.isLiked;
    
    setReels(prev => prev.map(r => {
      if (r.id === activeReel.id) {
        return {
          ...r,
          isLiked: isLikedNow,
          likes: isLikedNow ? r.likes + 1 : Math.max(0, r.likes - 1)
        };
      }
      return r;
    }));

    try {
      await setDoc(doc(db, "reels", activeReel.id), {
        likes: isLikedNow ? activeReel.likes + 1 : Math.max(0, activeReel.likes - 1)
      }, { merge: true });
    } catch (err) {
      console.error("Failed to update likes:", err);
    }
  };

  const handleDoubleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setHeartPos({ x, y });
    setShowHeartOverlay(true);
    
    // Check if not already liked, then like
    if (!activeReel.isLiked) {
      handleLikeToggle();
    }
    
    setTimeout(() => {
      setShowHeartOverlay(false);
    }, 800);
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !activeReel) return;
    
    const commentId = `comment-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const commentUser = auth.currentUser?.displayName 
      ? "@" + auth.currentUser.displayName.toLowerCase().replace(/\s+/g, "_") 
      : "@my_profile";

    const commentObj = {
      id: commentId,
      username: commentUser,
      text: newComment.trim(),
      time: "Just now",
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, "reels", activeReel.id, "comments", commentId), commentObj);
      
      await setDoc(doc(db, "reels", activeReel.id), {
        commentsCount: (activeReel.commentsCount || 0) + 1
      }, { merge: true });
      
      setNewComment("");
      triggerToast("Comment posted!");
    } catch (err) {
      console.error("Failed to post comment:", err);
      triggerToast("Failed to post comment.");
    }
  };

  const handleDeleteReel = async (reelId: string) => {
    try {
      await deleteDoc(doc(db, "reels", reelId));
      triggerToast("Deleted custom reel!");
      setCurrentReelIndex(0);
    } catch (err) {
      console.error("Failed to delete reel:", err);
      triggerToast("Failed to delete reel.");
    }
  };

  // Video recording methods
  const startVideoRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = stream;
        videoPreviewRef.current.play();
      }
      
      videoChunksRef.current = [];
      let mimeType = "video/webm";
      if (!MediaRecorder.isTypeSupported("video/webm")) {
        if (MediaRecorder.isTypeSupported("video/mp4")) {
          mimeType = "video/mp4";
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
          videoChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(videoChunksRef.current, { type: mimeType || "video/webm" });
        setRecordedBlob(blob);
        const objUrl = URL.createObjectURL(blob);
        setRecordedVideoUrl(objUrl);
        
        // Stop stream tracks to turn off camera indicator light
        stream.getTracks().forEach(track => track.stop());
      };

      setIsRecording(true);
      mediaRecorder.start();
      triggerToast("🎥 Recording started! Up to 10s...");
    } catch (err) {
      console.error("Camera error:", err);
      triggerToast("⚠️ Access denied. Enable camera & mic permissions.");
    }
  };

  const stopVideoRecording = () => {
    if (!isRecording) return;
    setIsRecording(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    triggerToast("🎥 Recording finished!");
  };

  const handlePublishReel = async () => {
    if (!recordedVideoUrl) return;

    const reelId = `custom-reel-${Date.now()}`;
    const publisherName = auth.currentUser?.displayName 
      ? "@" + auth.currentUser.displayName.toLowerCase().replace(/\s+/g, "_") 
      : "@my_profile";
    const publisherAvatar = auth.currentUser?.photoURL || "/src/assets/images/profile_avatar_1783800497504.jpg";

    const newReel = {
      id: reelId,
      username: publisherName,
      avatarUrl: publisherAvatar,
      videoUrl: recordedVideoUrl,
      caption: newReelCaption.trim() || "Look at my special reel! 🤣🎬 #myreels #special",
      musicName: `Original Audio - ${publisherName}`,
      likes: 1,
      commentsCount: 0,
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, "reels", reelId), newReel);
      
      const firstCommentId = `comment-init-${Date.now()}`;
      await setDoc(doc(db, "reels", reelId, "comments", firstCommentId), {
        id: firstCommentId,
        username: publisherName,
        text: "My very first short video! Do you like it? 💖",
        time: "Just now",
        createdAt: new Date().toISOString()
      });

      // Reset states
      setShowRecordingModal(false);
      setRecordedVideoUrl(null);
      setRecordedBlob(null);
      setNewReelCaption("");
      triggerToast("🎉 Your special reel is published!");
    } catch (err) {
      console.error("Failed to publish reel:", err);
      triggerToast("Failed to publish reel.");
    }
  };

  const closeRecordingModal = () => {
    setShowRecordingModal(false);
    if (isRecording) {
      stopVideoRecording();
    }
    // Clean up streams
    if (videoPreviewRef.current && videoPreviewRef.current.srcObject) {
      const stream = videoPreviewRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setRecordedVideoUrl(null);
    setRecordedBlob(null);
  };

  return (
    <div className="absolute inset-0 bg-black flex flex-col justify-between select-none overflow-hidden text-white z-10">
      
      {/* Reels Top HUD Bar */}
      <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent z-20 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-4.5 w-4.5 text-pink-500 animate-pulse" />
          <span className="text-sm font-black tracking-wide uppercase">Reels Feed</span>
        </div>
        
        <button
          onClick={() => setShowRecordingModal(true)}
          className="h-8 px-3 rounded-full bg-pink-500 hover:bg-pink-600 text-white text-[10px] font-black flex items-center gap-1 shadow-lg active:scale-95 transition-all"
        >
          <Camera className="h-3.5 w-3.5" />
          <span>Record Special Reel 🤣</span>
        </button>
      </div>

      {/* Reel Feed Scroller Container */}
      <div className="flex-1 w-full relative h-full flex items-center justify-center">
        
        {reels.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center p-8">
            <Sparkles className="h-10 w-10 text-gray-500 mb-2" />
            <p className="text-xs text-gray-400 font-bold">No Reels available. Be the first to publish!</p>
          </div>
        ) : (
          <div 
            className="relative w-full h-full bg-black overflow-hidden flex items-center justify-center"
            onDoubleClick={handleDoubleTap}
          >
            {/* Native Video Feed */}
            <video
              key={activeReel.id}
              src={activeReel.videoUrl}
              autoPlay
              loop
              playsInline
              muted={isMuted}
              className="w-full h-full object-cover select-none pointer-events-none"
            />

            {/* Click/Tap Overlay to Play/Pause & Mute */}
            <div 
              className="absolute inset-0 z-10 cursor-pointer flex items-center justify-center"
              onClick={() => setIsMuted(!isMuted)}
            >
              {isMuted && (
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="p-4 rounded-full bg-black/60 backdrop-blur-sm shadow-xl"
                >
                  <VolumeX className="h-8 w-8 text-white" />
                </motion.div>
              )}
            </div>

            {/* Double Tap Floating Pink Heart Overlay Animation */}
            <AnimatePresence>
              {showHeartOverlay && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [1, 1.3, 1], opacity: [1, 1, 0] }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="absolute pointer-events-none z-30"
                  style={{ top: heartPos.y - 40, left: heartPos.x - 40 }}
                >
                  <Heart className="h-20 w-20 text-pink-500 fill-current filter drop-shadow-lg" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* UP/DOWN NAVIGATION OVERLAYS */}
            <div className="absolute left-4 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-3">
              <button
                disabled={currentReelIndex === 0}
                onClick={handlePrevReel}
                className={`p-2.5 rounded-full bg-black/40 border border-white/10 text-white transition-all active:scale-95 ${
                  currentReelIndex === 0 ? "opacity-30 cursor-not-allowed" : "hover:bg-black/60"
                }`}
                title="Previous Reel"
              >
                <ChevronUp className="h-4.5 w-4.5" />
              </button>
              <button
                disabled={currentReelIndex === reels.length - 1}
                onClick={handleNextReel}
                className={`p-2.5 rounded-full bg-black/40 border border-white/10 text-white transition-all active:scale-95 ${
                  currentReelIndex === reels.length - 1 ? "opacity-30 cursor-not-allowed" : "hover:bg-black/60"
                }`}
                title="Next Reel"
              >
                <ChevronDown className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* RIGHT SIDEBAR INTERACTION BUTTONS */}
            <div className="absolute right-4 bottom-24 z-20 flex flex-col items-center gap-5">
              
              {/* Creator Profile Avatar */}
              <div className="relative">
                <div className="h-11 w-11 rounded-full border-2 border-pink-500 overflow-hidden shadow-xl">
                  <img src={activeReel.avatarUrl} className="h-full w-full object-cover" alt="" />
                </div>
                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 h-4 w-4 bg-pink-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold shadow">
                  <Plus className="h-3 w-3 stroke-[3]" />
                </div>
              </div>

              {/* Heart/Like Button */}
              <button 
                onClick={handleLikeToggle}
                className="flex flex-col items-center gap-1 active:scale-90 transition-all cursor-pointer"
              >
                <div className={`p-2.5 rounded-full bg-black/40 backdrop-blur-sm border border-white/5 shadow-md`}>
                  <Heart className={`h-5 w-5 ${activeReel.isLiked ? "text-pink-500 fill-current" : "text-white"}`} />
                </div>
                <span className="text-[10px] font-black tracking-wide">{activeReel.likes}</span>
              </button>

              {/* Comment Drawer button */}
              <button 
                onClick={() => setShowComments(true)}
                className="flex flex-col items-center gap-1 active:scale-90 transition-all cursor-pointer"
              >
                <div className="p-2.5 rounded-full bg-black/40 backdrop-blur-sm border border-white/5 shadow-md">
                  <MessageCircle className="h-5 w-5 text-white" />
                </div>
                <span className="text-[10px] font-black tracking-wide">{activeReel.commentsCount}</span>
              </button>

              {/* Share button */}
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(activeReel.videoUrl);
                  triggerToast("Reel link copied to clipboard!");
                }}
                className="flex flex-col items-center gap-1 active:scale-90 transition-all cursor-pointer"
              >
                <div className="p-2.5 rounded-full bg-black/40 backdrop-blur-sm border border-white/5 shadow-md">
                  <Share2 className="h-5 w-5 text-white" />
                </div>
                <span className="text-[10px] font-black tracking-wide">Share</span>
              </button>

              {/* Delete button for user's own reels */}
              {activeReel.username === "@my_profile" && (
                <button
                  onClick={() => handleDeleteReel(activeReel.id)}
                  className="flex flex-col items-center gap-1 active:scale-90 text-red-500 transition-all cursor-pointer"
                  title="Delete Reel"
                >
                  <div className="p-2.5 rounded-full bg-red-500/20 border border-red-500/30 shadow-md">
                    <Trash2 className="h-5 w-5 text-red-500" />
                  </div>
                  <span className="text-[9px] font-black tracking-wide">Delete</span>
                </button>
              )}
            </div>

            {/* BOTTOM HUD CAPTION AND INFOBAR */}
            <div className="absolute left-4 right-16 bottom-6 z-20 text-left space-y-2.5 bg-gradient-to-t from-black/80 to-transparent p-3 rounded-xl max-w-[80%] pointer-events-none">
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-black tracking-tight">{activeReel.username}</h4>
                <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-pink-500/20 text-pink-500 border border-pink-500/20 font-black tracking-widest uppercase">Verified</span>
              </div>
              
              <p className="text-[10px] text-gray-200 leading-relaxed font-medium break-words">
                {activeReel.caption}
              </p>

              {/* Music Title Ticker */}
              <div className="flex items-center gap-1.5 text-pink-400 font-bold">
                <Music className="h-3.5 w-3.5 shrink-0" />
                <div className="overflow-hidden w-40 text-[9px] whitespace-nowrap">
                  <span className="inline-block animate-pulse">{activeReel.musicName}</span>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* REELS COMMENT SLIDE-UP DRAWER */}
      <AnimatePresence>
        {showComments && (
          <>
            <div className="absolute inset-0 bg-black/50 z-30" onClick={() => setShowComments(false)} />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="absolute bottom-0 left-0 right-0 h-[60%] rounded-t-3xl border-t border-white/10 bg-[#0F0F12] p-4 text-white z-40 flex flex-col text-left"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-white/5 shrink-0">
                <span className="text-xs font-black uppercase tracking-wider text-gray-400">
                  Comments ({commentsList.length})
                </span>
                <button 
                  onClick={() => setShowComments(false)} 
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Comments Scrollable List */}
              <div className="flex-grow overflow-y-auto py-3 space-y-3.5 scrollbar-none">
                {commentsList.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <p className="text-[10px] text-gray-500 font-bold">No comments yet. Write a friendly comment below! 💬</p>
                  </div>
                ) : (
                  commentsList.map((comment, index) => (
                    <div key={comment.id || index} className="flex gap-2.5 items-start p-1">
                      <div className="h-7 w-7 rounded-full bg-pink-500/10 text-pink-500 flex items-center justify-center text-[10px] font-black shrink-0 uppercase">
                        {comment.username ? comment.username[1] : "?"}
                      </div>
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-1.5 justify-between">
                          <span className="text-[10px] font-black text-gray-400">{comment.username}</span>
                          <span className="text-[8px] font-mono text-gray-600 font-semibold">{comment.time}</span>
                        </div>
                        <p className="text-[11px] text-gray-200 mt-0.5 leading-tight">{comment.text}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Input box */}
              <div className="pt-3 border-t border-white/5 shrink-0 flex items-center gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddComment()}
                  placeholder="Type a friendly comment..."
                  className="flex-1 bg-white/5 rounded-full h-10 px-4 text-xs text-white border border-white/5 outline-none focus:bg-white/10 focus:border-pink-500/30"
                />
                <button
                  onClick={handleAddComment}
                  className="h-10 w-10 rounded-full bg-pink-500 hover:bg-pink-600 text-white flex items-center justify-center shadow-lg active:scale-95 transition-all"
                >
                  <Send className="h-4 w-4 ml-0.5" />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* WEBCAM RECORDING MODAL OVERLAY */}
      <AnimatePresence>
        {showRecordingModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/95 z-50 flex flex-col justify-between p-6 text-white"
          >
            {/* Header */}
            <div className="flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-pink-500 animate-pulse" />
                <h3 className="text-sm font-black uppercase tracking-wide">Record Special Reel</h3>
              </div>
              <button 
                onClick={closeRecordingModal}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Stream Viewport */}
            <div className="my-auto h-[60%] w-full rounded-2xl border-2 border-white/10 overflow-hidden bg-gray-950 relative flex items-center justify-center">
              {recordedVideoUrl ? (
                <video src={recordedVideoUrl} autoPlay loop playsInline className="w-full h-full object-cover scale-x-[-1]" />
              ) : (
                <video ref={videoPreviewRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
              )}

              {/* Recording status countdown */}
              {isRecording && (
                <div className="absolute top-4 left-4 px-3 py-1 bg-red-500/25 border border-red-500/30 text-white font-mono text-[10px] font-black rounded-full flex items-center gap-1.5 animate-pulse">
                  <span className="h-2 w-2 bg-red-500 rounded-full inline-block" />
                  <span>RECORDING: {recordingSeconds}s / 10s</span>
                </div>
              )}
            </div>

            {/* Bottom Actions Form */}
            <div className="shrink-0 space-y-4">
              {recordedVideoUrl ? (
                /* Publish form */
                <div className="space-y-3.5 text-left">
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold uppercase text-gray-500">Caption / Slogan</label>
                    <input
                      type="text"
                      value={newReelCaption}
                      onChange={(e) => setNewReelCaption(e.target.value)}
                      placeholder="Enter a funny caption... 🤣"
                      className="w-full bg-white/5 border border-white/5 rounded-xl h-11 px-4 text-xs text-white outline-none focus:bg-white/10 focus:border-pink-500/30"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setRecordedVideoUrl(null);
                        setRecordedBlob(null);
                        startVideoRecording();
                      }}
                      className="flex-1 h-11 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold transition-all active:scale-95"
                    >
                      Re-record
                    </button>
                    <button
                      onClick={handlePublishReel}
                      className="flex-1 h-11 rounded-full bg-pink-500 hover:bg-pink-600 text-xs font-black tracking-wide transition-all active:scale-95"
                    >
                      Publish Reel 🎉
                    </button>
                  </div>
                </div>
              ) : (
                /* Capture Controls */
                <div className="flex flex-col items-center gap-4">
                  <p className="text-[10px] text-gray-500 font-bold max-w-xs text-center">
                    {!isRecording ? "Press Start to record a short, special 10s video clip of yourself." : "Press Stop when you are finished recording."}
                  </p>
                  
                  {!isRecording ? (
                    <button
                      onClick={startVideoRecording}
                      className="h-16 w-16 bg-red-500 rounded-full border-4 border-white flex items-center justify-center hover:scale-105 active:scale-95 shadow-2xl transition-transform"
                      title="Start Recording"
                    />
                  ) : (
                    <button
                      onClick={stopVideoRecording}
                      className="h-16 w-16 bg-red-600 rounded-full border-4 border-white flex items-center justify-center hover:scale-105 active:scale-95 shadow-2xl transition-transform"
                      title="Stop Recording"
                    >
                      <div className="h-5 w-5 bg-white rounded" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
