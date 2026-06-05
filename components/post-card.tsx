'use client';

import React, { useState, useEffect } from 'react';
import { 
  MoreHorizontal, 
  Share, 
  MessageCircle, 
  Repeat2, 
  MessageSquare, 
  Heart, 
  BarChart2, 
  Bookmark, 
  Rocket, 
  ShieldCheck, 
  PlusCircle, 
  Cpu, 
  Mail,
  Image as ImageIcon,
  Film,
  Smile
} from 'lucide-react';
import { safeFormatDistanceToNow } from '@/lib/date';
import { 
  doc, 
  updateDoc, 
  getDoc, 
  deleteDoc, 
  setDoc, 
  collection, 
  increment, 
  writeBatch,
  getDocs
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuTrigger, 
  DropdownMenuContent, 
  DropdownMenuItem 
} from '@/components/ui/dropdown-menu';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle, 
  DialogClose 
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useInView } from 'react-intersection-observer';

export function PostCard({ post, user }: { post: any; user: any }) {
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
          setViewsCount((prev: number) => prev + 1);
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
      
      if (!isReposted) {
        const originalPostRef = doc(db, "posts", post.id);
        batch.update(originalPostRef, { repostsCount: increment(1) });

        const repostRef = doc(db, "posts", post.id, "reposts", user.uid);
        batch.set(repostRef, {
          userId: user.uid,
          createdAt: Date.now()
        });
        setIsReposted(true);
        setRepostsCount((prev: number) => prev + 1);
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
      
      setRepliesCount((prev: number) => prev + 1);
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
                  ? safeFormatDistanceToNow(post.createdAt, { addSuffix: false })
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
            <div className="mt-4 p-6 bg-zinc-50 border border-zinc-150 rounded-2xl shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-zinc-900">
                  <Rocket className="w-4.5 h-4.5 flex-shrink-0 text-zinc-650" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider font-mono text-zinc-500">Project Proposal</span>
                </div>
                <Badge className="bg-zinc-900 text-white hover:bg-zinc-900 border-0 font-medium px-3 text-[9px] rounded-full font-mono">Call for Contributors</Badge>
              </div>
              
              <div className="space-y-3">
                <div>
                   <h4 className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1 font-mono">
                     <ShieldCheck className="w-3.5 h-3.5" /> World Problem
                   </h4>
                   <p className="text-sm font-semibold text-zinc-900 leading-snug">{post.proposalData.problem}</p>
                </div>
                <div>
                   <h4 className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1 font-mono">
                     <Cpu className="w-3.5 h-3.5" /> Proposed Solution
                   </h4>
                   <p className="text-xs text-zinc-600 leading-relaxed">{post.proposalData.solution}</p>
                </div>
                {post.proposalData.prototypeUrl && (
                  <div className="pt-2">
                    <a 
                      href={post.proposalData.prototypeUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-[11px] font-semibold text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 flex items-center gap-2 bg-white w-fit px-3 py-1.5 rounded-full border border-zinc-200 shadow-sm"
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
                  className={`flex-1 h-11 rounded-xl text-xs font-semibold border-0 transition-all cursor-pointer ${isInterested ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/10" : "bg-zinc-900 hover:bg-zinc-800 text-white"}`}
                >
                  {isInterested ? <ShieldCheck className="w-4 h-4 mr-1.5" /> : <Mail className="w-4 h-4 mr-1.5" />}
                  {isInterested ? "I'm Contributing!" : "Accept & Contribute"}
                </Button>
                {user && user.uid === post.authorId && !post.projectId && (
                  <Button 
                    onClick={(e) => { e.stopPropagation(); handlePromoteToProject(); }}
                    disabled={isPromoting}
                    variant="outline"
                    className="h-11 px-5 rounded-xl font-semibold border-zinc-200 text-zinc-700 hover:bg-zinc-50 cursor-pointer text-xs"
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
                    ? safeFormatDistanceToNow(quotedPost.createdAt, { addSuffix: false })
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
                    <DialogTitle className="text-lg font-bold">Quote Post</DialogTitle>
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
                        placeholder="Add a comment..."
                        className="resize-none border-0 focus-visible:ring-0 px-0 py-2 shadow-none min-h-[80px] text-lg bg-transparent"
                        value={quoteContent}
                        rows={3}
                        onChange={(e) => {
                          setQuoteContent(e.target.value);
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
                            {post.createdAt ? safeFormatDistanceToNow(post.createdAt, { addSuffix: false }) : ""}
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
