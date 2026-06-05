'use client';

import React, { useState } from 'react';
import { Sparkles, Crown, Cpu, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { updateDoc, doc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';

export function OnboardingScreen({ user, onComplete }: { user: any; onComplete: (role: string, isChristian: boolean) => void }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSelect = async (role: string, isChristian: boolean) => {
    setIsSubmitting(true);
    try {
      await updateDoc(doc(db, "users", user.uid), {
        role,
        isChristianDeveloper: isChristian,
        acceptedChristianTerms: isChristian,
        onboardingCompleted: true,
        updatedAt: Date.now()
      });
      onComplete(role, isChristian);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 py-8 px-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="w-16 h-16 bg-zinc-900 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-zinc-950/10">
          <Sparkles className="w-8 h-8 text-blue-400" />
        </div>
        <h2 className="text-3xl md:text-5xl font-display font-medium tracking-tight text-zinc-900 leading-tight">
          Tailor Your Fellowship style on GraceCode
        </h2>
        <p className="text-zinc-500 text-sm md:text-base leading-relaxed">
          GraceCode is a collaborative space translating wellbeing and environmental engineering into real-world impact. Tell us how you wish to operate in the ecosystem.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Christian Developer Card */}
        <div className="bg-white border-2 border-slate-900 border-dashed rounded-3xl p-6 flex flex-col justify-between hover:shadow-xl transition-all h-full relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10"></div>
          <div className="space-y-6">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 animate-pulse">
                <h3 className="text-xl font-bold font-display text-zinc-900">Christian Dev</h3>
                <Badge className="bg-blue-100 text-blue-800 border-0 hover:bg-blue-100 font-mono text-[9px] uppercase font-bold tracking-wider rounded-md">Fellowship</Badge>
              </div>
              <p className="text-zinc-500 text-xs mt-2 leading-relaxed font-light">
                Align code with faith. Develop Wellbeing & Environmental apps, read timely Bible devotions, and engage in daily prayer matching across the globe.
              </p>
            </div>
            
            <div className="space-y-3 pt-2 text-[11px] border-t border-zinc-100 font-mono">
              <div className="flex justify-between">
                <span className="text-zinc-400">DAILY BIBLE LOCK</span>
                <span className="text-blue-600 font-bold uppercase">Timely Gate</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">GLOBAL PRAYERS</span>
                <span className="text-blue-600 font-bold uppercase">Arranged Matches</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">DEV ENVIRONMENT</span>
                <span className="text-zinc-650 font-bold uppercase">Fully Unlocked</span>
              </div>
            </div>
          </div>

          <div className="pt-8">
            <Button
              onClick={() => handleSelect("developer", true)}
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 rounded-xl transition-all shadow-md cursor-pointer text-xs border-0"
            >
              Accept Christian Terms & Enter
            </Button>
            <p className="text-[9px] text-zinc-400 font-medium text-center mt-2.5">
              Subject to Matthew 16:26 spiritual checks.
            </p>
          </div>
        </div>

        {/* General Developer Card */}
        <div className="bg-white border border-zinc-200 rounded-3xl p-6 flex flex-col justify-between hover:shadow-xl transition-all h-full relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-zinc-500/5 rounded-full blur-2xl group-hover:bg-zinc-500/10"></div>
          <div className="space-y-6">
            <div className="w-12 h-12 bg-zinc-100 text-zinc-800 rounded-xl flex items-center justify-center">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-display text-zinc-900">General Developer</h3>
              <p className="text-zinc-500 text-xs mt-2 leading-relaxed font-light">
                Focus on open-source scaling. Build environmental models, carbon offset projects, and health trackers with high autonomy. No spiritual requirements.
              </p>
            </div>
            
            <div className="space-y-3 pt-2 text-[11px] border-t border-zinc-100 font-mono">
              <div className="flex justify-between">
                <span className="text-zinc-400">DAILY BIBLE LOCK</span>
                <span className="text-zinc-400 font-bold uppercase">Skipped</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">GLOBAL PRAYERS</span>
                <span className="text-zinc-400 font-bold uppercase">None</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">DEV ENVIRONMENT</span>
                <span className="text-zinc-650 font-bold uppercase">Fully Unlocked</span>
              </div>
            </div>
          </div>

          <div className="pt-8">
            <Button
              onClick={() => handleSelect("developer", false)}
              disabled={isSubmitting}
              className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold h-12 rounded-xl transition-all cursor-pointer text-xs border-0"
            >
              Join as Developer
            </Button>
            <p className="text-[9px] text-zinc-400 font-medium text-center mt-2.5">
              Bypass spiritual manna locks.
            </p>
          </div>
        </div>

        {/* Guest/Viewer Card */}
        <div className="bg-white border border-zinc-200 rounded-3xl p-6 flex flex-col justify-between hover:shadow-xl transition-all h-full relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-zinc-500/5 rounded-full blur-2xl group-hover:bg-zinc-500/10"></div>
          <div className="space-y-6">
            <div className="w-12 h-12 bg-zinc-100 text-zinc-800 rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-display text-zinc-900">Guest / Viewer</h3>
              <p className="text-zinc-500 text-xs mt-2 leading-relaxed font-light">
                Browse our open research publications, read community documentations, utilize open datasets, and track sustainability milestones.
              </p>
            </div>
            
            <div className="space-y-3 pt-2 text-[11px] border-t border-zinc-100 font-mono">
              <div className="flex justify-between">
                <span className="text-zinc-400">DAILY BIBLE LOCK</span>
                <span className="text-zinc-400 font-bold uppercase">Skipped</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">DEV RANGE</span>
                <span className="text-rose-500 font-bold uppercase">Read Only</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">RESOURCE SHELF</span>
                <span className="text-emerald-600 font-bold uppercase">Full View</span>
              </div>
            </div>
          </div>

          <div className="pt-8">
            <Button
              onClick={() => handleSelect("viewer", false)}
              disabled={isSubmitting}
              className="w-full bg-zinc-100 text-zinc-800 hover:bg-zinc-200 hover:text-zinc-900 font-bold h-12 rounded-xl transition-all cursor-pointer text-xs"
              variant="outline"
            >
              Browse as Member
            </Button>
            <p className="text-[9px] text-zinc-400 font-medium text-center mt-2.5">
              Read-only technical environments.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
