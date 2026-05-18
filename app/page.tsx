"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Home,
  Users,
  FolderKanban,
  LogIn,
  LogOut,
  PlusCircle,
  UserCircle,
  X,
  Search,
  Heart,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Crown,
  MessageSquare,
  Bell,
  MessageCircle,
  Repeat2,
  BarChart2,
  Share,
  Bookmark,
  MoreHorizontal,
  Image as ImageIcon,
  Film,
  Smile,
  BookOpen,
  Rocket,
  ShieldCheck,
  Cpu,
  Mail,
  ExternalLink,
  FileText,
  Database,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/components/firebase-provider";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  setDoc,
  where,
  updateDoc,
  writeBatch,
  increment,
  getDoc,
  getDocs,
  deleteDoc,
  limit
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { useInView } from "react-intersection-observer";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default function AppShell() {
  const { user, loading, signIn, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState("feed");
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isReadingPlanGateActive, setIsReadingPlanGateActive] = useState(false);

  useEffect(() => {
    if (user) {
      const unsubscribe = onSnapshot(doc(db, "users", user.uid), (docSnap) => {
        if (docSnap.exists()) {
          const profile = docSnap.data();
          setUserProfile(profile);
          
          const today = new Date().toISOString().split('T')[0];
          const hasNotReadToday = profile.lastReadingCompletedDate !== today;
          setIsReadingPlanGateActive(hasNotReadToday);
        } else {
          setUserProfile(null);
          setIsReadingPlanGateActive(true); // Must pick a plan
        }
      }, (error) => handleFirestoreError(error, OperationType.GET, `users/${user?.uid}`));
      return () => unsubscribe();
    } else {
      setUserProfile(null);
      setIsReadingPlanGateActive(false);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  const renderContent = () => {
    if (user && isReadingPlanGateActive && activeTab !== "profile") {
      return (
        <div className="max-w-5xl mx-auto space-y-6">
          <BibleReadingGate user={user} profile={userProfile} onComplete={() => setIsReadingPlanGateActive(false)} />
        </div>
      );
    }

    return (
      <div className="max-w-5xl mx-auto space-y-6">
        {!user && (
          <Card className="bg-blue-50 border-blue-100 mb-6">
            <CardHeader>
              <CardTitle className="text-blue-900 text-xl md:text-2xl">
                Welcome to GraceCode Network
              </CardTitle>
              <CardDescription className="text-blue-700">
                A collaborative space for developers to build applications
                focused on human wellbeing, earth, and environmental
                protection. Join us to prototype, suggest, and develop
                purposeful tech.
              </CardDescription>
            </CardHeader>
            <CardFooter>
              <Button
                onClick={signIn}
                className="bg-black text-white hover:bg-gray-800"
              >
                Become a Member
              </Button>
            </CardFooter>
          </Card>
        )}

        {activeTab === "feed" && <FeedTab user={user} />}
        {activeTab === "projects" && <ProjectsTab user={user} />}
        {activeTab === "community" && <CommunityTab />}
        {activeTab === "profile" && user && <ProfileTab user={user} />}
        {activeTab === "notifications" && user && <NotificationsTab user={user} />}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans w-full">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 sticky top-0 h-screen">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-black rounded-md flex items-center justify-center">
              <span className="text-white font-bold">GC</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              GraceCode
            </h1>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <NavItem
            icon={<Home className="w-5 h-5" />}
            label="Home Feed"
            active={activeTab === "feed"}
            onClick={() => setActiveTab("feed")}
          />
          <NavItem
            icon={<FolderKanban className="w-5 h-5" />}
            label="Projects"
            active={activeTab === "projects"}
            onClick={() => setActiveTab("projects")}
          />
          <NavItem
            icon={<Users className="w-5 h-5" />}
            label="Network"
            active={activeTab === "community"}
            onClick={() => setActiveTab("community")}
          />
          {user && (
            <NavItem
              icon={<UserCircle className="w-5 h-5" />}
              label="My Profile"
              active={activeTab === "profile"}
              onClick={() => setActiveTab("profile")}
            />
          )}
          <div className="flex items-center gap-2">
            <NavItem
              icon={<Bell className="w-5 h-5" />}
              label="Notifications"
              active={activeTab === "notifications"}
              onClick={() => setActiveTab("notifications")}
            />
          </div>
        </nav>
        <div className="p-4 border-t border-gray-200">
          {user ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 overflow-hidden">
                <Avatar className="w-8 h-8 ring-2 ring-gray-100 transition-all">
                  <AvatarImage src={user.photoURL || undefined} />
                  <AvatarFallback className="bg-gray-200 font-bold text-gray-700">
                    {user.displayName?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col truncate">
                  <span className="text-sm font-bold truncate text-gray-900">
                    {user.displayName}
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono">Verified Developer</span>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={signOut} className="hover:bg-red-50 hover:text-red-600 transition-colors">
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Button className="w-full bg-black text-white hover:bg-gray-800 rounded-xl transition-all shadow-lg shadow-gray-200" onClick={signIn}>
              <LogIn className="w-4 h-4 mr-2" /> Sign In
            </Button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-[100dvh] md:min-h-screen relative pb-16 md:pb-0 max-w-full">
        <header className="md:hidden h-14 flex items-center justify-between px-4 bg-white border-b border-gray-200 z-10 sticky top-0">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-black rounded flex items-center justify-center">
              <span className="text-white text-xs font-bold">GC</span>
            </div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">
              GraceCode
            </h1>
          </div>
          {user ? (
            <Avatar className="w-8 h-8" onClick={signOut}>
              <AvatarImage src={user.photoURL || undefined} />
              <AvatarFallback>
                {user.displayName?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
          ) : (
            <Button variant="ghost" size="sm" onClick={signIn}>
              Sign In
            </Button>
          )}
        </header>

        <div className="flex-1 p-4 md:p-8 overflow-y-auto">
          {renderContent()}
        </div>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 w-full bg-white border-t border-gray-200 flex justify-around items-center h-16 pb-safe z-20 overflow-x-auto">
          <MobileNavItem
            icon={<Home className="w-6 h-6" />}
            label="Feed"
            active={activeTab === "feed"}
            onClick={() => setActiveTab("feed")}
          />
          <MobileNavItem
            icon={<FolderKanban className="w-6 h-6" />}
            label="Projects"
            active={activeTab === "projects"}
            onClick={() => setActiveTab("projects")}
          />
          <MobileNavItem
            icon={<Users className="w-6 h-6" />}
            label="Network"
            active={activeTab === "community"}
            onClick={() => setActiveTab("community")}
          />
          {user && (
            <MobileNavItem
              icon={<Bell className="w-6 h-6" />}
              label="Alerts"
              active={activeTab === "notifications"}
              onClick={() => setActiveTab("notifications")}
            />
          )}
          {user && (
            <MobileNavItem
              icon={<UserCircle className="w-6 h-6" />}
              label="Profile"
              active={activeTab === "profile"}
              onClick={() => setActiveTab("profile")}
            />
          )}
        </nav>
      </main>
    </div>
  );
}

function NavItem({
  icon,
  label,
  active = false,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
        active
          ? "bg-black text-white"
          : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
      }`}
    >
      {icon}
      <span className="font-medium text-sm">{label}</span>
    </button>
  );
}

function MobileNavItem({
  icon,
  label,
  active = false,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
        active ? "text-black" : "text-gray-500 hover:text-gray-900"
      }`}
    >
      {icon}
      <span className="text-[10px] font-medium leading-none">{label}</span>
    </button>
  );
}

function FeedTab({ user }: any) {
  const [posts, setPosts] = useState<any[]>([]);
  const [proposals, setProposals] = useState<any[]>([]);
  const [newPost, setNewPost] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [limitCount, setLimitCount] = useState(20);
  const [newPostsCount, setNewPostsCount] = useState(0);

  // Proposal Dialog State
  const [isProposalDialogOpen, setIsProposalDialogOpen] = useState(false);
  const [proposalProblem, setProposalProblem] = useState("");
  const [proposalSolution, setProposalSolution] = useState("");
  const [proposalPrototype, setProposalPrototype] = useState("");
  const [isSubmittingProposal, setIsSubmittingProposal] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState<any | null>(null);

  const { ref, inView } = useInView({
    threshold: 0,
  });

  useEffect(() => {
    // Fetch top proposals separately for the stack
    const q = query(
      collection(db, "posts"),
      where("type", "==", "proposal"),
      orderBy("createdAt", "desc"),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const proposalsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProposals(proposalsData);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      // Mock new posts arriving
      setNewPostsCount(prev => prev + (Math.random() > 0.7 ? 1 : 0));
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (inView) {
      setLimitCount((prev) => prev + 20);
    }
  }, [inView]);

  useEffect(() => {
    const q = query(
      collection(db, "posts"),
      where("createdAt", ">", 0),
      orderBy("createdAt", "desc"),
      limit(limitCount)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const postsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPosts(postsData);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, "posts"),
    );
    return unsubscribe;
  }, [limitCount]);

  const MAX_CHARS = 280;
  const isPostValid = newPost.trim().length > 0 && newPost.trim().length <= MAX_CHARS;

  const handlePost = async () => {
    if (!isPostValid || !user) return;
    setIsSubmitting(true);
    try {
      const postRef = doc(collection(db, "posts"));
      await setDoc(postRef, {
        authorId: user.uid,
        content: newPost,
        type: "social",
        createdAt: Date.now(),
        likesCount: 0,
        repostsCount: 0,
        repliesCount: 0,
        viewsCount: 0,
        interestCount: 0,
      });
      setNewPost("");
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, "posts");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePostProposal = async () => {
    if (!proposalProblem.trim() || !proposalSolution.trim() || !user) return;
    setIsSubmittingProposal(true);
    try {
      const postRef = doc(collection(db, "posts"));
      await setDoc(postRef, {
        authorId: user.uid,
        content: `PROPOSAL: ${proposalProblem}\n\nSOLUTION: ${proposalSolution}`,
        type: "proposal",
        proposalData: {
          problem: proposalProblem,
          solution: proposalSolution,
          prototypeUrl: proposalPrototype
        },
        createdAt: Date.now(),
        likesCount: 0,
        repostsCount: 0,
        repliesCount: 0,
        viewsCount: 0,
        interestCount: 0,
      });
      setProposalProblem("");
      setProposalSolution("");
      setProposalPrototype("");
      setIsProposalDialogOpen(false);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, "posts");
    } finally {
      setIsSubmittingProposal(false);
    }
  };

  return (
    <div className="flex h-full w-full justify-center">
      {/* Main Feed Column */}
      <div className="w-full max-w-2xl border-x border-gray-100 min-h-screen bg-white pb-20 shrink-0">
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100">
           <div className="px-4 py-3 cursor-pointer">
             <h2 className="text-xl font-bold tracking-tight text-gray-900">Home</h2>
           </div>
           <div className="flex border-t border-gray-100">
             <button className="flex-1 hover:bg-gray-50 transition-colors font-bold text-gray-900 py-3 relative text-sm">
               For you
               <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-blue-500 rounded-full" />
             </button>
             <button className="flex-1 hover:bg-gray-50 transition-colors font-medium text-gray-500 py-3 text-sm">
               Following
             </button>
             <button className="flex-1 hover:bg-gray-50 transition-colors font-medium text-gray-500 py-3 text-sm hidden sm:block">
               Christian Devs
             </button>
           </div>
        </div>

        {/* Proposal Stack (Top) */}
        {proposals.length > 0 && (
          <div className="border-b border-gray-100 bg-blue-50/20 p-4 overflow-hidden">
            <div className="flex items-center justify-between mb-4 px-2">
               <div className="flex items-center gap-2">
                 <Rocket className="w-4 h-4 text-blue-600 animate-pulse" />
                 <h3 className="text-[11px] font-black uppercase tracking-widest text-blue-900">Active Stands</h3>
               </div>
               <Badge className="bg-blue-100/50 text-blue-700 border-0 font-bold text-[10px] px-2 py-0">
                 {proposals.length} New
               </Badge>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide px-2">
              {proposals.map((proposal) => (
                <div 
                  key={proposal.id} 
                  className="min-w-[260px] md:min-w-[280px] bg-white border border-blue-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                  onClick={() => setSelectedProposal(proposal)}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-bold">
                       <span className="text-blue-500 bg-blue-50 px-2 py-0.5 rounded-full">REQUEST</span>
                       <span className="text-gray-400">{proposal.interestCount || 0} dev{proposal.interestCount !== 1 ? 's' : ''}</span>
                    </div>
                    <p className="text-xs font-bold text-gray-900 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">
                      {proposal.proposalData?.problem}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {user && (
          <div className="p-4 border-b border-gray-100 flex gap-4">
            <Avatar className="w-10 h-10 mt-1 flex-shrink-0">
              <AvatarFallback className="bg-blue-100 text-blue-700 font-bold text-sm">
                {user.email?.substring(0, 2).toUpperCase() || "ME"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <Textarea
                placeholder="What's happening in the Christian developer world?"
                className="resize-none border-0 focus-visible:ring-0 px-0 py-2 shadow-none min-h-[80px] text-lg bg-transparent"
                value={newPost}
                rows={3}
                onChange={(e) => {
                  setNewPost(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = e.target.scrollHeight + 'px';
                }}
              />
              <div className="flex justify-between items-center pt-3 border-t border-gray-50 mt-2">
                <div className="flex items-center space-x-1 -ml-2 text-blue-500">
                  <button onClick={() => alert("Media upload coming soon!")} className="p-2 hover:bg-blue-50 rounded-full transition-colors" title="Media">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><g><path d="M3 5.5C3 4.119 4.119 3 5.5 3h13C19.881 3 21 4.119 21 5.5v13c0 1.381-1.119 2.5-2.5 2.5h-13C4.119 21 3 19.881 3 18.5v-13zM5.5 5c-.276 0-.5.224-.5.5v9.086l3-3 3 3 5-5 3 3V5.5c0-.276-.224-.5-.5-.5h-13zM19 15.414l-3-3-5 5-3-3-3 3V18.5c0 .276.224.5.5.5h13c.276 0 .5-.224.5-.5v-3.086zM9.75 7C8.784 7 8 7.784 8 8.75s.784 1.75 1.75 1.75 1.75-.784 1.75-1.75S10.716 7 9.75 7z"></path></g></svg>
                  </button>
                  <button onClick={() => alert("GIF search coming soon!")} className="p-2 hover:bg-blue-50 rounded-full transition-colors" title="GIF">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><g><path d="M3 5.5C3 4.119 4.119 3 5.5 3h13C19.881 3 21 4.119 21 5.5v13c0 1.381-1.119 2.5-2.5 2.5h-13C4.119 21 3 19.881 3 18.5v-13zM5.5 5c-.276 0-.5.224-.5.5v13c0 .276.224.5.5.5h13c.276 0 .5-.224.5-.5v-13c0-.276-.224-.5-.5-.5h-13zM10.16 9.872v6.19l1.68-.002v-6.188h-1.68zm3.203-1.604c-.495 0-.895.398-.895.89v7.194c0 .491.4.89.895.89h3.766v-1.684h-2.078v-1.666h1.761v-1.464h-1.761v-1.602h2.247V8.268h-3.935zm-5.01 4.708H6.5v1.482h1.854v-3.042H6.5V9.75h2.179v-1.482H4.814v7.194h3.864v-3.692h-.325z"></path></g></svg>
                  </button>
                  <button onClick={() => alert("Poll creation coming soon!")} className="p-2 hover:bg-blue-50 rounded-full transition-colors" title="Poll">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><g><path d="M6 4h15v2H6V4zm0 6h15v2H6v-2zm-2 6h17v2H4v-2zm-2-6h2v2H2v-2zm0-6h2v2H2V4zm2 14v-2H2v2h2z"></path></g></svg>
                  </button>
                  <button onClick={() => alert("Emoji picker coming soon!")} className="p-2 hover:bg-blue-50 rounded-full transition-colors" title="Emoji">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><g><path d="M12 22.75C6.072 22.75 1.25 17.928 1.25 12S6.072 1.25 12 1.25 22.75 6.072 22.75 12 17.928 22.75 12 22.75zm0-20C6.9 2.75 2.75 6.9 2.75 12S6.9 21.25 12 21.25s9.25-4.15 9.25-9.25S17.1 2.75 12 2.75zm-2.22 13.913c-.02-.027-.042-.053-.065-.078-1.077-1.127-2.709-1.393-3.874-.633-.186.122-.423.07-.545-.116-.122-.186-.07-.423.116-.545 1.554-1.012 3.633-.67 5.093.856.03.033.058.067.086.103.116.149.088.365-.062.481-.15.116-.367.088-.484-.061v-.007zm7.42-1.921c-.422-.416-2.036-1.892-5.204-1.892-3.144 0-4.757 1.45-5.185 1.868-.142.138-.363.134-.5-.008-.138-.142-.134-.363.008-.5 0 0 1.834-1.86 5.677-1.86 3.864 0 5.703 1.884 5.703 1.884.138.14.135.362-.008.502-.142.138-.363.136-.502-.005h.001l.01-.01zm-6.148-5.32c-.552 0-1-.537-1-1.2 0-.662.448-1.2 1-1.2s1 .538 1 1.2c0 .663-.448 1.2-1 1.2zm4.331 0c-.552 0-1-.537-1-1.2 0-.662.448-1.2 1-1.2s1 .538 1 1.2c0 .663-.448 1.2-1 1.2z"></path></g></svg>
                  </button>
                  <button onClick={() => alert("Post scheduling coming soon!")} className="p-2 hover:bg-blue-50 rounded-full transition-colors shrink-0" title="Schedule">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><g><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18.5c-4.694 0-8.5-3.806-8.5-8.5S7.306 3.5 12 3.5s8.5 3.806 8.5 8.5-3.806 8.5-8.5 8.5zm-.5-11.5v4.618l3.606 2.164.788-1.312-2.894-1.736V9h-1.5z"></path></g></svg>
                  </button>
                </div>
                <div className="flex items-center space-x-4">
                  <Dialog open={isProposalDialogOpen} onOpenChange={setIsProposalDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="rounded-full border-blue-200 text-blue-600 hover:bg-blue-50">
                        <Rocket className="w-4 h-4 mr-2" /> Take a Stand
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[550px]">
                      <DialogTitle className="sr-only">Discussion Point Details</DialogTitle>
                      <DialogHeader>
                        <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                          <Rocket className="w-6 h-6 text-blue-600" /> Propose a World Solution
                        </DialogTitle>
                        <DialogDescription>
                          Identify a world problem, propose a prototype solution, and rally developers!
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-6 py-4">
                        <div className="space-y-2">
                          <label className="text-sm font-bold uppercase tracking-wider text-gray-500">World Problem</label>
                          <Textarea
                            placeholder="Identify a challenge (e.g., Clean water access in remote areas, Digital literacy for the elderly...)"
                            value={proposalProblem}
                            onChange={(e) => setProposalProblem(e.target.value)}
                            className="min-h-[100px] focus-visible:ring-blue-500"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold uppercase tracking-wider text-gray-500">Proposed Solution / Prototype Idea</label>
                          <Textarea
                            placeholder="How can technology solve this? What's your prototype idea?"
                            value={proposalSolution}
                            onChange={(e) => setProposalSolution(e.target.value)}
                            className="min-h-[120px] focus-visible:ring-blue-500"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold uppercase tracking-wider text-gray-500">Architecture Goal (Google Ecosystem)</label>
                          <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 flex items-center gap-3">
                             <div className="p-2 bg-blue-100 rounded-lg">
                               <Cpu className="w-5 h-5 text-blue-600" />
                             </div>
                             <div>
                               <p className="text-xs font-bold text-gray-700">Next.js + Firebase + Gemini AI</p>
                               <p className="text-[10px] text-gray-500">This platform promotes development on the Google ecosystem for scalability.</p>
                             </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold uppercase tracking-wider text-gray-500">Initial Repository / Prototype URL (Optional)</label>
                          <Input
                            placeholder="https://github.com/your-username/prototype"
                            value={proposalPrototype}
                            onChange={(e) => setProposalPrototype(e.target.value)}
                            className="focus-visible:ring-blue-500"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          onClick={handlePostProposal}
                          disabled={!proposalProblem.trim() || !proposalSolution.trim() || isSubmittingProposal}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 rounded-xl shadow-lg border-b-4 border-blue-800 active:border-b-0 active:translate-y-1 transition-all"
                        >
                          {isSubmittingProposal ? "Publishing Stand..." : "Publish Proposal & Call for Contributors"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <div className="flex items-center space-x-2">
                    <span className={`text-xs font-medium ${newPost.length > MAX_CHARS ? 'text-red-500' : 'text-gray-400'}`}>
                      {newPost.length}/{MAX_CHARS}
                    </span>
                  </div>
                  <Button
                    onClick={handlePost}
                    disabled={!isPostValid || isSubmitting}
                    className="bg-blue-500 hover:bg-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 text-white font-bold rounded-full px-5 py-0 h-9 disabled:opacity-50 disabled:bg-blue-400"
                  >
                    Post
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {newPostsCount > 0 && (
          <div className="border-b border-gray-100 flex justify-center py-3 bg-white cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => setNewPostsCount(0)}>
            <span className="text-blue-500 text-[15px] font-medium">Show {newPostsCount} post{newPostsCount > 1 ? 's' : ''}</span>
          </div>
        )}

        <div className="flex flex-col">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} user={user} />
          ))}
          {posts.length === 0 ? (
            <div className="text-center py-12 text-gray-500 font-medium">
              No posts yet. Start the conversation!
            </div>
          ) : (
            <div ref={ref} className="h-10 flex items-center justify-center p-4">
              <span className="w-5 h-5 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></span>
            </div>
          )}
        </div>

        {/* Proposal Detail Dialog */}
        <Dialog open={!!selectedProposal} onOpenChange={(open) => !open && setSelectedProposal(null)}>
          <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden border-0 shadow-2xl">
            <DialogTitle className="sr-only">Project Proposal Details</DialogTitle>
            {selectedProposal && (
              <div className="flex flex-col">
                <div className="h-48 bg-gradient-to-br from-blue-600 to-indigo-700 p-8 flex flex-col justify-end relative">
                   <div className="absolute top-6 left-6">
                      <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/30">
                        <span className="text-[10px] font-black text-white uppercase tracking-widest">Active Stand</span>
                      </div>
                   </div>
                   <DialogTitle className="text-3xl font-black text-white leading-tight">Project Proposal</DialogTitle>
                   <p className="text-blue-100 font-medium">Proposed Stand for Global Impact</p>
                </div>
                
                <div className="p-8 space-y-6">
                  <div>
                    <h3 className="text-xs font-black text-blue-600 uppercase tracking-widest mb-3">The Problem</h3>
                    <div className="bg-gray-50 border border-gray-100 p-4 rounded-2xl">
                      <p className="text-[15px] text-gray-800 leading-relaxed font-medium">
                        {selectedProposal.proposalData?.problem}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-black text-blue-600 uppercase tracking-widest mb-3">Proposed Solution</h3>
                    <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-2xl">
                      <p className="text-[15px] text-blue-900 leading-relaxed font-semibold">
                        {selectedProposal.proposalData?.solution}
                      </p>
                    </div>
                  </div>

                  {selectedProposal.proposalData?.prototypeUrl && (
                    <div>
                      <h3 className="text-xs font-black text-blue-600 uppercase tracking-widest mb-3">Prototype Link</h3>
                      <a 
                        href={selectedProposal.proposalData.prototypeUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-4 bg-white border-2 border-gray-100 rounded-2xl hover:border-blue-200 transition-all group"
                      >
                        <div className="p-2 bg-gray-100 rounded-lg group-hover:bg-blue-100 transition-colors">
                           <ExternalLink className="w-4 h-4 text-gray-500 group-hover:text-blue-600" />
                        </div>
                        <span className="text-sm font-bold text-gray-700 truncate">{selectedProposal.proposalData.prototypeUrl}</span>
                      </a>
                    </div>
                  )}

                  <div className="pt-4 flex gap-4">
                     <Button 
                      onClick={(e) => {
                        e.stopPropagation();
                        // Scroll to the post in the feed
                        const el = document.getElementById(`post-${selectedProposal.id}`);
                        if (el) {
                           el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                           setSelectedProposal(null);
                        } else {
                           alert("Find this stand in the main feed below!");
                           setSelectedProposal(null);
                        }
                      }}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black h-14 rounded-2xl shadow-lg border-b-4 border-blue-800 active:border-b-0 active:translate-y-1 transition-all"
                     >
                        Jump to Stand & Join
                     </Button>
                     <DialogClose asChild>
                        <Button variant="outline" className="h-14 px-8 rounded-2xl font-bold border-gray-200">
                          Close
                        </Button>
                     </DialogClose>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
      
      {/* Right Sidebar (Desktop only) */}
      <div className="hidden lg:block w-[350px] pl-8 py-4 shrink-0">
        <div className="sticky top-4 space-y-4">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-500 group-focus-within:text-blue-500 transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Search"
              className="bg-gray-100/80 hover:bg-gray-200/50 focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors w-full rounded-full py-3 pl-12 pr-4 text-[15px] outline-none border border-transparent placeholder-gray-500 text-gray-900"
            />
          </div>
          
          <div className="bg-gray-50 rounded-2xl p-4">
            <h3 className="font-bold text-xl mb-4 text-gray-900">Trends for you</h3>
            <div className="space-y-4">
               <div className="cursor-pointer hover:bg-gray-100/50 p-2 -mx-2 rounded-xl transition-colors">
                 <div className="text-[13px] text-gray-500 flex justify-between">
                   <span>Technology · Trending</span>
                   <button className="hover:text-blue-500 hover:bg-blue-50 rounded-full p-1 -mt-1"><svg viewBox="0 0 24 24" aria-hidden="true" className="w-[18px] h-[18px] fill-current text-gray-500"><g><path d="M3 12c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm9 2c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm7 0c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z"></path></g></svg></button>
                 </div>
                 <div className="font-bold text-[15px] pt-1 text-gray-900">#ChristianTech</div>
                 <div className="text-[13px] text-gray-500 pt-1">5,402 Posts</div>
               </div>
               <div className="cursor-pointer hover:bg-gray-100/50 p-2 -mx-2 rounded-xl transition-colors">
                 <div className="text-[13px] text-gray-500 flex justify-between">
                   <span>Faith · Trending</span>
                   <button className="hover:text-blue-500 hover:bg-blue-50 rounded-full p-1 -mt-1"><svg viewBox="0 0 24 24" aria-hidden="true" className="w-[18px] h-[18px] fill-current text-gray-500"><g><path d="M3 12c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm9 2c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2-2 .9 2 2 2zm7 0c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z"></path></g></svg></button>
                 </div>
                 <div className="font-bold text-[15px] pt-1 text-gray-900">React 19</div>
                 <div className="text-[13px] text-gray-500 pt-1">2,391 Posts</div>
               </div>
               <div className="cursor-pointer hover:bg-gray-100/50 p-2 -mx-2 rounded-xl transition-colors">
                 <div className="text-[13px] text-gray-500 flex justify-between">
                   <span>Community</span>
                   <button className="hover:text-blue-500 hover:bg-blue-50 rounded-full p-1 -mt-1"><svg viewBox="0 0 24 24" aria-hidden="true" className="w-[18px] h-[18px] fill-current text-gray-500"><g><path d="M3 12c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm9 2c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2-2 .9 2 2 2zm7 0c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2-2 .9 2 2 2z"></path></g></svg></button>
                 </div>
                 <div className="font-bold text-[15px] pt-1 text-gray-900">#Devotional</div>
                 <div className="text-[13px] text-gray-500 pt-1">1,210 Posts</div>
               </div>
            </div>
            <button className="text-blue-500 hover:text-blue-600 text-[15px] p-2 -ml-2 rounded-xl hover:bg-gray-100/50 mt-2 transition-colors">Show more</button>
          </div>
          
          <div className="bg-gray-50 rounded-2xl p-4">
            <h3 className="font-bold text-xl mb-4 text-gray-900">Who to follow</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between cursor-pointer hover:bg-gray-100/50 p-2 -mx-2 rounded-xl transition-colors">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-blue-100 text-blue-700">PJ</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col text-sm truncate w-24 xl:w-32">
                    <span className="font-bold hover:underline truncate">Pastor John</span>
                    <span className="text-gray-500 truncate">@john_dev</span>
                  </div>
                </div>
                <Button variant="outline" className="rounded-full h-8 px-4 font-bold text-sm bg-black text-white hover:bg-gray-800 border-0">Follow</Button>
              </div>
              <div className="flex items-center justify-between cursor-pointer hover:bg-gray-100/50 p-2 -mx-2 rounded-xl transition-colors">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-pink-100 text-pink-700">SR</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col text-sm truncate w-24 xl:w-32">
                    <span className="font-bold hover:underline truncate">Sarah React</span>
                    <span className="text-gray-500 truncate">@sarahcodes</span>
                  </div>
                </div>
                <Button variant="outline" className="rounded-full h-8 px-4 font-bold text-sm bg-black text-white hover:bg-gray-800 border-0">Follow</Button>
              </div>
            </div>
          </div>
          
          <div className="text-[13px] text-gray-500 px-4 flex flex-wrap gap-x-3 gap-y-1">
            <a href="#" className="hover:underline">Terms of Service</a>
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Cookie Policy</a>
            <a href="#" className="hover:underline">Accessibility</a>
            <span>© 2026 GraceCode Inc.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function PostCard({ post, user }: { post: any; user: any }) {
  const [isLiked, setIsLiked] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);

  const [isReposted, setIsReposted] = useState(false);
  const [isReposting, setIsReposting] = useState(false);
  const [repostsCount, setRepostsCount] = useState(post.repostsCount || 0);

  const [repliesCount, setRepliesCount] = useState(post.repliesCount || 0);
  const [viewsCount, setViewsCount] = useState(post.viewsCount || 0);

  const [isInterested, setIsInterested] = useState(false);
  const [isInterestLoading, setIsInterestLoading] = useState(false);
  const [interestCount, setInterestCount] = useState(post.interestCount || 0);

  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isBookmarking, setIsBookmarking] = useState(false);

  const { ref: postRef, inView: isPostInView } = useInView({
    triggerOnce: true,
    threshold: 0.5,
  });

  useEffect(() => {
    if (isPostInView && user) {
      const updateViews = async () => {
        try {
          const pRef = doc(db, "posts", post.id);
          await updateDoc(pRef, {
            viewsCount: increment(1)
          });
          setViewsCount(prev => prev + 1);
        } catch (e) {
          console.error("error updating views:", e);
        }
      };
      updateViews();
    }
  }, [isPostInView, post.id, user]);

  const [isQuoteDialogOpen, setIsQuoteDialogOpen] = useState(false);
  const [quoteContent, setQuoteContent] = useState("");
  const [isQuoting, setIsQuoting] = useState(false);
  const [quotedPost, setQuotedPost] = useState<any>(null);

  const [isReplyDialogOpen, setIsReplyDialogOpen] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [repliedPost, setRepliedPost] = useState<any>(null);

  useEffect(() => {
    if (post.quotedPostId) {
      const getQuotedPost = async () => {
        try {
          const qPostRef = doc(db, "posts", post.quotedPostId);
          const qPostSnap = await getDoc(qPostRef);
          if (qPostSnap.exists()) {
            setQuotedPost({ id: qPostSnap.id, ...qPostSnap.data() });
          }
        } catch (e) {
          console.error("Error fetching quoted post:", e);
        }
      };
      getQuotedPost();
    }
  }, [post.quotedPostId]);

  useEffect(() => {
    if (post.replyToPostId) {
      const getRepliedPost = async () => {
        try {
          const rPostRef = doc(db, "posts", post.replyToPostId);
          const rPostSnap = await getDoc(rPostRef);
          if (rPostSnap.exists()) {
            setRepliedPost({ id: rPostSnap.id, ...rPostSnap.data() });
          }
        } catch (e) {
          console.error("Error fetching replied post:", e);
        }
      };
      getRepliedPost();
    }
  }, [post.replyToPostId]);

  useEffect(() => {
    setLikesCount(post.likesCount || 0);
    setRepostsCount(post.repostsCount || 0);
    setRepliesCount(post.repliesCount || 0);
    setViewsCount(post.viewsCount || 0);
    setInterestCount(post.interestCount || 0);
  }, [post.likesCount, post.repostsCount, post.repliesCount, post.viewsCount, post.interestCount]);

  useEffect(() => {
    if (!user) return;
    const fetchStatuses = async () => {
      try {
        const likeDocRef = doc(db, "posts", post.id, "likes", user.uid);
        const repostDocRef = doc(db, "posts", post.id, "reposts", user.uid);
        const bookmarkDocRef = doc(db, "users", user.uid, "bookmarks", post.id);
        const interestDocRef = doc(db, "posts", post.id, "interest", user.uid);
        const [likeDoc, repostDoc, bookmarkDoc, interestDoc] = await Promise.all([
          getDoc(likeDocRef),
          getDoc(repostDocRef),
          getDoc(bookmarkDocRef),
          getDoc(interestDocRef)
        ]);
        setIsLiked(likeDoc.exists());
        setIsReposted(repostDoc.exists());
        setIsBookmarked(bookmarkDoc.exists());
        setIsInterested(interestDoc.exists());
      } catch (e) {
        console.error(e);
      }
    };
    fetchStatuses();
  }, [post.id, user]);

  const handleInterest = async () => {
    if (!user || isInterestLoading) return;
    setIsInterestLoading(true);
    try {
      const batch = writeBatch(db);
      const postRef = doc(db, "posts", post.id);
      const interestRef = doc(db, "posts", post.id, "interest", user.uid);

      if (isInterested) {
        batch.delete(interestRef);
        batch.update(postRef, { interestCount: increment(-1) });
        setInterestCount((prev: number) => prev - 1);
        setIsInterested(false);
      } else {
        batch.set(interestRef, {
          userId: user.uid,
          email: user.email,
          createdAt: Date.now(),
        });
        batch.update(postRef, { interestCount: increment(1) });
        setInterestCount((prev: number) => prev + 1);
        setIsInterested(true);
      }

      await batch.commit();
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `posts/${post.id}/interest`);
    } finally {
      setIsInterestLoading(false);
    }
  };

  const [isPromoting, setIsPromoting] = useState(false);
  const handlePromoteToProject = async () => {
    if (!user || user.uid !== post.authorId || !post.proposalData) return;
    if (!confirm("Are you ready to move this proposal to the Projects page?")) return;
    setIsPromoting(true);
    try {
      // Fetch interested people's data
      const interestSnap = await getDocs(collection(db, "posts", post.id, "interest"));
      const interestedUsers = interestSnap.docs.map(d => d.data());

      const pRef = doc(collection(db, "projects"));
      await setDoc(pRef, {
        name: post.proposalData.problem.substring(0, 50),
        description: `PROBLEM: ${post.proposalData.problem}\n\nPROPOSED SOLUTION: ${post.proposalData.solution}`,
        ownerId: user.uid,
        status: "idea",
        focus: "wellbeing",
        googleArchitecture: {
          database: "Firestore",
          auth: "Firebase Auth",
          ai: "Gemini API (AI Studio)",
          hosting: "Cloud Run"
        },
        assignedDevelopers: interestedUsers.map((u: any) => ({
          userId: u.userId,
          displayName: u.email?.split('@')[0] || "Contributor",
          role: "Pending Assignment",
          timeline: "TBD",
          skills: []
        })),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      // Update post to link to project
      await updateDoc(doc(db, "posts", post.id), {
        projectId: pRef.id
      });
      
      alert("Proposal promoted to Projects page! Interested contributors have been pre-assigned.");
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, "projects");
    } finally {
      setIsPromoting(false);
    }
  };

  const handleLike = async () => {
    if (!user || isLiking) return;
    setIsLiking(true);
    try {
      const batch = writeBatch(db);
      const postRef = doc(db, "posts", post.id);
      const likeRef = doc(db, "posts", post.id, "likes", user.uid);

      if (isLiked) {
        batch.delete(likeRef);
        batch.update(postRef, { likesCount: increment(-1) });
        setLikesCount((prev: number) => prev - 1);
        setIsLiked(false);
      } else {
        batch.set(likeRef, {
          userId: user.uid,
          createdAt: Date.now(),
        });
        batch.update(postRef, { likesCount: increment(1) });
        setLikesCount((prev: number) => prev + 1);
        setIsLiked(true);
      }

      await batch.commit();
    } catch (e) {
      if (isLiked) {
        setLikesCount((prev: number) => prev + 1);
      } else {
        setLikesCount((prev: number) => prev - 1);
      }
      setIsLiked(!isLiked);
      handleFirestoreError(e, OperationType.WRITE, `posts/${post.id}`);
    } finally {
      setIsLiking(false);
    }
  };

  const handleRepost = async () => {
    if (!user || isReposting) return;
    setIsReposting(true);
    try {
      const batch = writeBatch(db);
      const postRef = doc(db, "posts", post.id);
      const repostRef = doc(db, "posts", post.id, "reposts", user.uid);

      if (isReposted) {
        batch.delete(repostRef);
        batch.update(postRef, { repostsCount: increment(-1) });
        setRepostsCount((prev: number) => prev - 1);
        setIsReposted(false);
      } else {
        batch.set(repostRef, {
          userId: user.uid,
          createdAt: Date.now(),
        });
        batch.update(postRef, { repostsCount: increment(1) });
        setRepostsCount((prev: number) => prev + 1);
        setIsReposted(true);
      }

      await batch.commit();
    } catch (e) {
      if (isReposted) {
        setRepostsCount((prev: number) => prev + 1);
      } else {
        setRepostsCount((prev: number) => prev - 1);
      }
      setIsReposted(!isReposted);
      handleFirestoreError(e, OperationType.WRITE, `posts/${post.id}`);
    } finally {
      setIsReposting(false);
    }
  };

  const handleBookmark = async () => {
    if (!user || isBookmarking) return;
    setIsBookmarking(true);
    try {
      const bookmarkRef = doc(db, "users", user.uid, "bookmarks", post.id);
      if (isBookmarked) {
        await deleteDoc(bookmarkRef);
        setIsBookmarked(false);
      } else {
        await setDoc(bookmarkRef, {
          userId: user.uid,
          createdAt: Date.now()
        });
        setIsBookmarked(true);
      }
    } catch (e) {
      console.error("Error bookmarking post:", e);
      handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}/bookmarks/${post.id}`);
    } finally {
      setIsBookmarking(false);
    }
  };

  const handleShare = async () => {
    try {
      const postUrl = `${window.location.origin}/post/${post.id}`;
      if (navigator.share) {
        await navigator.share({
          title: 'GraceCode Post',
          text: 'Check out this post on GraceCode Network',
          url: postUrl,
        });
      } else {
        await navigator.clipboard.writeText(postUrl);
        alert('Link copied to clipboard!');
      }
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  const handleDeletePost = async () => {
    if (!user || user.uid !== post.authorId) return;
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await deleteDoc(doc(db, "posts", post.id));
    } catch (e) {
      console.error("Error deleting post: ", e);
      handleFirestoreError(e, OperationType.WRITE, `posts/${post.id}`);
    }
  };

  const handleQuote = async () => {
    if (!quoteContent.trim() || !user) return;
    setIsQuoting(true);
    try {
      const batch = writeBatch(db);
      
      // We only increment the original post's repost count if they haven't already reposted it
      if (!isReposted) {
        const originalPostRef = doc(db, "posts", post.id);
        batch.update(originalPostRef, { repostsCount: increment(1) });

        const repostRef = doc(db, "posts", post.id, "reposts", user.uid);
        batch.set(repostRef, {
          userId: user.uid,
          createdAt: Date.now()
        });
        setIsReposted(true);
        setRepostsCount(prev => prev + 1);
      }
      
      const quotePostRef = doc(collection(db, "posts"));
      batch.set(quotePostRef, {
        authorId: user.uid,
        content: quoteContent,
        quotedPostId: post.id,
        createdAt: Date.now(),
        likesCount: 0,
        repostsCount: 0,
        repliesCount: 0,
        viewsCount: 0
      });
      
      await batch.commit();
      
      setIsQuoteDialogOpen(false);
      setQuoteContent("");
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, "posts");
    } finally {
      setIsQuoting(false);
    }
  };

  const handleReply = async () => {
    if (!replyContent.trim() || !user) return;
    setIsReplying(true);
    try {
      const batch = writeBatch(db);
      
      const originalPostRef = doc(db, "posts", post.id);
      batch.update(originalPostRef, { repliesCount: increment(1) });
      
      const replyPostRef = doc(collection(db, "posts"));
      batch.set(replyPostRef, {
        authorId: user.uid,
        content: replyContent,
        replyToPostId: post.id,
        createdAt: Date.now(),
        likesCount: 0,
        repostsCount: 0,
        repliesCount: 0,
        viewsCount: 0
      });
      
      await batch.commit();
      
      setRepliesCount(prev => prev + 1);
      setIsReplyDialogOpen(false);
      setReplyContent("");
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, "posts");
    } finally {
      setIsReplying(false);
    }
  };

  return (
    <div ref={postRef} className="bg-white border-b border-gray-100 p-4 hover:bg-gray-50/50 transition-colors cursor-pointer">
      <div className="flex items-start space-x-3">
        <Avatar className="w-10 h-10 flex-shrink-0">
          <AvatarFallback className="bg-gray-200 text-gray-700 font-bold text-sm">
            {post.authorId?.substring(0, 2).toUpperCase() || "US"}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center text-sm mb-0.5 mt-0.5">
              <span className="font-bold text-gray-900 hover:underline truncate mr-1">
                {post.authorId?.substring(0, 8) || "Developer"}
              </span>
              <span className="text-gray-500 truncate mr-1">
                @{post.authorId?.substring(0, 6).toLowerCase() || "dev"}
              </span>
              <span className="text-gray-500 mr-1">·</span>
              <span className="text-gray-500 hover:underline shrink-0">
                {post.createdAt
                  ? formatDistanceToNow(post.createdAt, { addSuffix: false })
                  : ""}
              </span>
            </div>
            <div onClick={(e) => e.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger className="text-gray-400 hover:bg-blue-50 hover:text-blue-500 p-1.5 rounded-full transition-colors -mt-1 -mr-1 shrink-0">
                  <MoreHorizontal className="w-5 h-5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem className="font-bold text-[15px] text-gray-700" onClick={() => handleShare()}>
                    <Share className="mr-2 h-4 w-4" />
                    <span>Share post</span>
                  </DropdownMenuItem>
                  {user && user.uid === post.authorId && (
                    <DropdownMenuItem className="font-bold text-[15px] text-red-600 focus:text-red-600" onClick={handleDeletePost}>
                      <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      <span>Delete post</span>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          {repliedPost && (
            <div className="text-sm text-gray-500 mb-1">
              Replying to <span className="text-blue-500 hover:underline cursor-pointer">@{repliedPost.authorId?.substring(0, 6).toLowerCase() || "dev"}</span>
            </div>
          )}
          <p className="text-[15px] text-gray-900 whitespace-pre-wrap leading-relaxed mt-1">
            {post.content}
          </p>
          {post.type === "proposal" && post.proposalData && (
            <div className="mt-4 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-blue-700">
                  <Rocket className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm font-black uppercase tracking-widest">Project Proposal</span>
                </div>
                <Badge className="bg-blue-600 text-white border-0 font-bold px-3">Call for Contributors</Badge>
              </div>
              
              <div className="space-y-3">
                <div>
                   <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                     <ShieldCheck className="w-3 h-3" /> World Problem
                   </h4>
                   <p className="text-[15px] font-bold text-gray-900 leading-snug">{post.proposalData.problem}</p>
                </div>
                <div>
                   <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                     <Cpu className="w-3 h-3" /> Proposed Solution
                   </h4>
                   <p className="text-sm text-gray-700 leading-relaxed">{post.proposalData.solution}</p>
                </div>
                {post.proposalData.prototypeUrl && (
                  <div className="pt-2">
                    <a 
                      href={post.proposalData.prototypeUrl} 
                      target="_blank" 
                      className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-2 bg-white w-fit px-3 py-1.5 rounded-full border border-blue-100 shadow-sm"
                    >
                      <PlusCircle className="w-3.5 h-3.5" /> View Prototype
                    </a>
                  </div>
                )}
              </div>

              <div className="pt-4 flex items-center gap-4">
                <Button 
                  onClick={(e) => { e.stopPropagation(); handleInterest(); }}
                  disabled={isInterestLoading || !user}
                  className={`flex-1 h-12 rounded-xl font-bold transition-all shadow-md active:translate-y-0.5 ${isInterested ? "bg-green-600 hover:bg-green-700 text-white" : "bg-blue-600 hover:bg-blue-700 text-white"}`}
                >
                  {isInterested ? <ShieldCheck className="w-5 h-5 mr-2" /> : <Mail className="w-5 h-5 mr-2" />}
                  {isInterested ? "I'm Contributing!" : "Accept & Contribute"}
                </Button>
                {user && user.uid === post.authorId && !post.projectId && (
                  <Button 
                   onClick={(e) => { e.stopPropagation(); handlePromoteToProject(); }}
                   disabled={isPromoting}
                   variant="outline"
                   className="h-12 px-6 rounded-xl font-bold border-blue-200 text-blue-600 hover:bg-blue-50"
                  >
                    {isPromoting ? "Promoting..." : "Promote to Projects"}
                  </Button>
                )}
                {post.projectId && (
                   <div className="flex-1 text-center py-2 px-4 rounded-xl bg-green-100 text-green-700 font-bold text-sm">
                      Moved to Projects
                   </div>
                )}
              </div>
              {interestCount > 0 && (
                <div className="pt-2 text-center">
                  <span className="text-xs font-bold text-blue-800 bg-blue-100/50 px-3 py-1 rounded-full">
                    {interestCount} developer{interestCount > 1 ? "s" : ""} registered interest
                  </span>
                </div>
              )}
            </div>
          )}
          {quotedPost && (
            <div className="mt-3 border border-gray-200 rounded-2xl p-3 hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center text-sm mb-1">
                <Avatar className="w-5 h-5 mr-2">
                  <AvatarFallback className="bg-gray-200 text-gray-700 font-bold text-[10px]">
                    {quotedPost.authorId?.substring(0, 2).toUpperCase() || "US"}
                  </AvatarFallback>
                </Avatar>
                <span className="font-bold text-gray-900 hover:underline truncate mr-1">
                  {quotedPost.authorId?.substring(0, 8) || "Developer"}
                </span>
                <span className="text-gray-500 truncate mr-1">
                  @{quotedPost.authorId?.substring(0, 6).toLowerCase() || "dev"}
                </span>
                <span className="text-gray-500 mr-1">·</span>
                <span className="text-gray-500 hover:underline shrink-0 text-[13px]">
                  {quotedPost.createdAt
                    ? formatDistanceToNow(quotedPost.createdAt, { addSuffix: false })
                    : ""}
                </span>
              </div>
              <p className="text-[15px] text-gray-900 whitespace-pre-wrap leading-relaxed">
                {quotedPost.content}
              </p>
            </div>
          )}
          <div className="mt-3 flex items-center justify-between max-w-md text-gray-500">
            <button className="flex items-center group text-sm" onClick={(e) => { e.stopPropagation(); setIsReplyDialogOpen(true); }}>
              <div className="p-2 -ml-2 rounded-full group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                <MessageCircle className="w-[18px] h-[18px]" />
              </div>
              <span className="group-hover:text-blue-500 px-1 text-[13px]">{repliesCount > 0 ? repliesCount : ""}</span>
            </button>
            <div onClick={(e) => e.stopPropagation()}>
              <Dialog open={isReplyDialogOpen} onOpenChange={setIsReplyDialogOpen}>
                <DialogContent className="sm:max-w-[500px] p-0 gap-0">
                  <DialogTitle className="sr-only">Reply to Post</DialogTitle>
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <DialogTitle className="text-lg font-bold">Reply</DialogTitle>
                    <DialogClose className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </DialogClose>
                  </div>
                  <div className="p-4 flex gap-4">
                    <Avatar className="w-10 h-10 mt-1 flex-shrink-0">
                      <AvatarFallback className="bg-blue-100 text-blue-700 font-bold text-sm">
                        {user?.email?.substring(0, 2).toUpperCase() || "ME"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <Textarea
                        placeholder="Post your reply"
                        className="resize-none border-0 focus-visible:ring-0 px-0 py-2 shadow-none min-h-[80px] text-lg bg-transparent"
                        value={replyContent}
                        rows={3}
                        onChange={(e) => setReplyContent(e.target.value)}
                      />
                      <div className="flex justify-between items-center mt-2 border-t border-gray-100 pt-3 text-blue-500">
                        <div className="flex space-x-1">
                          <button className="p-2 hover:bg-blue-50 rounded-full transition-colors"><ImageIcon className="w-5 h-5" /></button>
                          <button className="p-2 hover:bg-blue-50 rounded-full transition-colors hidden sm:block"><Film className="w-5 h-5" /></button>
                          <button className="p-2 hover:bg-blue-50 rounded-full transition-colors"><Smile className="w-5 h-5" /></button>
                        </div>
                        <Button
                          onClick={handleReply}
                          disabled={!replyContent.trim() || isReplying}
                          className="bg-blue-500 hover:bg-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 text-white font-bold rounded-full px-5 py-0 h-9 disabled:opacity-50 disabled:bg-blue-400"
                        >
                          Reply
                        </Button>
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            
            <div onClick={(e) => e.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger 
                  className={`flex items-center group text-sm ${isReposted ? "text-green-500" : ""}`}
                  disabled={isReposting || !user}
                >
                  <div className={`p-2 rounded-full transition-colors ${isReposted ? "" : "group-hover:bg-green-50 group-hover:text-green-500"}`}>
                    <Repeat2 className={`w-[18px] h-[18px] ${isReposted ? "stroke-current" : ""}`} />
                  </div>
                  <span className={`px-1 text-[13px] ${isReposted ? "" : "group-hover:text-green-500"}`}>
                    {repostsCount > 0 ? repostsCount : ""}
                  </span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onClick={handleRepost} className="font-bold text-[15px]">
                    <Repeat2 className="mr-2 h-4 w-4" />
                    <span>{isReposted ? "Undo Repost" : "Repost"}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setIsQuoteDialogOpen(true)} className="font-bold text-[15px]">
                    <MessageSquare className="mr-2 h-4 w-4" />
                    <span>Quote</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Dialog open={isQuoteDialogOpen} onOpenChange={setIsQuoteDialogOpen}>
                <DialogContent className="sm:max-w-[500px] p-0 gap-0">
                  <DialogTitle className="sr-only">Quote Post</DialogTitle>
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <DialogTitle className="text-lg font-bold">Quote Tweet</DialogTitle>
                    <DialogClose className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </DialogClose>
                  </div>
                  <div className="p-4 flex gap-4">
                    <Avatar className="w-10 h-10 mt-1 flex-shrink-0">
                      <AvatarFallback className="bg-blue-100 text-blue-700 font-bold text-sm">
                        {user?.email?.substring(0, 2).toUpperCase() || "ME"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <Textarea
                        placeholder="Add a comment...?"
                        className="resize-none border-0 focus-visible:ring-0 px-0 py-2 shadow-none min-h-[80px] text-lg bg-transparent"
                        value={quoteContent}
                        rows={3}
                        onChange={(e) => {
                          setQuoteContent(e.target.value);
                          e.target.style.height = 'auto';
                          e.target.style.height = e.target.scrollHeight + 'px';
                        }}
                      />
                      <div className="mt-2 border border-gray-200 rounded-2xl p-3 shrink-0">
                        <div className="flex items-center text-sm mb-1">
                          <Avatar className="w-5 h-5 mr-2">
                            <AvatarFallback className="bg-gray-200 text-gray-700 font-bold text-[10px]">
                              {post.authorId?.substring(0, 2).toUpperCase() || "US"}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-bold text-gray-900 truncate mr-1">
                            {post.authorId?.substring(0, 8) || "Developer"}
                          </span>
                          <span className="text-gray-500 truncate mr-1">
                            @{post.authorId?.substring(0, 6).toLowerCase() || "dev"}
                          </span>
                          <span className="text-gray-500 mr-1">·</span>
                          <span className="text-gray-500 text-[13px]">
                            {post.createdAt ? formatDistanceToNow(post.createdAt, { addSuffix: false }) : ""}
                          </span>
                        </div>
                        <p className="text-[15px] text-gray-900 whitespace-pre-wrap leading-relaxed line-clamp-3">
                          {post.content}
                        </p>
                      </div>
                      <div className="flex justify-between items-center pt-3 mt-2">
                        <div className="flex items-center space-x-2 text-blue-500">
                          <button className="p-2 hover:bg-blue-50 rounded-full transition-colors" title="Media">
                            <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><g><path d="M3 5.5C3 4.119 4.119 3 5.5 3h13C19.881 3 21 4.119 21 5.5v13c0 1.381-1.119 2.5-2.5 2.5h-13C4.119 21 3 19.881 3 18.5v-13zM5.5 5c-.276 0-.5.224-.5.5v9.086l3-3 3 3 5-5 3 3V5.5c0-.276-.224-.5-.5-.5h-13zM19 15.414l-3-3-5 5-3-3-3 3V18.5c0 .276.224.5.5.5h13c.276 0 .5-.224.5-.5v-3.086zM9.75 7C8.784 7 8 7.784 8 8.75s.784 1.75 1.75 1.75 1.75-.784 1.75-1.75S10.716 7 9.75 7z"></path></g></svg>
                          </button>
                        </div>
                        <Button
                          onClick={handleQuote}
                          disabled={!quoteContent.trim() || isQuoting}
                          className="bg-blue-500 hover:bg-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 text-white font-bold rounded-full px-5 py-0 h-9 disabled:opacity-50 disabled:bg-blue-400"
                        >
                          Post
                        </Button>
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <button 
              className={`flex items-center group text-sm ${isLiked ? "text-pink-600" : ""}`}
              onClick={(e) => { e.stopPropagation(); handleLike(); }}
              disabled={isLiking || !user}
            >
              <div className={`p-2 rounded-full transition-colors ${isLiked ? "" : "group-hover:bg-pink-50 group-hover:text-pink-600"}`}>
                <Heart className={`w-[18px] h-[18px] ${isLiked ? "fill-current" : ""}`} />
              </div>
              <span className={`px-1 text-[13px] ${isLiked ? "" : "group-hover:text-pink-600"}`}>
                {likesCount > 0 ? likesCount : ""}
              </span>
            </button>
            <button className="flex items-center group text-sm hidden sm:flex">
              <div className="p-2 rounded-full group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                <BarChart2 className="w-[18px] h-[18px]" />
              </div>
              <span className="group-hover:text-blue-500 px-1 text-[13px]">{viewsCount > 0 ? viewsCount : ""}</span>
            </button>

            <div className="flex space-x-1">
              <button 
                className={`flex items-center group text-sm ${isBookmarked ? "text-blue-500" : ""}`}
                onClick={(e) => { e.stopPropagation(); handleBookmark(); }}
                disabled={isBookmarking || !user}
              >
                <div className={`p-2 rounded-full transition-colors ${isBookmarked ? "" : "group-hover:bg-blue-50 group-hover:text-blue-500"}`}>
                  <Bookmark className={`w-[18px] h-[18px] ${isBookmarked ? "fill-current" : ""}`} />
                </div>
              </button>
              <button 
                className="flex items-center group text-sm"
                onClick={(e) => { e.stopPropagation(); handleShare(); }}
              >
                <div className="p-2 rounded-full group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                  <Share className="w-[18px] h-[18px]" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProjectsTab({ user }: any) {
  const [projects, setProjects] = useState<any[]>([]);
  const [proposals, setProposals] = useState<any[]>([]);
  const [projectView, setProjectView] = useState<"projects" | "proposals">("projects");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDesc, setProjectDesc] = useState("");
  const [focus, setFocus] = useState("wellbeing");
  const [filterFocus, setFilterFocus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  const [selectedProposal, setSelectedProposal] = useState<any | null>(null);
  const [communityPapers, setCommunityPapers] = useState<any[]>([]);
  const [communityDatasets, setCommunityDatasets] = useState<any[]>([]);
  const [isPaperDialogOpen, setIsPaperDialogOpen] = useState(false);
  const [isDatasetDialogOpen, setIsDatasetDialogOpen] = useState(false);
  
  // Paper Form State
  const [paperTitle, setPaperTitle] = useState("");
  const [paperUrl, setPaperUrl] = useState("");
  const [paperSummary, setPaperSummary] = useState("");
  const [paperContent, setPaperContent] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  
  // Dataset Form State
  const [datasetTitle, setDatasetTitle] = useState("");
  const [datasetUrl, setDatasetUrl] = useState("");
  const [datasetDesc, setDatasetDesc] = useState("");
  const [datasetContent, setDatasetContent] = useState("");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'paper' | 'dataset') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      let content = "";
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      
      if (isPdf) {
        try {
          const formData = new FormData();
          formData.append('file', file);
          
          const response = await fetch('/api/extract-pdf', {
            method: 'POST',
            body: formData,
          });
          
          if (!response.ok) {
            throw new Error("Failed to extract text from PDF");
          }
          
          const data = await response.json();
          content = data.text;
          
          if (!content || !content.trim()) {
            throw new Error("No text found in PDF");
          }
        } catch (pdfError) {
          console.error("PDF extraction error:", pdfError);
          // Fallback to text reading only if it's NOT a PDF
          if (!isPdf) {
            content = await file.text();
          } else {
             content = "Extraction failed. The PDF might be image-based or encrypted.";
          }
        }
      } else {
        content = await file.text();
      }

      if (type === 'paper') {
        setPaperContent(content);
        if (!paperTitle) setPaperTitle(file.name.replace(/\.[^/.]+$/, ""));
      } else {
        setDatasetContent(content);
        if (!datasetTitle) setDatasetTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
      setIsUploading(false);
    } catch (error) {
      console.error("File upload error:", error);
      setIsUploading(false);
    }
  };

  useEffect(() => {
    const q = query(
      collection(db, "papers"),
      orderBy("createdAt", "desc"),
      limit(10)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCommunityPapers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, "papers"));
    return unsubscribe;
  }, []);

  useEffect(() => {
    const q = query(
      collection(db, "datasets"),
      orderBy("createdAt", "desc"),
      limit(10)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCommunityDatasets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, "datasets"));
    return unsubscribe;
  }, []);

  const handleAddPaper = async () => {
    if (!paperTitle.trim() || !user) return;
    try {
      await setDoc(doc(collection(db, "papers")), {
        title: paperTitle,
        url: paperUrl || "Uploaded File",
        summary: paperSummary,
        content: paperContent?.substring(0, 500000) || "",
        addedBy: user.uid,
        createdAt: Date.now()
      });
      setIsPaperDialogOpen(false);
      setPaperTitle("");
      setPaperUrl("");
      setPaperSummary("");
      setPaperContent("");
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, "papers");
    }
  };

  const handleAddDataset = async () => {
    if (!datasetTitle.trim() || !user) return;
    try {
      await setDoc(doc(collection(db, "datasets")), {
        title: datasetTitle,
        url: datasetUrl || "Uploaded File",
        description: datasetDesc,
        content: datasetContent?.substring(0, 500000) || "",
        addedBy: user.uid,
        createdAt: Date.now()
      });
      setIsDatasetDialogOpen(false);
      setDatasetTitle("");
      setDatasetUrl("");
      setDatasetDesc("");
      setDatasetContent("");
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, "datasets");
    }
  };

  useEffect(() => {
    const q = query(
      collection(db, "projects"),
      where("createdAt", ">", 0),
      orderBy("createdAt", "desc"),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setProjects(
          snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, "projects"),
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    const q = query(
      collection(db, "posts"),
      where("type", "==", "proposal"),
      orderBy("createdAt", "desc"),
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const proposalsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProposals(proposalsData);
    });

    return () => unsubscribe();
  }, []);

  const handleCreateProject = async () => {
    if (!projectName.trim() || !projectDesc.trim() || !user) return;
    try {
      const pRef = doc(collection(db, "projects"));
      await setDoc(pRef, {
        name: projectName,
        description: projectDesc,
        ownerId: user.uid,
        status: "idea",
        focus: focus,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      setIsDialogOpen(false);
      setProjectName("");
      setProjectDesc("");
      setFocus("wellbeing");
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, "projects");
    }
  };

  const filteredProjects = projects.filter((p) => {
    const matchesFocus = filterFocus === "all" || p.focus === filterFocus;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      p.name?.toLowerCase().includes(searchLower) ||
      p.description?.toLowerCase().includes(searchLower);
    return matchesFocus && matchesSearch;
  });

  if (selectedProject) {
    return (
      <ProjectDetailComponent
        project={selectedProject}
        user={user}
        onBack={() => setSelectedProject(null)}
      />
    );
  }

  return (
    <>
      <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Project Lab</h2>
          <p className="text-sm text-gray-500">
            Build solutions for world problems with the Google Ecosystem.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Tabs value={projectView} onValueChange={(v: any) => setProjectView(v)} className="bg-gray-100 p-1 rounded-xl hidden sm:flex">
            <TabsList className="bg-transparent gap-1">
              <TabsTrigger value="projects" className="rounded-lg font-bold text-xs data-[state=active]:bg-white data-[state=active]:shadow-sm">Active Projects</TabsTrigger>
              <TabsTrigger value="proposals" className="rounded-lg font-bold text-xs data-[state=active]:bg-white data-[state=active]:shadow-sm">Proposals</TabsTrigger>
            </TabsList>
          </Tabs>

          {user && (
              <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger className={cn("inline-flex shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-background h-8 gap-1.5 px-2.5 text-sm font-medium transition-all hover:bg-muted hover:text-foreground outline-none")}>
                    <PlusCircle className="w-4 h-4 mr-2" /> Add Resource
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                     <DropdownMenuItem onClick={() => setIsPaperDialogOpen(true)}>
                       <FileText className="w-4 h-4 mr-2" /> New Paper
                     </DropdownMenuItem>
                     <DropdownMenuItem onClick={() => setIsDatasetDialogOpen(true)}>
                       <Database className="w-4 h-4 mr-2" /> New Dataset
                     </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-black text-white hover:bg-gray-800">
                      <PlusCircle className="w-4 h-4 mr-2" /> New Project
                    </Button>
                  </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogTitle className="sr-only">New Project Form</DialogTitle>
                <DialogHeader>
                  <DialogTitle>Propose a Project</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Project Name</label>
                    <Input
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="e.g., CleanWater Tracker"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Description & Needs
                    </label>
                    <Textarea
                      value={projectDesc}
                      onChange={(e) => setProjectDesc(e.target.value)}
                      placeholder="Describe the stack, the mission, and what contributors you need..."
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Domain</label>
                    <div className="flex gap-2">
                      <Button
                        variant={focus === "wellbeing" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFocus("wellbeing")}
                      >
                        Human Wellbeing
                      </Button>
                      <Button
                        variant={focus === "environment" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFocus("environment")}
                      >
                        Environment
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button
                    onClick={handleCreateProject}
                    disabled={!projectName || !projectDesc}
                  >
                    Create Project
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={isPaperDialogOpen} onOpenChange={setIsPaperDialogOpen}>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add Research Paper</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-4">
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-black transition-all cursor-pointer relative">
                      <input 
                        type="file" 
                        accept=".txt,.md,.pdf,.json" 
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        onChange={(e) => handleFileUpload(e, 'paper')}
                      />
                      <FileText className="w-10 h-10 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm font-bold text-gray-900">{isUploading ? "Uploading..." : "Click to upload paper (.txt, .md, .json)"}</p>
                      <p className="text-[10px] text-gray-500 mt-1">PDF support via text extraction</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Title</label>
                    <Input value={paperTitle} onChange={(e) => setPaperTitle(e.target.value)} placeholder="Paper Title..." />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">External URL (Optional)</label>
                    <Input value={paperUrl} onChange={(e) => setPaperUrl(e.target.value)} placeholder="arXiv / PDF link..." />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Summary (Optional)</label>
                    <Textarea value={paperSummary} onChange={(e) => setPaperSummary(e.target.value)} placeholder="Short summary..." />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button onClick={handleAddPaper} disabled={!paperTitle || isUploading}>Add Paper</Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Manual Dataset Dialog */}
            <Dialog open={isDatasetDialogOpen} onOpenChange={setIsDatasetDialogOpen}>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add Dataset</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-4">
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-black transition-all cursor-pointer relative">
                      <input 
                        type="file" 
                        accept=".txt,.csv,.json" 
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        onChange={(e) => handleFileUpload(e, 'dataset')}
                      />
                      <Database className="w-10 h-10 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm font-bold text-gray-900">{isUploading ? "Uploading..." : "Click to upload dataset (.csv, .json, .txt)"}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Title</label>
                    <Input value={datasetTitle} onChange={(e) => setDatasetTitle(e.target.value)} placeholder="Dataset Title..." />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">External URL (Optional)</label>
                    <Input value={datasetUrl} onChange={(e) => setDatasetUrl(e.target.value)} placeholder="Kaggle / Portal link..." />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Description (Optional)</label>
                    <Textarea value={datasetDesc} onChange={(e) => setDatasetDesc(e.target.value)} placeholder="What's in this dataset?" />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button onClick={handleAddDataset} disabled={!datasetTitle || isUploading}>Add Dataset</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:hidden">
         <Tabs value={projectView} onValueChange={(v: any) => setProjectView(v)} className="bg-gray-100 p-1 rounded-xl">
            <TabsList className="bg-transparent gap-1 w-full flex">
              <TabsTrigger value="projects" className="rounded-lg font-bold text-xs flex-1 data-[state=active]:bg-white data-[state=active]:shadow-sm">Active Projects</TabsTrigger>
              <TabsTrigger value="proposals" className="rounded-lg font-bold text-xs flex-1 data-[state=active]:bg-white data-[state=active]:shadow-sm">Proposals</TabsTrigger>
            </TabsList>
          </Tabs>
      </div>

      {/* Community Resouce Stacks */}
      {(communityPapers.length > 0 || communityDatasets.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 border-y border-gray-100 mb-6">
           {communityPapers.length > 0 && (
             <div className="space-y-3">
               <div className="flex items-center gap-2 px-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <h3 className="text-xs font-black uppercase tracking-widest text-blue-900">Community Papers</h3>
               </div>
               <div className="flex gap-3 overflow-x-auto pb-2 px-2 scrollbar-hide">
                 {communityPapers.map(paper => (
                   <a 
                    key={paper.id} 
                    href={paper.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="min-w-[200px] p-3 bg-white border border-gray-100 rounded-xl shadow-sm hover:border-blue-200 transition-all flex flex-col justify-between"
                  >
                     <p className="text-xs font-bold line-clamp-2 text-gray-900">{paper.title}</p>
                     <span className="text-[10px] text-blue-600 font-medium">Research Paper</span>
                   </a>
                 ))}
               </div>
             </div>
           )}

           {communityDatasets.length > 0 && (
             <div className="space-y-3">
               <div className="flex items-center gap-2 px-2">
                  <Database className="w-4 h-4 text-green-600" />
                  <h3 className="text-xs font-black uppercase tracking-widest text-green-900">Community Datasets</h3>
               </div>
               <div className="flex gap-3 overflow-x-auto pb-2 px-2 scrollbar-hide">
                 {communityDatasets.map(dataset => (
                   <a 
                    key={dataset.id} 
                    href={dataset.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="min-w-[200px] p-3 bg-white border border-gray-100 rounded-xl shadow-sm hover:border-green-200 transition-all flex flex-col justify-between"
                  >
                     <p className="text-xs font-bold line-clamp-2 text-gray-900">{dataset.title}</p>
                     <span className="text-[10px] text-green-600 font-medium">Dataset</span>
                   </a>
                 ))}
               </div>
             </div>
           )}
        </div>
      )}

      {projectView === "projects" ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Search projects..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2 shrink-0">
              <Button
                variant={filterFocus === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterFocus("all")}
              >
                All Domains
              </Button>
              <Button
                variant={filterFocus === "wellbeing" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterFocus("wellbeing")}
              >
                Human Wellbeing
              </Button>
              <Button
                variant={filterFocus === "environment" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterFocus("environment")}
              >
                Environment
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                user={user}
                onClick={() => setSelectedProject(project)}
              />
            ))}
            {projects.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-500 bg-white border rounded-lg border-dashed">
                No projects found. Propose the first one!
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {proposals.map((proposal) => (
                <div key={proposal.id} className="bg-white border-2 border-blue-50 rounded-[2rem] overflow-hidden p-6 shadow-sm hover:shadow-md transition-all flex flex-col h-full">
                   <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                         <Rocket className="w-5 h-5 text-blue-600" />
                         <span className="text-[10px] font-black uppercase tracking-widest text-blue-900">Community Stand</span>
                      </div>
                      <Badge className="bg-blue-100 text-blue-700 border-0 font-bold px-2 py-0">Draft</Badge>
                   </div>
                   <h3 className="text-lg font-black text-gray-900 leading-tight mb-2 line-clamp-2">
                     {proposal.proposalData?.problem}
                   </h3>
                   <p className="text-sm text-gray-500 line-clamp-3 mb-6 flex-1">
                     {proposal.proposalData?.solution}
                   </p>
                   <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-bold text-gray-600">{proposal.interestCount || 0} interested</span>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="rounded-full border-blue-100 text-blue-600 hover:bg-blue-50 font-bold"
                        onClick={() => setSelectedProposal(proposal)}
                      >
                        Learn More
                      </Button>
                   </div>
                </div>
              ))}
              {proposals.length === 0 && (
                <div className="col-span-full text-center py-12 text-gray-500 bg-white border rounded-lg border-dashed">
                  No community proposals found. Start one on the feed!
                </div>
              )}
           </div>
        </div>
      )}
    </div>

    {/* Proposal Detail Dialog */}
    <Dialog open={!!selectedProposal} onOpenChange={(open) => !open && setSelectedProposal(null)}>
      <DialogContent className="sm:max-w-[600px] rounded-[2rem] p-0 overflow-hidden border-0 shadow-2xl">
        <DialogTitle className="sr-only">Project Proposal Details</DialogTitle>
        {selectedProposal && (
          <div className="flex flex-col">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                   <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
                     <Rocket className="w-6 h-6 text-white" />
                   </div>
                   <div>
                     <h3 className="text-sm font-black uppercase tracking-widest text-blue-100">Community Stand</h3>
                     <DialogTitle className="text-2xl font-black leading-tight">Project Proposal</DialogTitle>
                   </div>
                </div>
                <Badge className="bg-white/20 text-white border-white/30 font-bold px-3 py-1 backdrop-blur-sm">Call for Contributors</Badge>
              </div>

              <div className="space-y-6">
                <div>
                   <h4 className="text-xs font-bold text-blue-200 uppercase tracking-wider mb-2 flex items-center gap-2">
                     <ShieldCheck className="w-4 h-4" /> The World Problem
                   </h4>
                   <p className="text-lg font-bold text-white leading-snug">{selectedProposal.proposalData?.problem}</p>
                </div>
              </div>
            </div>

            <div className="p-8 space-y-8 bg-white">
              <div>
                 <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                   <Cpu className="w-4 h-4" /> Proposed Solution & Prototype
                 </h4>
                 <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100 italic text-gray-700 leading-relaxed">
                   &quot;{selectedProposal.proposalData?.solution}&quot;
                 </div>
              </div>

              {selectedProposal.proposalData?.prototypeUrl && (
                 <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-3">
                       <PlusCircle className="w-5 h-5 text-gray-400" />
                       <span className="text-sm font-bold text-gray-600">Prototype Repository</span>
                    </div>
                    <a 
                      href={selectedProposal.proposalData.prototypeUrl} 
                      target="_blank" 
                      className="text-xs font-black text-blue-600 hover:underline uppercase tracking-widest"
                    >
                      View Source
                    </a>
                 </div>
              )}

              <div className="flex items-center justify-between px-2">
                 <div className="flex items-center gap-3">
                   <div className="flex -space-x-2">
                      {[1,2,3].map(i => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-600">
                           {String.fromCharCode(64 + i)}
                        </div>
                      ))}
                   </div>
                   <p className="text-xs font-bold text-gray-500">
                     <span className="text-blue-600">{selectedProposal.interestCount || 0}</span> people interested in contributing
                   </p>
                 </div>
                 <Badge variant="outline" className="text-[10px] font-bold py-1 bg-gray-50">Draft Phase</Badge>
              </div>
              
              <div className="pt-4 flex gap-4">
                 <Button 
                  onClick={(e) => {
                    e.stopPropagation();
                    const el = document.getElementById(`post-${selectedProposal.id}`);
                    if (el) {
                       el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                       setSelectedProposal(null);
                    } else {
                       alert("Find this stand in the main feed to join!");
                    }
                  }}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black h-14 rounded-2xl shadow-lg border-b-4 border-blue-800 active:border-b-0 active:translate-y-1 transition-all"
                 >
                    Find in Feed & Join
                 </Button>
                 <DialogClose asChild>
                    <Button variant="outline" className="h-14 px-8 rounded-2xl font-bold border-gray-200">
                      Close
                    </Button>
                 </DialogClose>
              </div>
              <p className="text-[10px] text-center text-gray-400 font-medium">To join this project, please find the original post in the feed and click &quot;Accept &amp; Contribute&quot;</p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
}

function ProjectCard({
  project,
  user,
  onClick,
}: {
  project: any;
  user: any;
  onClick: () => void;
}) {
  return (
    <div
      className="bg-white rounded-xl border border-gray-200 overflow-hidden cursor-pointer hover:border-black hover:shadow-md transition-all group flex flex-col"
      onClick={onClick}
    >
      <div className="p-5 flex-1 space-y-4">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <h3 className="text-xl font-bold tracking-tight text-gray-900 group-hover:underline decoration-2 underline-offset-4">
              {project.name}
            </h3>
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="text-[10px] uppercase font-bold tracking-wider text-gray-600 bg-gray-50"
              >
                {project.status}
              </Badge>
              <Badge
                className={`text-[10px] uppercase font-bold tracking-wider border-none ${project.focus === "environment" ? "bg-green-100/80 text-green-800" : "bg-blue-100/80 text-blue-800"}`}
              >
                {project.focus}
              </Badge>
            </div>
          </div>
        </div>

        <p className="text-sm text-gray-600 whitespace-pre-wrap line-clamp-3 leading-relaxed">
          {project.description}
        </p>

        <div className="space-y-1.5 pt-2">
          <div className="flex justify-between text-[11px] uppercase font-bold tracking-wider text-gray-400">
            <span>Progress</span>
            <span className="text-gray-900">{project.status}</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-black h-1.5 transition-all duration-500 ease-out"
              style={{
                width:
                  project.status === "completed"
                    ? "100%"
                    : project.status === "development"
                      ? "75%"
                      : project.status === "prototyping"
                        ? "50%"
                        : "25%",
              }}
            ></div>
          </div>
        </div>
      </div>
      <div className="bg-gray-50 px-5 flex justify-between items-center border-t border-gray-100 py-3">
        <span className="text-xs text-gray-500 font-medium tracking-wide">
          Updated {formatDistanceToNow(project.updatedAt || project.createdAt)}{" "}
          ago
        </span>
        <Button
          size="sm"
          className="h-8 text-xs font-semibold bg-black text-white hover:bg-gray-800"
        >
          View Details &rarr;
        </Button>
      </div>
    </div>
  );
}

function ProjectDetailComponent({
  project,
  user,
  onBack,
}: {
  project: any;
  user: any;
  onBack: () => void;
}) {
  const [collaborators, setCollaborators] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [discussions, setDiscussions] = useState<any[]>([]);
  const [newDiscussion, setNewDiscussion] = useState("");
  const [isPostingDiscussion, setIsPostingDiscussion] = useState(false);
  const [newCollaboratorId, setNewCollaboratorId] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusToConfirm, setStatusToConfirm] = useState<string | null>(null);
  const [newUpdateMessage, setNewUpdateMessage] = useState("");
  const [isPostingUpdate, setIsPostingUpdate] = useState(false);
  const [hasRequested, setHasRequested] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const [collaborationRequests, setCollaborationRequests] = useState<any[]>([]);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [editedDescription, setEditedDescription] = useState(
    project.description,
  );
  const [isUpdatingDescription, setIsUpdatingDescription] = useState(false);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("");
  const [isPostingMilestone, setIsPostingMilestone] = useState(false);

  // Papers & Datasets State
  const [projectPapers, setProjectPapers] = useState<any[]>([]);
  const [projectDatasets, setProjectDatasets] = useState<any[]>([]);
  const [isRecommending, setIsRecommending] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState<any[]>([]);
  const [activeResType, setActiveResType] = useState<'paper' | 'dataset' | null>(null);

  // Manual Resource State
  const [isAddingPaper, setIsAddingPaper] = useState(false);
  const [isAddingDataset, setIsAddingDataset] = useState(false);
  const [resTitle, setResTitle] = useState("");
  const [resUrl, setResUrl] = useState("");
  const [resDesc, setResDesc] = useState("");
  const [resContent, setResContent] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'paper' | 'dataset') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      let content = "";
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

      if (isPdf) {
        try {
          const formData = new FormData();
          formData.append('file', file);
          
          const response = await fetch('/api/extract-pdf', {
            method: 'POST',
            body: formData,
          });
          
          if (!response.ok) {
            throw new Error("Failed to extract text from PDF");
          }
          
          const data = await response.json();
          content = data.text;
          
          if (!content || !content.trim()) {
            throw new Error("No text found in PDF");
          }
        } catch (pdfError) {
          console.error("PDF extraction error:", pdfError);
          if (!isPdf) {
            content = await file.text();
          } else {
            content = "Extraction failed. The PDF might be image-based or encrypted.";
          }
        }
      } else {
        content = await file.text();
      }

      setResContent(content);
      if (!resTitle) setResTitle(file.name.replace(/\.[^/.]+$/, ""));
      setIsUploading(false);
    } catch (error) {
      console.error("File upload error:", error);
      setIsUploading(false);
    }
  };

  useEffect(() => {
    const q = query(
      collection(db, "papers"),
      where("projectId", "==", project.id),
      orderBy("createdAt", "desc")
    );
    return onSnapshot(q, (snapshot) => {
      setProjectPapers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, "papers"));
  }, [project.id]);

  useEffect(() => {
    const q = query(
      collection(db, "datasets"),
      where("projectId", "==", project.id),
      orderBy("createdAt", "desc")
    );
    return onSnapshot(q, (snapshot) => {
      setProjectDatasets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, "datasets"));
  }, [project.id]);

  const handleGetAiRecommendations = async (type: 'paper' | 'dataset') => {
    setIsRecommending(true);
    setActiveResType(type);
    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: project.name, 
          description: project.description,
          type 
        })
      });
      const data = await res.json();
      if (data.recommendations) {
        setAiRecommendations(data.recommendations);
      }
    } catch (error) {
      console.error("Failed to fetch AI recommendations", error);
    } finally {
      setIsRecommending(false);
    }
  };

  const handleManualAddResource = async (type: 'paper' | 'dataset') => {
    if (!resTitle.trim() || !user) return;
    try {
      const coll = type === 'paper' ? 'papers' : 'datasets';
      await setDoc(doc(collection(db, coll)), {
        title: resTitle,
        url: resUrl || "Uploaded File",
        [type === 'paper' ? 'summary' : 'description']: resDesc,
        content: resContent?.substring(0, 500000) || "",
        projectId: project.id,
        addedBy: user.uid,
        createdAt: Date.now()
      });
      setResTitle("");
      setResUrl("");
      setResDesc("");
      setResContent("");
      setIsAddingPaper(false);
      setIsAddingDataset(false);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `projects/${project.id}/${type}s`);
    }
  };

  const handleAcceptRecommendation = async (rec: any) => {
    if (!user || !activeResType) return;
    try {
      const coll = activeResType === 'paper' ? 'papers' : 'datasets';
      await setDoc(doc(collection(db, coll)), {
        ...rec,
        projectId: project.id,
        addedBy: user.uid,
        createdAt: Date.now(),
        isAiGenerated: true
      });
      setAiRecommendations(prev => prev.filter(r => r.url !== rec.url));
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `projects/${project.id}/resources`);
    }
  };

  // Assignment State
  const [isAssigning, setIsAssigning] = useState(false);
  const [assignmentUserId, setAssignmentUserId] = useState("");
  const [assignmentRole, setAssignmentRole] = useState("");
  const [assignmentTimeline, setAssignmentTimeline] = useState("");

  // Notebook Analysis State
  const [selectedAnalysisSource, setSelectedAnalysisSource] = useState<any | null>(null);
  const [analysisTab, setAnalysisTab] = useState<'analysis' | 'source'>('analysis');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);

  const startAnalysis = async (source: any, type: 'paper' | 'dataset') => {
    if (!source.content && !source.summary && !source.description) {
      alert("This resource has no content to analyze.");
      return;
    }
    setSelectedAnalysisSource({ ...source, type });
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: source.title,
          content: source.content || source.summary || source.description,
          type
        })
      });
      const data = await res.json();
      setAnalysisResult(data);
    } catch (error) {
       console.error("Analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const ARCHITECTURE_DEFAULTS = {
    database: "Firestore",
    auth: "Firebase Auth",
    ai: "Gemini API (AI Studio)",
    hosting: "Cloud Run"
  };

  const handleUpdateArchitecture = async (field: string, value: string) => {
    if (!isAdmin) return;
    try {
      const currentArch = project.googleArchitecture || ARCHITECTURE_DEFAULTS;
      await updateDoc(doc(db, "projects", project.id), {
        googleArchitecture: {
          ...currentArch,
          [field]: value
        },
        updatedAt: Date.now()
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `projects/${project.id}`);
    }
  };

  const handleAssignDeveloper = async () => {
    if (!isAdmin || !assignmentUserId.trim() || !assignmentRole.trim()) return;
    setIsAssigning(true);
    try {
      // Fetch user to get their skills
      const userSnap = await getDoc(doc(db, "users", assignmentUserId.trim()));
      const userData = userSnap.exists() ? userSnap.data() : null;

      const currentDevs = project.assignedDevelopers || [];
      const updatedDevs = [
        ...currentDevs.filter((d: any) => d.userId !== assignmentUserId.trim()),
        {
          userId: assignmentUserId.trim(),
          displayName: userData?.displayName || "Developer",
          role: assignmentRole,
          timeline: assignmentTimeline || "TBD",
          skills: userData?.skills || []
        }
      ];

      await updateDoc(doc(db, "projects", project.id), {
        assignedDevelopers: updatedDevs,
        updatedAt: Date.now()
      });

      setAssignmentUserId("");
      setAssignmentRole("");
      setAssignmentTimeline("");
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `projects/${project.id}`);
    } finally {
      setIsAssigning(false);
    }
  };

  const handleRemoveDeveloper = async (userId: string) => {
    if (!isAdmin) return;
    try {
      const currentDevs = project.assignedDevelopers || [];
      const updatedDevs = currentDevs.filter((d: any) => d.userId !== userId);
      await updateDoc(doc(db, "projects", project.id), {
        assignedDevelopers: updatedDevs,
        updatedAt: Date.now()
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `projects/${project.id}`);
    }
  };

  useEffect(() => {
    setEditedDescription(project.description);
  }, [project.description]);

  const handleUpdateDescription = async () => {
    if (!isEditor || !editedDescription.trim()) return;
    setIsUpdatingDescription(true);
    try {
      await updateDoc(doc(db, "projects", project.id), {
        description: editedDescription.trim(),
        updatedAt: Date.now(),
      });
      setIsEditingDescription(false);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `projects/${project.id}`);
    } finally {
      setIsUpdatingDescription(false);
    }
  };

  const isOwner = user?.uid === project.ownerId;
  const currentUserRole = collaborators.find(
    (c) => c.userId === user?.uid,
  )?.role;
  const isAdmin = isOwner || currentUserRole === "admin";
  const isEditor = isAdmin || currentUserRole === "editor";

  useEffect(() => {
    if (!user || !isAdmin) return;
    const q = query(
      collection(db, "projects", project.id, "requests"),
      orderBy("createdAt", "desc"),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setCollaborationRequests(
          snapshot.docs
            .map((doc) => ({ id: doc.id, ...doc.data() }))
            .filter((r) => r.status === "pending"),
        );
      },
      (error) =>
        handleFirestoreError(
          error,
          OperationType.LIST,
          `projects/${project.id}/requests`,
        ),
    );
    return unsubscribe;
  }, [project.id, user, isAdmin]);

  const handleApproveRequest = async (request: any) => {
    const batch = writeBatch(db);
    try {
      const updateRef = doc(db, "projects", project.id, "requests", request.id);
      batch.update(updateRef, { status: "approved" });

      const memberRef = doc(
        db,
        "projects",
        project.id,
        "members",
        request.userId,
      );
      batch.set(memberRef, {
        userId: request.userId,
        role: "viewer",
        joinedAt: Date.now(),
      });

      const activityRef = doc(
        collection(db, "projects", project.id, "activity"),
      );
      batch.set(activityRef, {
        projectId: project.id,
        type: "member_added",
        message: `Approved collaboration request from User ${request.userId.substring(0, 5)}...`,
        userId: user.uid,
        createdAt: Date.now(),
      });

      const notificationRef = doc(collection(db, "users", request.userId, "notifications"));
      batch.set(notificationRef, {
        userId: request.userId,
        type: "collab_request_approved",
        message: `Your collaboration request for ${project.name} was approved.`,
        read: false,
        projectId: project.id,
        createdAt: Date.now(),
      });

      await batch.commit();
    } catch (e) {
      handleFirestoreError(
        e,
        OperationType.UPDATE,
        `projects/${project.id}/requests`,
      );
    }
  };

  const handleDeclineRequest = async (request: any) => {
    const batch = writeBatch(db);
    try {
      const updateRef = doc(db, "projects", project.id, "requests", request.id);
      batch.update(updateRef, { status: "declined" });

      const activityRef = doc(
        collection(db, "projects", project.id, "activity"),
      );
      batch.set(activityRef, {
        projectId: project.id,
        type: "member_declined",
        message: `Declined collaboration request from User ${request.userId.substring(0, 5)}...`,
        userId: user.uid,
        createdAt: Date.now(),
      });

      const notificationRef = doc(collection(db, "users", request.userId, "notifications"));
      batch.set(notificationRef, {
        userId: request.userId,
        type: "collab_request_declined",
        message: `Your collaboration request for ${project.name} was declined.`,
        read: false,
        projectId: project.id,
        createdAt: Date.now(),
      });

      await batch.commit();
    } catch (e) {
      handleFirestoreError(
        e,
        OperationType.UPDATE,
        `projects/${project.id}/requests`,
      );
    }
  };

  useEffect(() => {
    if (!user || isOwner) return;
    const fetchRequestStatus = async () => {
      try {
        const reqDocRef = doc(db, "projects", project.id, "requests", user.uid);
        const reqDoc = await getDoc(reqDocRef);
        setHasRequested(reqDoc.exists());
      } catch (e) {
        console.error(e);
      }
    };
    fetchRequestStatus();
  }, [project.id, user, isOwner]);

  const handleRequestCollaboration = async () => {
    if (!user || isRequesting) return;
    setIsRequesting(true);
    try {
      await setDoc(doc(db, "projects", project.id, "requests", user.uid), {
        userId: user.uid,
        status: "pending",
        createdAt: Date.now(),
      });
      setHasRequested(true);
    } catch (e) {
      handleFirestoreError(
        e,
        OperationType.CREATE,
        `projects/${project.id}/requests`,
      );
    } finally {
      setIsRequesting(false);
    }
  };

  useEffect(() => {
    const q = query(
      collection(db, "projects", project.id, "members"),
      orderBy("joinedAt", "desc"),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setCollaborators(
          snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
        );
      },
      (error) =>
        handleFirestoreError(
          error,
          OperationType.LIST,
          `projects/${project.id}/members`,
        ),
    );
    return unsubscribe;
  }, [project.id]);

  useEffect(() => {
    const q = query(
      collection(db, "projects", project.id, "activity"),
      orderBy("createdAt", "desc"),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setActivities(
          snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
        );
      },
      (error) =>
        handleFirestoreError(
          error,
          OperationType.LIST,
          `projects/${project.id}/activity`,
        ),
    );
    return unsubscribe;
  }, [project.id]);

  useEffect(() => {
    const q = query(
      collection(db, "projects", project.id, "discussions"),
      orderBy("createdAt", "desc"),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setDiscussions(
          snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
        );
      },
      (error) =>
        handleFirestoreError(
          error,
          OperationType.LIST,
          `projects/${project.id}/discussions`,
        ),
    );
    return unsubscribe;
  }, [project.id]);

  const handlePostDiscussion = async () => {
    if (!newDiscussion.trim() || !user) return;
    setIsPostingDiscussion(true);
    const batch = writeBatch(db);
    try {
      const discussionRef = doc(collection(db, "projects", project.id, "discussions"));
      batch.set(discussionRef, {
        projectId: project.id,
        content: newDiscussion.trim(),
        authorId: user.uid,
        createdAt: Date.now(),
      });

      // Notify collaborators
      collaborators.forEach((member) => {
        if (member.userId !== user.uid) {
          const notifRef = doc(collection(db, "users", member.userId, "notifications"));
          batch.set(notifRef, {
            userId: member.userId,
            type: "new_discussion",
            message: `New discussion posted in "${project.name}"`,
            read: false,
            projectId: project.id,
            createdAt: Date.now(),
          });
        }
      });

      await batch.commit();
      setNewDiscussion("");
    } catch (e) {
      handleFirestoreError(
        e,
        OperationType.CREATE,
        `projects/${project.id}/discussions`,
      );
    } finally {
      setIsPostingDiscussion(false);
    }
  };

  useEffect(() => {
    const q = query(
      collection(db, "projects", project.id, "milestones"),
      orderBy("createdAt", "asc"),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setMilestones(
          snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
        );
      },
      (error) =>
        handleFirestoreError(
          error,
          OperationType.LIST,
          `projects/${project.id}/milestones`,
        ),
    );
    return unsubscribe;
  }, [project.id]);

  const handlePostMilestone = async () => {
    if (!newMilestoneTitle.trim() || !user || !isEditor) return;
    setIsPostingMilestone(true);
    try {
      await setDoc(doc(collection(db, "projects", project.id, "milestones")), {
        title: newMilestoneTitle.trim(),
        completed: false,
        createdAt: Date.now(),
      });
      setNewMilestoneTitle("");
    } catch (e) {
      handleFirestoreError(
        e,
        OperationType.CREATE,
        `projects/${project.id}/milestones`,
      );
    } finally {
      setIsPostingMilestone(false);
    }
  };

  const handleToggleMilestone = async (milestone: any) => {
    if (!isEditor) return;
    try {
      await updateDoc(
        doc(db, "projects", project.id, "milestones", milestone.id),
        {
          completed: !milestone.completed,
        },
      );
    } catch (e) {
      handleFirestoreError(
        e,
        OperationType.UPDATE,
        `projects/${project.id}/milestones/${milestone.id}`,
      );
    }
  };

  const handlePostUpdate = async () => {
    if (!newUpdateMessage.trim() || !user || !isEditor) return;
    setIsPostingUpdate(true);
    try {
      await setDoc(doc(collection(db, "projects", project.id, "activity")), {
        projectId: project.id,
        type: "update",
        message: newUpdateMessage.trim(),
        userId: user.uid,
        createdAt: Date.now(),
      });
      setNewUpdateMessage("");
    } catch (e) {
      handleFirestoreError(
        e,
        OperationType.CREATE,
        `projects/${project.id}/activity`,
      );
    } finally {
      setIsPostingUpdate(false);
    }
  };

  const handleAddCollaborator = async () => {
    if (!newCollaboratorId.trim() || !user || !isAdmin) return;
    setIsAdding(true);
    try {
      const memberId = newCollaboratorId.trim();
      await setDoc(doc(db, "projects", project.id, "members", memberId), {
        userId: memberId,
        role: "viewer",
        joinedAt: Date.now(),
      });
      await setDoc(doc(collection(db, "projects", project.id, "activity")), {
        projectId: project.id,
        type: "member_added",
        message: `Added new contributor: User ${memberId.substring(0, 5)}...`,
        userId: user.uid,
        createdAt: Date.now(),
      });
      setNewCollaboratorId("");
    } catch (e) {
      handleFirestoreError(
        e,
        OperationType.CREATE,
        `projects/${project.id}/members`,
      );
    } finally {
      setIsAdding(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!user || !isEditor || !statusToConfirm) return;
    setIsUpdatingStatus(true);
    const batch = writeBatch(db);
    try {
      const projectRef = doc(db, "projects", project.id);
      batch.update(projectRef, {
        status: statusToConfirm,
        updatedAt: Date.now(),
      });
      
      const activityRef = doc(collection(db, "projects", project.id, "activity"));
      batch.set(activityRef, {
        projectId: project.id,
        type: "status_change",
        message: `Status updated to ${statusToConfirm}`,
        userId: user.uid,
        createdAt: Date.now(),
      });

      // Notify collaborators
      collaborators.forEach((member) => {
        if (member.userId !== user.uid) {
          const notifRef = doc(collection(db, "users", member.userId, "notifications"));
          batch.set(notifRef, {
            userId: member.userId,
            type: "project_status_changed",
            message: `Project "${project.name}" status changed to ${statusToConfirm}.`,
            read: false,
            projectId: project.id,
            createdAt: Date.now(),
          });
        }
      });
      
      await batch.commit();
      setStatusToConfirm(null);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `projects/${project.id}`);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleUpdateRole = async (collaboratorId: string, newRole: string) => {
    if (!isAdmin) return;
    try {
      await updateDoc(
        doc(db, "projects", project.id, "members", collaboratorId),
        {
          role: newRole,
        },
      );
    } catch (e) {
      handleFirestoreError(
        e,
        OperationType.UPDATE,
        `projects/${project.id}/members/${collaboratorId}`,
      );
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <Button
        variant="ghost"
        size="sm"
        onClick={onBack}
        className="text-gray-500 hover:text-gray-900 -ml-3 mb-2"
      >
        <ChevronLeft className="w-4 h-4 mr-1" />
        Back to Projects
      </Button>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="min-w-0 flex-1 pr-4">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 truncate">
            {project.name}
          </h2>
          <div className="flex flex-wrap items-center mt-3 gap-2">
            {isEditor ? (
              <DropdownMenu>
                <DropdownMenuTrigger disabled={isUpdatingStatus}>
                  <Badge
                    variant="outline"
                    className="text-xs px-2.5 py-0.5 uppercase font-bold tracking-wider cursor-pointer hover:bg-gray-100 border-gray-300"
                  >
                    {project.status}{" "}
                    <ChevronRight className="inline w-3 h-3 ml-1 rotate-90" />
                  </Badge>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => setStatusToConfirm("idea")}>
                    idea
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setStatusToConfirm("prototyping")}
                  >
                    prototyping
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setStatusToConfirm("development")}
                  >
                    development
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setStatusToConfirm("completed")}
                  >
                    completed
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Badge
                variant="outline"
                className="text-xs px-2.5 py-0.5 uppercase font-bold tracking-wider border-gray-300 text-gray-700"
              >
                {project.status}
              </Badge>
            )}
            <Badge
              className={`text-xs px-2.5 py-0.5 uppercase font-bold tracking-wider ${project.focus === "environment" ? "bg-green-100 text-green-800 hover:bg-green-100 border-transparent" : "bg-blue-100 text-blue-800 hover:bg-blue-100 border-transparent"}`}
            >
              {project.focus}
            </Badge>
            <span className="text-xs text-gray-500 font-medium ml-2">
              Started {formatDistanceToNow(project.createdAt)} ago
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!isOwner && (
            <Button
              className={
                hasRequested
                  ? "bg-gray-100 text-gray-600 border border-gray-200"
                  : "bg-black text-white hover:bg-gray-800"
              }
              onClick={handleRequestCollaboration}
              disabled={isRequesting || hasRequested}
            >
              {hasRequested ? "Request Sent" : "Request to Collaborate"}
            </Button>
          )}
        </div>
      </div>

      {/* Content Section */}
      <div className="mt-8">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="w-full justify-start rounded-none border-b border-gray-200 bg-transparent p-0 h-10 mb-8 flex overflow-x-auto shrink-0">
            <TabsTrigger
              value="overview"
              className="data-active:bg-transparent data-active:shadow-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-black data-[state=active]:text-black data-active:border-b-2 data-active:border-black data-active:text-black text-gray-500 rounded-none h-10 px-6 font-medium whitespace-nowrap"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="activity"
              className="data-active:bg-transparent data-active:shadow-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-black data-[state=active]:text-black data-active:border-b-2 data-active:border-black data-active:text-black text-gray-500 rounded-none h-10 px-6 font-medium whitespace-nowrap"
            >
              Discussions & Activity
            </TabsTrigger>
            <TabsTrigger
              value="architecture"
              className="font-black data-active:bg-transparent data-active:shadow-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-black data-[state=active]:text-black data-active:border-b-2 data-active:border-black data-active:text-black text-gray-500 rounded-none h-10 px-6 font-medium whitespace-nowrap"
            >
              Google Stack
            </TabsTrigger>
            <TabsTrigger
              value="papers"
              className="font-black data-active:bg-transparent data-active:shadow-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-black data-[state=active]:text-black data-active:border-b-2 data-active:border-black data-active:text-black text-gray-500 rounded-none h-10 px-6 font-medium whitespace-nowrap"
            >
              Papers
            </TabsTrigger>
            <TabsTrigger
              value="datasets"
              className="font-black data-active:bg-transparent data-active:shadow-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-black data-[state=active]:text-black data-active:border-b-2 data-active:border-black data-active:text-black text-gray-500 rounded-none h-10 px-6 font-medium whitespace-nowrap"
            >
               Datasets
            </TabsTrigger>
          </TabsList>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12 lg:gap-16">
            <div className="lg:col-span-2 min-w-0">
              <TabsContent
                value="overview"
                className="outline-none space-y-10 mt-0"
              >
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold tracking-tight">
                    About Project
                  </h3>
                  {isEditingDescription ? (
                    <div className="space-y-4">
                      <Textarea
                        value={editedDescription}
                        onChange={(e) => setEditedDescription(e.target.value)}
                        className="min-h-[150px] text-sm resize-y"
                        disabled={isUpdatingDescription}
                      />
                      <div className="flex justify-end space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setIsEditingDescription(false);
                            setEditedDescription(project.description);
                          }}
                          disabled={isUpdatingDescription}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={handleUpdateDescription}
                          disabled={
                            isUpdatingDescription || !editedDescription.trim()
                          }
                        >
                          {isUpdatingDescription ? "Saving..." : "Save Changes"}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="relative group p-4 bg-gray-50/50 rounded-xl border border-gray-100">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                        {project.description}
                      </p>
                      {isEditor && (
                        <Button
                          variant="default"
                          size="icon"
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 rounded-full shadow-sm"
                          onClick={() => setIsEditingDescription(true)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  )}
                </div>

                {/* Assigned Developers */}
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight">
                        Assigned Developers
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Developers contributing to building the world solution.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(project.assignedDevelopers || []).map((dev: any) => (
                      <div key={dev.userId} className="p-4 bg-white border border-gray-100 rounded-xl shadow-sm space-y-3 group relative">
                        {isAdmin && (
                          <button 
                            onClick={() => handleRemoveDeveloper(dev.userId)}
                            className="absolute top-2 right-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10 bg-blue-50 text-blue-600 font-bold">
                            {dev.displayName?.charAt(0)}
                          </Avatar>
                          <div>
                            <p className="font-bold text-sm text-gray-900">{dev.displayName}</p>
                            <p className="text-xs text-blue-600 font-bold uppercase tracking-widest">{dev.role}</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                           <div className="flex items-center gap-2 text-xs">
                             <span className="font-bold text-gray-500">Timeline:</span>
                             <span className="text-gray-900">{dev.timeline}</span>
                           </div>
                           <div className="flex flex-wrap gap-1">
                             {dev.skills?.map((s: string) => (
                               <Badge key={s} variant="outline" className="text-[10px] py-0 bg-gray-50">{s}</Badge>
                             ))}
                           </div>
                        </div>
                      </div>
                    ))}
                    {(project.assignedDevelopers || []).length === 0 && (
                      <div className="col-span-full py-8 text-center bg-gray-50 rounded-xl border border-dashed text-gray-400 text-sm">
                        No developers assigned yet. Promote a proposal to auto-assign contributors!
                      </div>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-xl space-y-4">
                       <h4 className="text-sm font-bold text-blue-900">Assign/Edit Developer</h4>
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">User ID</label>
                            <Input 
                              placeholder="UID" 
                              value={assignmentUserId} 
                              onChange={(e) => setAssignmentUserId(e.target.value)} 
                              className="h-8 text-xs" 
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Role</label>
                            <Input 
                              placeholder="e.g. Lead Designer" 
                              value={assignmentRole} 
                              onChange={(e) => setAssignmentRole(e.target.value)} 
                              className="h-8 text-xs" 
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Timeline</label>
                            <Input 
                              placeholder="e.g. 2 weeks" 
                              value={assignmentTimeline} 
                              onChange={(e) => setAssignmentTimeline(e.target.value)} 
                              className="h-8 text-xs" 
                            />
                          </div>
                          <div className="flex items-end">
                            <Button 
                              onClick={handleAssignDeveloper} 
                              disabled={isAssigning || !assignmentUserId || !assignmentRole} 
                              size="sm" 
                              className="w-full h-8 bg-blue-600 hover:bg-blue-700 font-bold"
                            >
                              {isAssigning ? "Assigning..." : "Assign Developer"}
                            </Button>
                          </div>
                       </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold tracking-tight">
                      Project Progress
                    </h3>
                    <Badge
                      variant="secondary"
                      className="capitalize px-3 py-1 bg-gray-100 text-gray-800 border-none"
                    >
                      {project.status}
                    </Badge>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3 border border-gray-200 overflow-hidden shadow-inner flex">
                    <div
                      className="bg-black h-3 transition-all duration-700 ease-in-out relative flex items-center justify-end"
                      style={{
                        width:
                          project.status === "completed"
                            ? "100%"
                            : project.status === "development"
                              ? "75%"
                              : project.status === "prototyping"
                                ? "50%"
                                : "25%",
                      }}
                    >
                      <div className="w-full h-full absolute inset-0 bg-white/20"></div>
                    </div>
                  </div>
                </div>

                {/* Milestones */}
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight">
                        Milestones
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Track key deliverables and objectives
                      </p>
                    </div>
                    {isEditor && (
                      <div className="flex items-center gap-2">
                        <Input
                          placeholder="Add new milestone..."
                          value={newMilestoneTitle}
                          onChange={(e) => setNewMilestoneTitle(e.target.value)}
                          className="w-64 h-9 text-sm"
                          onKeyDown={(e) =>
                            e.key === "Enter" && handlePostMilestone()
                          }
                        />
                        <Button
                          size="sm"
                          className="h-9 transition-colors"
                          onClick={handlePostMilestone}
                          disabled={
                            isPostingMilestone || !newMilestoneTitle.trim()
                          }
                        >
                          Add
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    {milestones.length === 0 ? (
                      <div className="text-center py-8 text-sm text-gray-500 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                        No milestones defined yet.
                      </div>
                    ) : (
                      <div className="border border-gray-100 rounded-xl divide-y divide-gray-100 overflow-hidden bg-white shadow-sm">
                        {milestones.map((m) => (
                          <div
                            key={m.id}
                            className="group flex items-center justify-between p-4 bg-white hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-center gap-4">
                              <button
                                onClick={() => handleToggleMilestone(m)}
                                disabled={!isEditor}
                                className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all flex-shrink-0 ${m.completed ? "bg-black border-black text-white" : "border-gray-300 bg-white hover:border-black"} ${!isEditor && "cursor-default opacity-50"}`}
                              >
                                {m.completed && (
                                  <svg
                                    width="12"
                                    height="12"
                                    viewBox="0 0 12 12"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <path
                                      d="M10 3L4.5 8.5L2 6"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                )}
                              </button>
                              <span
                                className={`text-sm font-medium transition-all ${m.completed ? "text-gray-400 line-through" : "text-gray-900"}`}
                              >
                                {m.title}
                              </span>
                            </div>
                            <span className="text-[11px] text-gray-400 font-medium tracking-wider uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                              {m.completed ? "Completed" : "Pending"}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent
                value="activity"
                className="outline-none space-y-8 mt-0"
              >
                {user && (
                  <div className="bg-white border rounded-xl shadow-sm p-4 hover:border-gray-300 transition-colors">
                    <Textarea
                      placeholder="Start a discussion, share an update, or ask a question..."
                      className="text-sm resize-none border-0 focus-visible:ring-0 shadow-none min-h-[60px] p-0"
                      rows={2}
                      value={newDiscussion}
                      onChange={(e) => setNewDiscussion(e.target.value)}
                      disabled={isPostingDiscussion}
                    />
                    <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100">
                      <span className="text-xs text-gray-400 font-medium tracking-wide uppercase">
                        Community
                      </span>
                      <div className="flex gap-2">
                        {isEditor && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 shadow-sm"
                            onClick={() => {
                              setNewUpdateMessage(newDiscussion);
                              handlePostUpdate();
                              setNewDiscussion("");
                            }}
                            disabled={
                              isPostingUpdate ||
                              !newDiscussion.trim() ||
                              isPostingDiscussion
                            }
                          >
                            Post as Update
                          </Button>
                        )}
                        <Button
                          size="sm"
                          className="h-8 shadow-sm bg-black text-white"
                          onClick={handlePostDiscussion}
                          disabled={
                            isPostingDiscussion || !newDiscussion.trim()
                          }
                        >
                          Post Discussion
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-8 pl-8 border-l-2 border-gray-100 ml-4 mt-6">
                  {[
                    ...activities,
                    ...discussions.map((d) => ({
                      ...d,
                      type: "discussion",
                      message: d.content,
                    })),
                  ]
                    .sort((a, b) => b.createdAt - a.createdAt)
                    .map((activity, index) => (
                      <div
                        key={activity.id}
                        className="relative flex items-start gap-4"
                      >
                        <div className="absolute -left-[53px] top-0 flex items-center justify-center w-8 h-8 rounded-full border-4 border-white bg-white text-gray-500 shadow-sm z-10 box-content">
                          {activity.type === "discussion" ? (
                            <MessageSquare className="w-4 h-4 text-purple-500" />
                          ) : activity.type === "update" ? (
                            <UserCircle className="w-4 h-4" />
                          ) : activity.type === "status_change" ? (
                            <FolderKanban className="w-4 h-4 text-blue-500" />
                          ) : (
                            <Users className="w-4 h-4 text-green-500" />
                          )}
                        </div>
                        <div
                          className={`flex-1 bg-white p-4 rounded-xl border shadow-sm hover:border-gray-300 transition-colors ${activity.type === "discussion" ? "border-purple-100" : ""}`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold text-sm text-gray-900 capitalize tracking-tight">
                              {activity.type.replace("_", " ")}{" "}
                              {activity.type === "discussion" && (
                                <span className="text-gray-500 font-normal text-xs ml-2">
                                  from User {activity.authorId?.substring(0, 5)}
                                  ...
                                </span>
                              )}
                            </span>
                            <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
                              {formatDistanceToNow(activity.createdAt)} ago
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                            {activity.message}
                          </p>
                        </div>
                      </div>
                    ))}
                  {activities.length === 0 && discussions.length === 0 && (
                    <div className="text-sm text-gray-500 font-medium">
                      No activity yet.
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="papers" className="mt-0 space-y-8 outline-none">
                 <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-black text-blue-900 flex items-center gap-2">
                        <FileText className="w-5 h-5" /> Research Papers
                      </h3>
                      <p className="text-sm text-gray-500">Essential reading for this project&apos;s mission. Click a paper to analyze.</p>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="rounded-full border-blue-100 text-blue-600 hover:bg-blue-50 font-bold"
                        onClick={() => handleGetAiRecommendations('paper')}
                        disabled={isRecommending}
                      >
                         <Sparkles className="w-4 h-4 mr-2" /> Find with Gemma
                      </Button>
                      <Button 
                        size="sm" 
                        className="rounded-full bg-blue-600 text-white hover:bg-blue-700 font-bold"
                        onClick={() => setIsAddingPaper(true)}
                      >
                         <PlusCircle className="w-4 h-4 mr-2" /> Add Paper
                      </Button>
                    </div>
                 </div>

                 {isRecommending && activeResType === 'paper' && (
                    <div className="p-12 text-center bg-blue-50/30 border border-blue-100 rounded-[2rem] space-y-4 animate-pulse">
                       <Sparkles className="w-8 h-8 text-blue-400 mx-auto animate-bounce" />
                       <p className="text-blue-900 font-black">Gemma is analyzing project goals to find relevant research...</p>
                    </div>
                 )}

                 {aiRecommendations.length > 0 && activeResType === 'paper' && (
                   <div className="space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-blue-600 px-2 tracking-widest flex items-center gap-2">
                        <Sparkles className="w-3 h-3" /> Gemma Recommendations
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {aiRecommendations.map((rec, i) => (
                           <div key={i} className="p-5 bg-gradient-to-br from-blue-50 to-white border-2 border-primary/20 rounded-[2rem] shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
                              <div className="space-y-2">
                                <h5 className="font-bold text-gray-900 leading-tight">{rec.title}</h5>
                                <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{rec.summary}</p>
                              </div>
                              <div className="flex items-center justify-between mt-6">
                                <a href={rec.url} target="_blank" className="text-xs font-bold text-blue-600 hover:underline">View Source</a>
                                <Button size="sm" variant="outline" className="rounded-full border-blue-200 text-blue-600 font-bold" onClick={() => handleAcceptRecommendation(rec)}>
                                  Accept & Analyze
                                </Button>
                              </div>
                           </div>
                        ))}
                      </div>
                   </div>
                 )}

                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projectPapers.map(paper => (
                       <div key={paper.id} onClick={() => startAnalysis(paper, 'paper')} className="group p-5 bg-white border border-gray-100 rounded-[2rem] shadow-sm hover:shadow-md hover:border-blue-400 transition-all flex flex-col justify-between relative cursor-pointer">
                          {paper.isAiGenerated && (
                             <div className="absolute top-0 right-0 p-3 bg-blue-50 rounded-bl-2xl">
                               <Sparkles className="w-3 h-3 text-blue-400" />
                             </div>
                          )}
                          <div className="space-y-3">
                             <h5 className="font-bold text-gray-900 leading-tight group-hover:text-blue-600 transition-colors">{paper.title}</h5>
                             {paper.summary && <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed font-medium">{paper.summary}</p>}
                          </div>
                          <div className="pt-6 border-t border-gray-50 mt-4 flex items-center justify-between">
                             <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-blue-600">
                               <Sparkles className="w-3 h-3" /> Start Analysis
                             </div>
                             <Badge variant="outline" className="text-[10px] bg-gray-50 uppercase tracking-tighter px-2 font-bold">{paper.isAiGenerated ? 'AI' : 'Team'}</Badge>
                          </div>
                       </div>
                    ))}
                    {projectPapers.length === 0 && !isRecommending && (
                      <div className="col-span-full py-12 text-center text-gray-400 border-2 border-dashed border-gray-100 rounded-[2rem]">
                        No papers found. Use Gemma to find one or upload your own.
                      </div>
                    )}
                 </div>
              </TabsContent>

              <TabsContent value="datasets" className="mt-0 space-y-8 outline-none">
                 <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-black text-green-900 flex items-center gap-2">
                        <Database className="w-5 h-5 text-green-600" /> Project Datasets
                      </h3>
                      <p className="text-sm text-gray-500">Data foundations for building environmental and health solutions.</p>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="rounded-full border-green-100 text-green-600 hover:bg-green-50 font-bold"
                        onClick={() => handleGetAiRecommendations('dataset')}
                        disabled={isRecommending}
                      >
                         <Sparkles className="w-4 h-4 mr-2" /> Find with Gemma
                      </Button>
                      <Button 
                        size="sm" 
                        className="rounded-full bg-green-600 text-white hover:bg-green-700 font-bold"
                        onClick={() => setIsAddingDataset(true)}
                      >
                         <PlusCircle className="w-4 h-4 mr-2" /> Add Dataset
                      </Button>
                    </div>
                 </div>

                 {isRecommending && activeResType === 'dataset' && (
                    <div className="p-12 text-center bg-green-50/30 border border-green-100 rounded-[2rem] space-y-4 animate-pulse">
                       <Sparkles className="w-8 h-8 text-green-400 mx-auto animate-bounce" />
                       <p className="text-green-900 font-black">Gemma is hunting for relevant datasets to fuel this project...</p>
                    </div>
                 )}

                 {aiRecommendations.length > 0 && activeResType === 'dataset' && (
                   <div className="space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-green-600 px-2 flex items-center gap-2">
                        <Sparkles className="w-3 h-3" /> Gemma Suggestions
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {aiRecommendations.map((rec, j) => (
                           <div key={j} className="p-5 bg-gradient-to-br from-green-50 to-white border-2 border-green-100 rounded-[2rem] shadow-sm flex flex-col justify-between hover:border-green-300 transition-all">
                              <div className="space-y-2">
                                <h5 className="font-bold text-gray-900 leading-tight">{rec.title}</h5>
                                <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{rec.summary || rec.description}</p>
                              </div>
                              <div className="flex items-center justify-between mt-6">
                                <a href={rec.url} target="_blank" className="text-xs font-bold text-green-600 hover:underline">Explore Dataset</a>
                                <Button size="sm" variant="outline" className="rounded-full border-green-200 text-green-600 font-bold" onClick={() => handleAcceptRecommendation(rec)}>
                                  Accept & Analyze
                                </Button>
                              </div>
                           </div>
                        ))}
                      </div>
                   </div>
                 )}

                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projectDatasets.map(dataset => (
                       <div key={dataset.id} onClick={() => startAnalysis(dataset, 'dataset')} className="group p-5 bg-white border border-gray-100 rounded-[2rem] shadow-sm hover:shadow-md hover:border-green-400 transition-all flex flex-col justify-between relative cursor-pointer overflow-hidden">
                          {dataset.isAiGenerated && (
                             <div className="absolute top-0 right-0 p-3 bg-green-50 rounded-bl-2xl">
                               <Sparkles className="w-3 h-3 text-green-400" />
                             </div>
                          )}
                          <div className="space-y-3">
                             <h5 className="font-bold text-gray-900 leading-tight group-hover:text-green-600 transition-colors text-sm">{dataset.title}</h5>
                             {dataset.description && <p className="text-[11px] text-gray-400 line-clamp-3 leading-relaxed font-medium">{dataset.description}</p>}
                          </div>
                          <div className="pt-4 border-t border-gray-50 mt-4 flex items-center justify-between">
                             <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-green-600">
                               <Database className="w-3 h-3" /> Focus Data
                             </div>
                             <Badge variant="outline" className="text-[10px] bg-gray-50 uppercase tracking-tighter font-bold px-2">{dataset.isAiGenerated ? 'AI' : 'Team'}</Badge>
                          </div>
                       </div>
                    ))}
                    {projectDatasets.length === 0 && !isRecommending && (
                      <div className="col-span-full py-12 text-center text-gray-400 border-2 border-dashed border-gray-100 rounded-[2rem]">
                        No datasets found. Collaborate with Gemma to find sources.
                      </div>
                    )}
                 </div>
              </TabsContent>

              <TabsContent
                value="architecture"
                className="outline-none space-y-8 mt-0"
              >
                 <div className="space-y-6">
                    <div className="text-center py-6 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-[2rem] text-white">
                       <Cpu className="w-12 h-12 mx-auto mb-4 opacity-50" />
                       <h3 className="text-2xl font-black tracking-tight">Google Ecosystem Architecture</h3>
                       <p className="text-blue-100 text-sm max-w-md mx-auto mt-2">Scaleable, secure, and AI-first development powered by Google Cloud.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       {[
                         { id: 'database', label: 'Database', icon: <Search className="w-4 h-4" />, value: project.googleArchitecture?.database || 'Firestore' },
                         { id: 'auth', label: 'Authentication', icon: <ShieldCheck className="w-4 h-4" />, value: project.googleArchitecture?.auth || 'Firebase Auth' },
                         { id: 'ai', label: 'AI Intelligence', icon: <Rocket className="w-4 h-4" />, value: project.googleArchitecture?.ai || 'Gemini API' },
                         { id: 'hosting', label: 'Hosting/Edge', icon: <PlusCircle className="w-4 h-4" />, value: project.googleArchitecture?.hosting || 'Cloud Run' }
                       ].map((item) => (
                         <Card key={item.id} className="border-gray-100">
                           <CardHeader className="p-4 flex flex-row items-center gap-3">
                              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                {item.icon}
                              </div>
                              <div>
                                <CardTitle className="text-sm font-bold text-gray-500 uppercase tracking-wider">{item.label}</CardTitle>
                              </div>
                           </CardHeader>
                           <CardContent className="px-4 pb-4">
                              {isAdmin ? (
                                <Input 
                                  value={item.value} 
                                  onChange={(e) => handleUpdateArchitecture(item.id, e.target.value)} 
                                  className="h-8 text-sm focus-visible:ring-blue-500"
                                />
                              ) : (
                                <p className="text-lg font-black text-gray-900">{item.value}</p>
                              )}
                           </CardContent>
                         </Card>
                       ))}
                    </div>

                    <div className="p-6 bg-gray-50 border border-gray-100 rounded-2xl">
                       <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                         <ShieldCheck className="w-5 h-5 text-green-600" /> GraceCode Compliance
                       </h4>
                       <p className="text-sm text-gray-600 leading-relaxed">
                          All project data and logic is strictly managed within the Google Developer Ecosystem (GCP/Firebase) to ensure data sovereignty, high availability, and seamless integration with advanced AI models via AI Studio.
                       </p>
                    </div>
                 </div>
              </TabsContent>
            </div>

            {/* Sidebar */}
            <div className="space-y-6 min-w-0">
              {isAdmin && collaborationRequests.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold tracking-tight text-gray-900 flex items-center gap-2">
                    Pending Requests
                    <Badge className="bg-blue-100 text-blue-800 border-none px-1.5 h-5 flex items-center justify-center font-bold">
                      {collaborationRequests.length}
                    </Badge>
                  </h4>
                  <div className="space-y-2">
                    {collaborationRequests.map((req) => (
                      <div
                        key={req.id}
                        className="flex flex-col gap-3 bg-white p-3.5 rounded-lg border shadow-sm"
                      >
                        <span className="text-xs font-medium text-gray-900">
                          User: {req.userId.substring(0, 5)}...
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 text-xs font-medium"
                            onClick={() => handleDeclineRequest(req)}
                          >
                            Decline
                          </Button>
                          <Button
                            size="sm"
                            className="h-8 text-xs font-medium bg-black text-white"
                            onClick={() => handleApproveRequest(req)}
                          >
                            Approve
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <h4 className="text-sm font-semibold tracking-tight text-gray-900 flex items-center gap-2">
                  Team Members
                  <span className="text-gray-500 font-normal">
                    ({collaborators.length})
                  </span>
                </h4>
                <div className="flex flex-col gap-2">
                  {[...collaborators]
                    .sort((a, b) => a.userId.localeCompare(b.userId))
                    .map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between p-3 rounded-lg border bg-white shadow-sm hover:border-gray-300 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8 ring-1 ring-gray-100">
                            <AvatarFallback className="text-xs bg-gray-50 font-medium">
                              {c.userId.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-gray-900">
                                {c.userId.substring(0, 5)}...
                              </span>
                              {c.userId === project.ownerId && (
                                <Crown
                                  className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500"
                                  title="Project Owner"
                                />
                              )}
                            </div>
                            <span className="text-[10px] text-gray-500 capitalize">
                              {c.role}
                            </span>
                          </div>
                        </div>

                        {isAdmin && c.userId !== user.uid && (
                          <select
                            className="text-xs border border-gray-200 rounded-md px-2 py-1 bg-white hover:bg-gray-50 focus:ring-2 focus:ring-black outline-none cursor-pointer shadow-sm transition-shadow font-medium"
                            value={c.role}
                            onChange={(e) =>
                              handleUpdateRole(c.id, e.target.value)
                            }
                          >
                            <option value="viewer">Viewer</option>
                            <option value="editor">Editor</option>
                            <option value="admin">Admin</option>
                          </select>
                        )}
                      </div>
                    ))}
                  {collaborators.length === 0 && (
                    <div className="text-xs text-gray-500 italic p-6 text-center border rounded-lg border-dashed bg-gray-50/50">
                      No collaborators yet.
                    </div>
                  )}
                </div>
              </div>

              {isAdmin && (
                <div className="space-y-3 pt-4 border-t">
                  <h4 className="text-xs font-semibold text-gray-900">
                    Invite Collaborator
                  </h4>
                  <div className="flex items-center gap-2">
                    <Input
                      className="h-9 text-xs focus-visible:ring-black"
                      placeholder="User ID or Email..."
                      value={newCollaboratorId}
                      onChange={(e) => setNewCollaboratorId(e.target.value)}
                      disabled={isAdding}
                    />
                    <Button
                      size="sm"
                      className="h-9 px-4 font-medium"
                      onClick={handleAddCollaborator}
                      disabled={isAdding || !newCollaboratorId.trim()}
                    >
                      Invite
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Tabs>
      </div>

      <Dialog
        open={!!statusToConfirm}
        onOpenChange={(open) => !open && setStatusToConfirm(null)}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Confirm Status Change</DialogTitle>
            <DialogDescription>
              Are you sure you want to change the status of this project to
              &quot;{statusToConfirm}&quot;?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button
              variant="outline"
              onClick={() => setStatusToConfirm(null)}
              disabled={isUpdatingStatus}
            >
              Cancel
            </Button>
            <Button
              className="bg-black text-white hover:bg-gray-800"
              onClick={handleUpdateStatus}
              disabled={isUpdatingStatus}
            >
              {isUpdatingStatus ? "Updating..." : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manual Add Dialogs */}
      <Dialog open={isAddingPaper} onOpenChange={setIsAddingPaper}>
        <DialogContent className="rounded-[2rem] max-w-md">
           <DialogHeader>
              <DialogTitle>Add Research Paper</DialogTitle>
              <DialogDescription>Upload a file or link a source.</DialogDescription>
           </DialogHeader>
           <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Upload File (.pdf, .txt, .md)</label>
                <div className="flex items-center gap-2">
                  <Input 
                    type="file" 
                    className="text-xs" 
                    accept=".pdf,.txt,.md" 
                    onChange={(e) => handleFileUpload(e, 'paper')}
                  />
                  {isUploading && <Sparkles className="w-4 h-4 text-blue-500 animate-spin" />}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Or Link Metadata</label>
                <Input placeholder="Paper Title" value={resTitle} onChange={e => setResTitle(e.target.value)} />
                <Input placeholder="Source URL (Optional)" value={resUrl} onChange={e => setResUrl(e.target.value)} />
                <Textarea placeholder="Summary (Optional)" value={resDesc} onChange={e => setResDesc(e.target.value)} />
              </div>
              <Button className="w-full bg-blue-600 hover:bg-blue-700 font-bold py-6 rounded-2xl" onClick={() => handleManualAddResource('paper')} disabled={isUploading}>
                {resContent ? 'Process Upload & Save' : 'Save Paper Entry'}
              </Button>
           </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddingDataset} onOpenChange={setIsAddingDataset}>
        <DialogContent className="rounded-[2rem] max-w-md">
           <DialogHeader>
              <DialogTitle>Add Dataset</DialogTitle>
              <DialogDescription>Fuel your project with raw data.</DialogDescription>
           </DialogHeader>
           <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Upload Data (.csv, .json, .txt)</label>
                <div className="flex items-center gap-2">
                  <Input 
                    type="file" 
                    className="text-xs" 
                    accept=".csv,.json,.txt" 
                    onChange={(e) => handleFileUpload(e, 'dataset')}
                  />
                  {isUploading && <Sparkles className="w-4 h-4 text-green-500 animate-spin" />}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Metadata</label>
                <Input placeholder="Dataset Title" value={resTitle} onChange={e => setResTitle(e.target.value)} />
                <Input placeholder="Dataset Source URL" value={resUrl} onChange={e => setResUrl(e.target.value)} />
                <Textarea placeholder="Description" value={resDesc} onChange={e => setResDesc(e.target.value)} />
              </div>
              <Button className="w-full bg-green-600 hover:bg-green-700 font-bold py-6 rounded-2xl" onClick={() => handleManualAddResource('dataset')} disabled={isUploading}>
                {resContent ? 'Save Dataset Content' : 'Save Dataset Link'}
              </Button>
           </div>
        </DialogContent>
      </Dialog>

      {/* NotebookLM Style Analysis View */}
      <Dialog open={!!selectedAnalysisSource} onOpenChange={(open) => !open && setSelectedAnalysisSource(null)}>
        <DialogContent className="sm:max-w-5xl h-[85vh] overflow-hidden p-0 flex flex-col border-0 rounded-3xl shadow-2xl">
          <DialogTitle className="sr-only">Resource Analysis Overview</DialogTitle>
          {selectedAnalysisSource && (
            <div className="flex h-full flex-col md:flex-row overflow-hidden bg-white">
              {/* Source Sidebar */}
              <div className="w-full md:w-80 bg-gray-50 border-r border-gray-100 p-6 overflow-y-auto space-y-8 flex-shrink-0">
                 <div className="space-y-4">
                    <Badge className={cn("text-[10px] uppercase font-black tracking-widest", selectedAnalysisSource.type === 'paper' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700')}>
                      Source Guide
                    </Badge>
                    <DialogTitle className="text-xl font-black text-gray-900 leading-tight">{selectedAnalysisSource.title}</DialogTitle>
                 </div>

                 <div className="space-y-4">
                    <h4 className="text-[11px] font-black uppercase tracking-widest text-gray-400">Context</h4>
                    <p className="text-[13px] text-gray-600 leading-relaxed italic">
                      &quot;{selectedAnalysisSource.summary || selectedAnalysisSource.description || 'No summary available.'}&quot;
                    </p>
                 </div>

                 {analysisResult && (
                   <div className="space-y-6">
                      <div className="space-y-3">
                         <h4 className="text-[11px] font-black uppercase tracking-widest text-gray-400">Thought Starters</h4>
                         <div className="space-y-2">
                           {analysisResult.questions?.map((q: string, i: number) => (
                             <div key={i} className="p-3 bg-white border border-gray-100 rounded-xl text-[12px] font-bold text-gray-700 hover:border-blue-400 transition-colors cursor-help">
                                {q}
                             </div>
                           ))}
                         </div>
                      </div>
                   </div>
                 )}
              </div>

              {/* Analysis Content */}
              <div className="flex-1 flex flex-col overflow-hidden bg-white">
                 <div className="h-16 border-b border-gray-50 flex items-center justify-between px-8 bg-white sticky top-0 z-10">
                    <div className="flex items-center gap-6">
                       <div className="flex items-center gap-2">
                          <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg shadow-sm">
                             <Sparkles className="w-4 h-4 text-white" />
                          </div>
                          <span className="text-sm font-black text-gray-900 uppercase tracking-widest">Gemma Notebook</span>
                       </div>
                       
                       <Tabs value={analysisTab} onValueChange={(v: any) => setAnalysisTab(v)} className="bg-gray-50 p-1 rounded-xl">
                          <TabsList className="bg-transparent h-8">
                             <TabsTrigger value="analysis" className="rounded-lg font-bold text-[11px] h-6 px-3">AI Analysis</TabsTrigger>
                             <TabsTrigger value="source" className="rounded-lg font-bold text-[11px] h-6 px-3">Source Content</TabsTrigger>
                          </TabsList>
                       </Tabs>
                    </div>
                    {isAnalyzing && <span className="text-xs font-bold text-blue-500 animate-pulse flex items-center gap-2"><div className="w-2 h-2 bg-blue-500 rounded-full animate-ping" /> Analyzing...</span>}
                 </div>

                 <div className="flex-1 overflow-y-auto p-8">
                    {analysisTab === 'source' ? (
                       <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                          <div className="flex items-center justify-between">
                             <div className="space-y-1">
                                <h3 className="text-xl font-black text-gray-900">Resource Content</h3>
                                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Extracted Text Registry</p>
                             </div>
                             <Badge variant="outline" className="font-mono text-[10px] bg-gray-50 border-gray-200">
                                {selectedAnalysisSource.content?.length || 0} characters
                             </Badge>
                          </div>
                          
                          <div className="group relative">
                             <div className="p-8 bg-white border border-gray-100 rounded-[2rem] font-sans text-[15px] text-gray-700 leading-relaxed whitespace-pre-wrap max-h-[60vh] overflow-y-auto select-text scrollbar-thin shadow-xl shadow-gray-100/50">
                                {selectedAnalysisSource.content || "No text content was extracted from this resource."}
                                
                                {(!selectedAnalysisSource.content || selectedAnalysisSource.content.includes("obj") && selectedAnalysisSource.content.includes("stream")) && (
                                   <div className="mt-8 p-6 bg-red-50 border border-red-100 rounded-2xl flex flex-col items-center text-center space-y-4">
                                      <div className="p-3 bg-red-500 rounded-xl">
                                         <AlertCircle className="w-6 h-6 text-white" />
                                      </div>
                                      <div className="space-y-1">
                                         <p className="text-sm font-black text-red-900">Binary Content Detected</p>
                                         <p className="text-xs font-bold text-red-700 leading-snug max-w-xs">This file appears to have been uploaded as raw binary. Please try re-uploading the file to trigger the automatic text extraction.</p>
                                      </div>
                                   </div>
                                )}
                             </div>
                          </div>

                          <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-center gap-4">
                             <div className="p-2 bg-blue-500 rounded-lg">
                                <FileText className="w-4 h-4 text-white" />
                             </div>
                             <p className="text-xs font-bold text-blue-900 leading-snug">Semantic content preserved for Gemma analysis. Visual formatting is simplified for clarity.</p>
                          </div>
                       </div>
                    ) : (
                      <div className="space-y-12">
                         {!analysisResult && !isAnalyzing && (
                          <div className="h-full flex flex-col items-center justify-center text-center space-y-6 max-w-md mx-auto">
                             <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center">
                                <Sparkles className="w-10 h-10 text-gray-300" />
                             </div>
                             <div className="space-y-2">
                                <h3 className="text-xl font-black text-gray-900">Expert Insights Await</h3>
                                <p className="text-sm text-gray-500 leading-relaxed font-medium">Gemma can distill complex research into structured guides, key takeaways, and project applications.</p>
                             </div>
                             <Button onClick={() => startAnalysis(selectedAnalysisSource, selectedAnalysisSource.type)} className="bg-black text-white hover:bg-gray-800 rounded-2xl h-14 w-full font-black text-lg shadow-xl shadow-gray-200">Generate Guide</Button>
                          </div>
                        )}

                        {isAnalyzing && (
                          <div className="space-y-8">
                             <div className="space-y-4">
                                <div className="h-8 bg-gray-100 rounded-lg w-1/3 animate-pulse" />
                                <div className="space-y-2">
                                   <div className="h-4 bg-gray-50 rounded-lg w-full animate-pulse" />
                                   <div className="h-4 bg-gray-50 rounded-lg w-5/6 animate-pulse" />
                                   <div className="h-4 bg-gray-50 rounded-lg w-4/6 animate-pulse" />
                                </div>
                             </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div className="h-32 bg-gray-50 rounded-2xl animate-pulse" />
                                <div className="h-32 bg-gray-50 rounded-2xl animate-pulse" />
                             </div>
                          </div>
                        )}

                        {analysisResult && (
                          <div className="space-y-12 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                             <section className="space-y-4">
                                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Summary</h3>
                                <p className="text-[17px] text-gray-700 leading-relaxed font-medium">{analysisResult.summary}</p>
                             </section>

                             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <section className="space-y-4">
                                   <h3 className="text-sm font-black text-blue-600 uppercase tracking-widest">Key Takeaways</h3>
                                   <div className="space-y-3">
                                      {analysisResult.takeaways?.map((t: string, i: number) => (
                                        <div key={i} className="flex gap-4 p-4 bg-blue-50/50 rounded-2xl border border-blue-100 shadow-sm">
                                           <div className="w-5 h-5 rounded-full bg-blue-500 flex-shrink-0 flex items-center justify-center text-[10px] text-white font-bold">{i+1}</div>
                                           <p className="text-[14px] font-bold text-blue-900 leading-snug">{t}</p>
                                        </div>
                                      ))}
                                   </div>
                                </section>

                                <section className="space-y-4">
                                   <h3 className="text-sm font-black text-green-600 uppercase tracking-widest">Project Applications</h3>
                                   <div className="space-y-3">
                                      {analysisResult.applications?.map((app: string, i: number) => (
                                        <div key={i} className="p-4 bg-green-50/50 rounded-2xl border border-green-100 flex items-start gap-4">
                                           <Rocket className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                           <p className="text-[14px] font-bold text-green-900 leading-snug">{app}</p>
                                        </div>
                                      ))}
                                   </div>
                                </section>
                             </div>

                             {analysisResult.notebookGuide && (
                               <section className="space-y-6 pt-6 border-t border-gray-100">
                                  <div className="space-y-1">
                                    <h3 className="text-xl font-black text-gray-900 tracking-tight">{analysisResult.notebookGuide.intro}</h3>
                                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Structural Guide</p>
                                  </div>
                                  <div className="space-y-8">
                                    {analysisResult.notebookGuide.sections?.map((section: any, i: number) => (
                                      <div key={i} className="space-y-3">
                                         <h4 className="text-lg font-black text-gray-900">{section.title}</h4>
                                         <p className="text-[15px] text-gray-600 leading-relaxed font-medium">{section.content}</p>
                                      </div>
                                    ))}
                                  </div>
                               </section>
                             )}
                          </div>
                        )}
                      </div>
                    )}
                 </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CommunityTab() {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    const q = query(
      collection(db, "users"),
      where("createdAt", ">", 0),
      orderBy("createdAt", "desc"),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setUsers(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, "users"),
    );
    return unsubscribe;
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Developer Network
          </h2>
          <p className="text-sm text-gray-500">
            Connect with others working on purposeful software.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {users.map((u) => (
          <div
            key={u.id}
            className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col justify-between hover:shadow-md transition-shadow"
          >
            <div className="flex items-start space-x-4">
              <Avatar className="w-14 h-14 border shadow-sm">
                <AvatarImage src={u.photoURL} />
                <AvatarFallback className="bg-gray-50 text-gray-600 font-bold text-lg">
                  {u.displayName?.substring(0, 2).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between min-w-0 mb-1">
                  <div className="min-w-0 pr-2">
                    <h3 className="font-bold text-base text-gray-900 truncate">
                      {u.displayName}
                    </h3>
                    <p className="text-xs text-gray-500">
                      Joined{" "}
                      {u.createdAt ? formatDistanceToNow(u.createdAt) : ""} ago
                    </p>
                  </div>
                  {u.expertise && (
                    <Badge
                      variant="secondary"
                      className="text-[10px] bg-indigo-50 text-indigo-700 border-none shrink-0 capitalize"
                    >
                      {u.expertise}
                    </Badge>
                  )}
                </div>
                {u.bio && (
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2 leading-relaxed">
                    {u.bio}
                  </p>
                )}
              </div>
            </div>
            {u.skills && u.skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-gray-100">
                {u.skills.slice(0, 4).map((skill: string) => (
                  <Badge
                    key={skill}
                    variant="outline"
                    className="text-[10px] font-semibold tracking-wide px-2 py-0 border-gray-200 text-gray-700 hover:bg-gray-50"
                  >
                    {skill}
                  </Badge>
                ))}
                {u.skills.length > 4 && (
                  <Badge
                    variant="outline"
                    className="text-[10px] font-semibold text-gray-500 border-dashed"
                  >
                    +{u.skills.length - 4}
                  </Badge>
                )}
              </div>
            )}
            {(!u.skills || u.skills.length === 0) && (
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-center">
                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">
                  Profile incomplete
                </span>
              </div>
            )}
          </div>
        ))}
        {users.length === 0 && (
          <div className="col-span-1 md:col-span-2 text-center py-12 text-gray-500 bg-white border border-dashed rounded-lg">
            No developers have joined yet. Be the first!
          </div>
        )}
      </div>
    </div>
  );
}

function ProfileTab({ user }: { user: any }) {
  const [profile, setProfile] = useState<any>(null);
  const [newSkill, setNewSkill] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [bioText, setBioText] = useState("");
  const [isEditingBio, setIsEditingBio] = useState(false);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = onSnapshot(
      doc(db, "users", user.uid),
      (docSnapshot) => {
        if (docSnapshot.exists()) {
          setProfile(docSnapshot.data());
        }
      },
      (error) =>
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}`),
    );
    return unsubscribe;
  }, [user]);

  const handleEditBio = () => {
    setBioText(profile.bio || "");
    setIsEditingBio(true);
  };

  const handleSaveBio = async () => {
    if (!user) return;
    setIsUpdating(true);
    try {
      await updateDoc(doc(db, "users", user.uid), {
        bio: bioText.trim().substring(0, 500),
      });
      setIsEditingBio(false);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddSkill = async () => {
    if (!newSkill.trim() || !profile || !user) return;
    setIsUpdating(true);
    try {
      const updatedSkills = [...(profile.skills || []), newSkill.trim()].slice(
        0,
        20,
      ); // enforce max 20 skills
      await updateDoc(doc(db, "users", user.uid), {
        skills: updatedSkills,
      });
      setNewSkill("");
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemoveSkill = async (skillToRemove: string) => {
    if (!profile || !user) return;
    setIsUpdating(true);
    try {
      const updatedSkills = (profile.skills || []).filter(
        (s: string) => s !== skillToRemove,
      );
      await updateDoc(doc(db, "users", user.uid), {
        skills: updatedSkills,
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setIsUpdating(false);
    }
  };

  if (!profile)
    return <div className="text-center py-12">Loading profile...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">My Profile</h2>
      </div>

      <Card className="border-gray-200">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle>Biography & Role</CardTitle>
              <CardDescription>
                Tell the community a little about yourself.
              </CardDescription>
            </div>
            {!isEditingBio && (
              <Button variant="outline" size="sm" onClick={handleEditBio}>
                Edit
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <h4 className="text-sm font-semibold mb-2">Primary Role</h4>
            <select
              className="w-full sm:w-auto px-3 py-2 border rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-black"
              value={profile.expertise || ""}
              onChange={async (e) => {
                if (!user) return;
                setIsUpdating(true);
                try {
                  await updateDoc(doc(db, "users", user.uid), {
                    expertise: e.target.value,
                  });
                } catch (err) {
                  handleFirestoreError(
                    err,
                    OperationType.UPDATE,
                    `users/${user.uid}`,
                  );
                } finally {
                  setIsUpdating(false);
                }
              }}
              disabled={isUpdating}
            >
              <option value="" disabled>
                Select your expertise...
              </option>
              <option value="Frontend Developer">Frontend Developer</option>
              <option value="Backend Developer">Backend Developer</option>
              <option value="UI/UX Designer">UI/UX Designer</option>
              <option value="Project Manager">Project Manager</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <h4 className="text-sm font-semibold mb-2">About Me</h4>
          {isEditingBio ? (
            <div className="space-y-4">
              <Textarea
                value={bioText}
                onChange={(e) => setBioText(e.target.value)}
                placeholder="Write your bio here..."
                rows={4}
                disabled={isUpdating}
              />
              <div className="flex space-x-2">
                <Button
                  className="bg-black text-white hover:bg-gray-800"
                  onClick={handleSaveBio}
                  disabled={isUpdating}
                >
                  Save
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setIsEditingBio(false)}
                  disabled={isUpdating}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-gray-700 whitespace-pre-wrap">
              {profile.bio ? (
                profile.bio
              ) : (
                <span className="text-gray-400 italic">
                  No biography added yet.
                </span>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle>Skills & Expertise</CardTitle>
          <CardDescription>
            Add the technologies and languages you are proficient in (up to 20).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-4">
            <Input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="e.g., React, Python, UI Design"
              onKeyDown={(e) => e.key === "Enter" && handleAddSkill()}
              disabled={isUpdating || profile.skills?.length >= 20}
            />
            <Button
              className="bg-black text-white hover:bg-gray-800"
              onClick={handleAddSkill}
              disabled={
                !newSkill.trim() || isUpdating || profile.skills?.length >= 20
              }
            >
              Add
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {(profile.skills || []).map((skill: string) => (
              <Badge
                key={skill}
                variant="secondary"
                className="px-3 py-1 flex items-center gap-1 text-sm bg-gray-100 text-gray-800"
              >
                {skill}
                <button
                  onClick={() => handleRemoveSkill(skill)}
                  className="ml-1 hover:text-red-500 rounded-full focus:outline-none"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
            {(!profile.skills || profile.skills.length === 0) && (
              <span className="text-sm text-gray-500">
                No skills added yet.
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function NotificationsTab({ user }: { user: any }) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "users", user.uid, "notifications"),
      orderBy("createdAt", "desc"),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setNotifications(
          snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
        );
        setLoading(false);
      },
      (error) => {
        handleFirestoreError(
          error,
          OperationType.LIST,
          `users/${user.uid}/notifications`,
        );
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [user]);

  const markAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, "users", user.uid, "notifications", id), {
        read: true,
      });
    } catch (e) {
      handleFirestoreError(
        e,
        OperationType.UPDATE,
        `users/${user.uid}/notifications/${id}`,
      );
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading alerts...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Notifications</h2>
      </div>

      <div className="space-y-4">
        {notifications.length === 0 ? (
          <div className="text-center py-12 text-gray-500 bg-white border border-gray-100 rounded-lg">
            No new notifications
          </div>
        ) : (
          notifications.map((notif) => (
             <Card
              key={notif.id}
              className={`border transition-colors ${
                notif.read ? "bg-white border-gray-100" : "bg-blue-50/50 border-blue-100"
              }`}
            >
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex gap-3">
                  <div className="mt-1 sm:mt-0">
                    <Bell className={`w-5 h-5 ${notif.read ? "text-gray-400" : "text-blue-500 fill-current"}`} />
                  </div>
                  <div>
                     <p className={`text-sm ${notif.read ? "text-gray-600" : "text-gray-900 font-medium"}`}>
                      {notif.message}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatDistanceToNow(notif.createdAt, { addSuffix: true })}
                    </p>
                  </div>
                </div>
                {!notif.read && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-xs shrink-0 text-blue-600 hover:text-blue-700 hover:bg-blue-100/50"
                    onClick={() => markAsRead(notif.id)}
                  >
                    Mark read
                  </Button>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

const READING_PLANS = [
  { id: "proverbs", name: "Daily Proverbs", description: "A chapter of wisdom every day from the Book of Proverbs.", duration: 31, book: "Proverbs" },
  { id: "john", name: "Gospel of John", description: "Walk through the life of Jesus with John.", duration: 21, book: "John" },
  { id: "psalms", name: "Comfort in Psalms", description: "Daily peace from the Book of Psalms.", duration: 150, book: "Psalms" }
];

function BibleReadingGate({ user, profile, onComplete }: { user: any; profile: any; onComplete: () => void }) {
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(profile?.currentReadingPlanId || null);
  const [readingData, setReadingData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);

  const fetchReading = useCallback(async (planId: string, day: number) => {
    setLoading(true);
    try {
      const plan = READING_PLANS.find(p => p.id === planId);
      if (!plan) return;

      const verseRef = `${plan.book}+${day}`;
      const response = await fetch(`https://bible-api.com/${verseRef}`);
      const data = await response.json();
      setReadingData(data);
    } catch (e) {
      console.error("Error fetching Bible text:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (profile?.currentReadingPlanId && profile?.readingPlanDay) {
      setSelectedPlanId(profile.currentReadingPlanId);
      fetchReading(profile.currentReadingPlanId, profile.readingPlanDay);
    }
  }, [profile?.currentReadingPlanId, profile?.readingPlanDay, fetchReading]);

  const handleSelectPlan = async (planId: string) => {
    setSelectedPlanId(planId);
    setLoading(true);
    try {
      await updateDoc(doc(db, "users", user.uid), {
        currentReadingPlanId: planId,
        readingPlanDay: 1,
        readingPlanStartDate: Date.now(),
        lastReadingCompletedDate: "",
      });
      fetchReading(planId, 1);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteToday = async () => {
    setIsFinishing(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      const plan = READING_PLANS.find(p => p.id === selectedPlanId);
      const currentDay = profile?.readingPlanDay || 1;
      const nextDay = currentDay + 1;
      
      await updateDoc(doc(db, "users", user.uid), {
        lastReadingCompletedDate: today,
        readingPlanDay: nextDay > (plan?.duration || 30) ? 1 : nextDay
      });
      onComplete();
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setIsFinishing(false);
    }
  };

  if (!selectedPlanId) {
    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="text-center space-y-6 max-w-3xl mx-auto py-16">
          <div className="w-24 h-24 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-8 rotate-3 shadow-blue-100 shadow-xl">
            <BookOpen className="w-12 h-12" />
          </div>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-gray-900">Spiritual First.</h2>
          <div className="p-8 bg-blue-600 border border-blue-500 rounded-[2rem] shadow-2xl text-white leading-relaxed text-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <BookOpen className="w-32 h-32" />
            </div>
            <p className="relative z-10 font-serif italic">
               &quot;For what can a man give in exchange for his soul?&quot;
            </p>
            <p className="mt-4 text-blue-100 text-base not-italic font-medium">— Matthew 16:26</p>
          </div>
          <p className="text-gray-500 font-medium max-w-xl mx-auto">
            Choose your daily reading path. Success and peace come from daily meditation on His word.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {READING_PLANS.map((plan) => (
            <Card key={plan.id} className="hover:border-blue-500 transition-all cursor-pointer group shadow-lg hover:shadow-2xl h-full flex flex-col border-2 border-transparent rounded-[2rem] p-4 overflow-hidden relative" onClick={() => handleSelectPlan(plan.id)}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-[4rem] -mr-16 -mt-16 group-hover:bg-blue-100 transition-colors"></div>
              <CardHeader className="flex-1 text-center relative z-10 pt-8">
                <div className="w-16 h-16 bg-white shadow-md text-blue-500 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
                  <BookOpen className="w-8 h-8" />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-900">{plan.name}</CardTitle>
                <CardDescription className="text-gray-500 mt-4 leading-relaxed">{plan.description}</CardDescription>
              </CardHeader>
              <CardFooter className="pt-0 pb-8 px-8 relative z-10">
                <Button className="w-full bg-black text-white hover:bg-blue-600 rounded-xl h-12 font-bold transition-all">Select Path</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const currentPlan = READING_PLANS.find(p => p.id === selectedPlanId);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 px-4">
        <div className="text-center md:text-left">
          <Badge className="bg-blue-600 text-white border-0 px-4 py-1 mb-3 rounded-full font-bold tracking-widest text-[10px]">DAILY MANNA</Badge>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Day {profile?.readingPlanDay || 1}: {currentPlan?.name}</h2>
        </div>
        <Button variant="outline" size="sm" onClick={() => setSelectedPlanId(null)} className="text-gray-400 hover:text-red-500 font-bold border-gray-200 rounded-full px-6">
          Reset Path
        </Button>
      </div>

      <Card className="overflow-hidden border-0 shadow-2xl rounded-[3rem] bg-white">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
             <div className="w-3 h-3 bg-white rounded-full animate-ping"></div>
             <span className="font-extrabold text-white tracking-[0.2em] uppercase text-[10px]">Sacred Scripture</span>
          </div>
          <Badge variant="outline" className="bg-white/10 text-white border-white/20 font-bold px-4 py-1 backdrop-blur-sm rounded-full">World English Bible</Badge>
        </div>
        <CardContent className="p-10 md:p-16 lg:p-24">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-8">
              <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
              <p className="text-blue-500 font-black tracking-widest uppercase text-xs animate-pulse italic">Manifesting the Word...</p>
            </div>
          ) : readingData ? (
            <div className="max-w-4xl mx-auto space-y-12">
              <div className="text-center space-y-4">
                <h3 className="text-5xl md:text-7xl font-serif font-black text-gray-900 tracking-tighter drop-shadow-sm">{readingData.reference}</h3>
                <div className="w-32 h-2 bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-500 mx-auto mt-8 rounded-full shadow-lg shadow-blue-100"></div>
              </div>
              <div className="space-y-10 text-3xl md:text-4xl text-gray-800 leading-[1.5] font-serif text-center selection:bg-blue-100">
                {readingData.text.split("\n").filter((line: string) => line.trim()).map((paragraph: string, idx: number) => (
                   <p key={idx} className="italic text-slate-800">
                     {paragraph.replace(/[0-9]+:[0-9]+/, "")}
                   </p>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-32">
               <div className="w-20 h-20 bg-red-50 text-red-400 rounded-full flex items-center justify-center mx-auto mb-6">
                 <X className="w-10 h-10" />
               </div>
               <p className="text-gray-900 font-black text-xl mb-6 tracking-tight">The connection to the Word was interrupted.</p>
               <Button className="bg-black text-white px-8 h-12 rounded-full font-bold" onClick={() => fetchReading(selectedPlanId!, profile?.readingPlanDay || 1)}>Restore Connection</Button>
            </div>
          )}
        </CardContent>
        <CardFooter className="bg-gray-50/50 p-12 flex flex-col items-center space-y-8 border-t border-gray-100">
          <div className="max-w-lg text-center space-y-2">
            <p className="text-blue-600 font-black tracking-widest text-[10px] uppercase">Final Meditation</p>
            <p className="text-base text-gray-600 font-serif italic">&quot;Every person should follow and obey God&apos;s word to come closer to Him everyday.&quot;</p>
          </div>
          <Button 
            className="w-full max-w-md bg-blue-600 hover:bg-black text-white font-black h-20 rounded-[2rem] text-2xl shadow-[0_20px_50px_rgba(37,99,235,0.3)] hover:shadow-none transition-all transform hover:-translate-y-2 active:scale-95"
            onClick={handleCompleteToday}
            disabled={isFinishing || loading || !readingData}
          >
            {isFinishing ? "Sealing Progress..." : "CONCLUDE READING"}
          </Button>
          <div className="flex items-center space-x-2 text-gray-400 font-bold tracking-tighter text-[11px] uppercase">
             <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
             <span>Feed unlocks upon completion</span>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
