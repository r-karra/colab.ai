'use client';

import React, { useState, useEffect } from "react";
import {
  Home,
  Users,
  FolderKanban,
  LogIn,
  LogOut,
  UserCircle,
  Bell,
  Sparkles,
  Cpu,
  BookOpen,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/components/firebase-provider";
import {
  doc,
  onSnapshot
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

// Internal Components
import { OnboardingScreen } from "@/components/onboarding-screen";
import { BibleReadingGate } from "@/components/bible-reading-gate";
import { NavItem, MobileNavItem } from "@/components/navigation";

// Tabs
import { FeedTab } from "@/components/tabs/feed-tab";
import { ProjectsTab } from "@/components/tabs/projects-tab";
import { CommunityTab } from "@/components/tabs/community-tab";
import { ProfileTab } from "@/components/tabs/profile-tab";
import { NotificationsTab } from "@/components/tabs/notifications-tab";

export function AppShellContent() {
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
          
          if (profile.isChristianDeveloper) {
            const today = new Date().toISOString().split('T')[0];
            const hasNotReadToday = profile.lastReadingCompletedDate !== today;
            setIsReadingPlanGateActive(hasNotReadToday);
          } else {
            setIsReadingPlanGateActive(false);
          }
        } else {
          setUserProfile(null);
          setIsReadingPlanGateActive(false);
        }
      }, (error) => handleFirestoreError(error, OperationType.GET, `users/${user?.uid}`));
      return () => unsubscribe();
    } else {
      setUserProfile(null);
      setIsReadingPlanGateActive(false);
    }
  }, [user]);

  if (loading || (user && !userProfile)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50/50">
        <Loader2 className="w-8 h-8 text-zinc-900 animate-spin mb-4" />
        <p className="text-xs text-zinc-500 font-mono tracking-wider uppercase">Loading Fellowship Hub...</p>
      </div>
    );
  }

  const renderContent = () => {
    if (user && !userProfile?.onboardingCompleted) {
      return (
        <OnboardingScreen 
          user={user} 
          onComplete={(role, isChristian) => {
            setUserProfile((prev: any) => ({
              ...prev,
              role,
              isChristianDeveloper: isChristian,
              acceptedChristianTerms: isChristian,
              onboardingCompleted: true,
            }));
          }} 
        />
      );
    }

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
          <div className="bg-gradient-to-br from-zinc-900 via-zinc-800 to-black text-white rounded-3xl p-8 md:p-12 mb-8 overflow-hidden relative shadow-xl shadow-zinc-950/10 border border-zinc-800">
            <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 pointer-events-none hidden md:block" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '16px 16px' }} />
            <div className="relative z-10 max-w-2xl space-y-6">
              <Badge className="bg-white/10 hover:bg-white/10 text-blue-400 border-0 text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full font-mono">
                Developer Fellowship
              </Badge>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-sans font-medium tracking-tight text-white leading-tight">
                Welcome to GraceCode Network
              </h2>
              <p className="text-zinc-300 text-base md:text-lg font-sans font-light leading-relaxed">
                A collaborative space for developers to build software focused on human wellbeing and environmental protection.
              </p>
              <div className="pt-4">
                <Button
                  onClick={signIn}
                  className="bg-blue-500 text-white hover:bg-blue-600 rounded-full px-8 py-6 h-auto text-base font-semibold shadow-lg shadow-blue-500/10 active:scale-95 transition-all cursor-pointer border-0"
                >
                  Join the Network
                </Button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "feed" && <FeedTab user={user} profile={userProfile} />}
        {activeTab === "projects" && <ProjectsTab user={user} profile={userProfile} />}
        {activeTab === "community" && <CommunityTab />}
        {activeTab === "profile" && user && <ProfileTab user={user} />}
        {activeTab === "notifications" && user && <NotificationsTab user={user} />}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50/50 flex flex-col md:flex-row font-sans w-full antialiased text-zinc-900">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-68 bg-white border-r border-zinc-150/80 sticky top-0 h-screen p-5 justify-between select-none">
        <div className="space-y-8">
          <div className="flex items-center space-x-3 px-2">
            <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center shadow-lg shadow-zinc-900/10 transition-transform hover:scale-105 duration-300">
              <span className="text-white font-sans font-semibold text-lg">GC</span>
            </div>
            <div>
              <h1 className="text-lg font-sans font-semibold tracking-tight text-zinc-900 leading-none">
                GraceCode
              </h1>
              <span className="text-[10px] text-zinc-400 font-mono tracking-wider uppercase font-medium mt-1 inline-block">Network</span>
            </div>
          </div>

          <nav className="space-y-1.5 px-0.5">
            <NavItem
              icon={<Home className="w-4.5 h-4.5" />}
              label="Home Feed"
              active={activeTab === "feed"}
              onClick={() => setActiveTab("feed")}
            />
            <NavItem
              icon={<FolderKanban className="w-4.5 h-4.5" />}
              label="Projects"
              active={activeTab === "projects"}
              onClick={() => setActiveTab("projects")}
            />
            <NavItem
              icon={<Users className="w-4.5 h-4.5" />}
              label="Network"
              active={activeTab === "community"}
              onClick={() => setActiveTab("community")}
            />
            {user && (
              <NavItem
                icon={<UserCircle className="w-4.5 h-4.5" />}
                label="My Profile"
                active={activeTab === "profile"}
                onClick={() => setActiveTab("profile")}
              />
            )}
            <NavItem
              icon={<Bell className="w-4.5 h-4.5" />}
              label="Notifications"
              active={activeTab === "notifications"}
              onClick={() => setActiveTab("notifications")}
            />
          </nav>
        </div>

        <div className="pt-4 border-t border-zinc-100">
          {user ? (
            <div className="flex items-center justify-between bg-zinc-50/50 p-2.5 rounded-2xl border border-zinc-100/50">
              <div className="flex items-center space-x-2.5 overflow-hidden">
                <Avatar className="w-9 h-9 border border-zinc-200">
                  <AvatarImage src={user.photoURL || undefined} />
                  <AvatarFallback className="bg-zinc-100 text-xs">
                    {user.displayName?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col truncate">
                  <span className="text-sm font-semibold truncate text-zinc-900 leading-none mb-1">
                    {user.displayName}
                  </span>
                  <span className="text-[9px] text-zinc-500 font-mono">
                    Verified Developer
                  </span>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={signOut} 
                className="w-8 h-8 rounded-xl"
              >
                <LogOut className="w-3.5 h-3.5" />
              </Button>
            </div>
          ) : (
            <Button 
              className="w-full bg-zinc-900 text-white rounded-xl py-5 h-auto font-medium" 
              onClick={signIn}
            >
              <LogIn className="w-4 h-4 mr-2" /> Sign In
            </Button>
          )}
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-h-[100dvh] md:min-h-screen relative pb-20 md:pb-0 max-w-full">
        <header className="md:hidden h-16 flex items-center justify-between px-6 bg-white/80 backdrop-blur-md border-b border-zinc-100 z-10 sticky top-0">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
              <span className="text-white text-xs">GC</span>
            </div>
            <h1 className="text-base font-semibold text-zinc-900">GraceCode</h1>
          </div>
          {user ? (
            <Avatar className="w-8 h-8" onClick={signOut}>
              <AvatarImage src={user.photoURL || undefined} />
              <AvatarFallback className="bg-zinc-100 text-xs">
                {user.displayName?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
          ) : (
            <Button variant="ghost" size="sm" onClick={signIn}>Sign In</Button>
          )}
        </header>

        <div className="flex-1 p-4 md:p-8 lg:p-10 overflow-y-auto w-full">
          {renderContent()}
        </div>

        <nav className="md:hidden fixed bottom-4 left-4 right-4 bg-white shadow-xl flex justify-around items-center h-14 rounded-2xl z-20 px-2 border border-zinc-150">
          <MobileNavItem
            icon={<Home className="w-5 h-5" />}
            label="Feed"
            active={activeTab === "feed"}
            onClick={() => setActiveTab("feed")}
          />
          <MobileNavItem
            icon={<FolderKanban className="w-5 h-5" />}
            label="Projects"
            active={activeTab === "projects"}
            onClick={() => setActiveTab("projects")}
          />
          <MobileNavItem
            icon={<Users className="w-5 h-5" />}
            label="Network"
            active={activeTab === "community"}
            onClick={() => setActiveTab("community")}
          />
          {user && (
            <MobileNavItem
              icon={<Bell className="w-5 h-5" />}
              label="Alerts"
              active={activeTab === "notifications"}
              onClick={() => setActiveTab("notifications")}
            />
          )}
          {user && (
            <MobileNavItem
              icon={<UserCircle className="w-5 h-5" />}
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
