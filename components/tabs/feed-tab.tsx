'use client';

import React, { useState, useEffect } from 'react';
import { 
  Rocket, 
  Search, 
  BookOpen, 
  Check, 
  Globe, 
  Loader2, 
  ExternalLink,
  Cpu
} from 'lucide-react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  onSnapshot, 
  setDoc, 
  doc 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { useInView } from 'react-intersection-observer';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { 
  Dialog, 
  DialogTrigger, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter, 
  DialogClose 
} from '@/components/ui/dialog';
import { PostCard } from '../post-card';

export function FeedTab({ user, profile }: { user: any; profile: any }) {
  const [posts, setPosts] = useState<any[]>([]);
  const [proposals, setProposals] = useState<any[]>([]);
  const [newPost, setNewPost] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [limitCount, setLimitCount] = useState(20);
  const [newPostsCount, setNewPostsCount] = useState(0);

  // Christian Developer features state
  const [activePlanIdx, setActivePlanIdx] = useState(0);
  const [hasCompletedTodayReading, setHasCompletedTodayReading] = useState(false);
  const [isMatchingPrayer, setIsMatchingPrayer] = useState(false);
  const [prayerMatch, setPrayerMatch] = useState<any>(null);

  const biblePlans = [
    { title: "Day 1: Faith & Technology", passage: "Colossians 3:23-24", content: "Whatever you do, work at it with all your heart, as working for the Lord, not for human masters." },
    { title: "Day 2: Collaboration & Concord", passage: "Ecclesiastes 4:9-12", content: "Two are better than one, because they have a good return for their labor: If either of them falls down, one can help the other up." },
    { title: "Day 3: Serving through Creation", passage: "Genesis 2:15", content: "The Lord God took the man and put him in the garden of Eden to work it and keep it." },
    { title: "Day 4: Renewed Vision", passage: "Proverbs 29:18", content: "Where there is no revelation, people cast off restraint; but blessed is the one who heeds wisdom's instruction." }
  ];

  const startPrayerMatch = () => {
    setIsMatchingPrayer(true);
    setPrayerMatch(null);
    setTimeout(() => {
      const developers = [
        { name: "Andres (Bogotá, Colombia)", role: "Mobile Developer", specialty: "Kotlin & Jetpack Compose", acceptedAt: "Just now" },
        { name: "Evelyn (Nairobi, Kenya)", role: "AI Security Engineer", specialty: "Gemma & Cloud Run", acceptedAt: "1 min ago" },
        { name: "Marcus (Munich, Germany)", role: "Backend Architect", specialty: "Rust, Firestore & Go", acceptedAt: "2 mins ago" },
        { name: "John Bosco (Seongnam, South Korea)", role: "Full Stack Engineer", specialty: "Next.js & Firestore", acceptedAt: "Just now" }
      ];
      const match = developers[Math.floor(Math.random() * developers.length)];
      setPrayerMatch(match);
      setIsMatchingPrayer(false);
    }, 2000);
  };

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
    const q = query(
      collection(db, "posts"),
      where("type", "==", "proposal"),
      limit(10)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const proposalsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })).sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0));
        setProposals(proposalsData);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, "posts")
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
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
                }}
              />
              <div className="flex justify-between items-center pt-3 border-t border-gray-50 mt-2">
                <div className="flex items-center space-x-1 -ml-2 text-blue-500">
                  <button onClick={() => alert("Media upload coming soon!")} className="p-2 hover:bg-blue-50 rounded-full transition-colors" title="Media">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><g><path d="M3 5.5C3 4.119 4.119 3 5.5 3h13C19.881 3 21 4.119 21 5.5v13c0 1.381-1.119 2.5-2.5 2.5h-13C4.119 21 3 19.881 3 18.5v-13zM5.5 5c-.276 0-.5.224-.5.5v9.086l3-3 3 3 5-5 3 3V5.5c0-.276-.224-.5-.5-.5h-13zM19 15.414l-3-3-5 5-3-3-3 3V18.5c0 .276.224.5.5.5h13c.276 0 .5-.224.5-.5v-3.086zM9.75 7C8.784 7 8 7.784 8 8.75s.784 1.75 1.75 1.75 1.75-.784 1.75-1.75S10.716 7 9.75 7z"></path></g></svg>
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
                            placeholder="Identify a challenge..."
                            value={proposalProblem}
                            onChange={(e) => setProposalProblem(e.target.value)}
                            className="min-h-[100px] focus-visible:ring-blue-500"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold uppercase tracking-wider text-gray-500">Proposed Solution</label>
                          <Textarea
                            placeholder="How can technology solve this?"
                            value={proposalSolution}
                            onChange={(e) => setProposalSolution(e.target.value)}
                            className="min-h-[120px] focus-visible:ring-blue-500"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold uppercase tracking-wider text-gray-500">Repository URL (Optional)</label>
                          <Input
                            placeholder="https://github.com/..."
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
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 rounded-xl shadow-lg"
                        >
                          {isSubmittingProposal ? "Publishing..." : "Publish Proposal"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <Button
                    onClick={handlePost}
                    disabled={!isPostValid || isSubmitting}
                    className="bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-full px-5 h-9 disabled:opacity-50"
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

        <Dialog open={!!selectedProposal} onOpenChange={(open) => !open && setSelectedProposal(null)}>
          <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden border-0 shadow-2xl">
            <DialogTitle className="sr-only">Project Proposal Details</DialogTitle>
            {selectedProposal && (
              <div className="flex flex-col">
                <div className="h-48 bg-gradient-to-br from-blue-600 to-indigo-700 p-8 flex flex-col justify-end relative">
                   <DialogTitle className="text-3xl font-black text-white leading-tight">Project Proposal</DialogTitle>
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
                    <div className="pt-2">
                       <a href={selectedProposal.proposalData.prototypeUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline text-sm font-bold truncate block">{selectedProposal.proposalData.prototypeUrl}</a>
                    </div>
                  )}

                  <div className="pt-4 flex gap-4">
                     <Button 
                      onClick={(e) => {
                        e.stopPropagation();
                        const el = document.getElementById(`post-${selectedProposal.id}`);
                        if (el) {
                           el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                           setSelectedProposal(null);
                        } else {
                           alert("Find this stand in the main feed below!");
                           setSelectedProposal(null);
                        }
                      }}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black h-14 rounded-2xl shadow-lg"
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

          {profile?.isChristianDeveloper && (
            <div className="bg-gradient-to-br from-[#EEF2F6] to-[#E6EDF5] border border-blue-200/40 rounded-2xl p-5 space-y-5 shadow-sm">
              <div className="flex items-center gap-2 border-b border-blue-100 pb-3">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-gray-900 text-[16px]">Christian Developer Focus</h3>
              </div>
              
              <div className="space-y-3 bg-white p-4 rounded-xl border border-blue-100 shadow-sm">
                <div>
                  <h4 className="font-bold text-gray-900 text-sm leading-tight">{biblePlans[activePlanIdx].title}</h4>
                  <p className="text-xs text-blue-700 font-bold mt-1 font-mono">{biblePlans[activePlanIdx].passage}</p>
                </div>
                <p className="text-xs text-gray-600 italic leading-relaxed pt-1 bg-gray-50/50 p-2.5 rounded-lg border border-gray-100">
                  &ldquo;{biblePlans[activePlanIdx].content}&rdquo;
                </p>
                
                {hasCompletedTodayReading ? (
                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-bold text-emerald-600 flex items-center gap-1.5 justify-center py-2 bg-emerald-50 rounded-lg border border-emerald-100">
                      <Check className="w-3.5 h-3.5" /> Bible Reading Completed!
                    </p>
                    <Button 
                      size="sm" 
                      onClick={() => {
                        setHasCompletedTodayReading(false);
                        setActivePlanIdx((prev) => (prev + 1) % biblePlans.length);
                      }}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs py-2 font-bold shadow-none"
                    >
                      Next Study Passage
                    </Button>
                  </div>
                ) : (
                  <Button 
                    size="sm" 
                    onClick={() => setHasCompletedTodayReading(true)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs py-2.5 font-bold shadow-none"
                  >
                    Accept & Mark Read
                  </Button>
                )}
              </div>

              <div className="space-y-3 bg-white p-4 rounded-xl border border-blue-100 shadow-sm">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black text-violet-600 uppercase tracking-widest flex items-center gap-1">
                    <Globe className="w-3 h-3 text-violet-500 animate-spin-slow" /> Global Virtual Prayer
                  </span>
                </div>
                
                {isMatchingPrayer ? (
                  <div className="text-center py-5 space-y-3">
                    <Loader2 className="w-6 h-6 text-violet-600 animate-spin mx-auto" />
                    <p className="text-xs text-gray-500 font-medium leading-relaxed">
                      Arranging developer prayer matching globally...
                    </p>
                  </div>
                ) : prayerMatch ? (
                  <div className="space-y-3 pt-1">
                    <div className="bg-violet-50/40 p-3 rounded-lg border border-violet-100 space-y-1">
                      <p className="text-sm font-black text-violet-900 leading-snug">
                        {prayerMatch.name}
                      </p>
                      <p className="text-[11px] text-gray-500 leading-none">
                        {prayerMatch.role} &bull; <span className="font-mono text-[10px]">{prayerMatch.specialty}</span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        onClick={() => {
                          alert(`Prayer match invitation accepted!`);
                          setPrayerMatch(null);
                        }}
                        className="flex-1 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xs font-bold py-2 shadow-sm"
                      >
                        Accept
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={startPrayerMatch}
                        className="rounded-lg text-xs border-zinc-200 text-gray-700 hover:bg-gray-50 py-2"
                      >
                        Rematch
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5 pt-1">
                    <Button 
                      size="sm" 
                      onClick={startPrayerMatch}
                      className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xs py-2.5 font-bold transition-all shadow-none"
                    >
                      Arrange virtual prayers matching
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
          
          <div className="bg-gray-50 rounded-2xl p-4">
            <h3 className="font-bold text-xl mb-4 text-gray-900">Trends for you</h3>
            <div className="space-y-4">
               <div className="cursor-pointer hover:bg-gray-100/50 p-2 -mx-2 rounded-xl transition-colors">
                 <div className="font-bold text-[15px] pt-1 text-gray-900">#ChristianTech</div>
                 <div className="text-[13px] text-gray-500 pt-1">5,402 Posts</div>
               </div>
            </div>
          </div>
          
          <div className="text-[13px] text-gray-500 px-4 flex flex-wrap gap-x-3 gap-y-1">
            <a href="#" className="hover:underline">Terms of Service</a>
            <a href="#" className="hover:underline">Privacy Policy</a>
            <span>© 2026 GraceCode Inc.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
