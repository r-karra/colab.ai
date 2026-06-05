'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { BookOpen, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { updateDoc, doc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';

const READING_PLANS = [
  { id: "proverbs", name: "Daily Proverbs", description: "A chapter of wisdom every day from the Book of Proverbs.", duration: 31, book: "Proverbs" },
  { id: "john", name: "Gospel of John", description: "Walk through the life of Jesus with John.", duration: 21, book: "John" },
  { id: "psalms", name: "Comfort in Psalms", description: "Daily peace from the Book of Psalms.", duration: 150, book: "Psalms" }
];

export function BibleReadingGate({ user, profile, onComplete }: { user: any; profile: any; onComplete: () => void }) {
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
      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto">
        <div className="text-center space-y-6 max-w-2xl mx-auto py-12">
          <div className="w-20 h-20 bg-zinc-900 text-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-zinc-950/10">
            <BookOpen className="w-10 h-10" />
          </div>
          <h2 className="text-3xl md:text-5xl font-display font-semibold tracking-tight text-zinc-900 leading-none">Spiritual First.</h2>
          
          <div className="p-8 bg-zinc-900 border border-zinc-50 rounded-3xl shadow-xl shadow-zinc-950/10 text-white leading-relaxed relative overflow-hidden text-center">
            <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '12px 12px' }} />
            <p className="relative z-10 font-serif italic text-lg md:text-xl text-zinc-100">
               &quot;For what can a man give in exchange for his soul?&quot;
            </p>
            <p className="mt-4 text-zinc-400 text-sm font-mono tracking-wider">— Matthew 16:26</p>
          </div>
          
          <p className="text-zinc-500 font-medium text-sm md:text-base">
            Choose your daily reading path. Success and peace come from daily meditation on His word.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {READING_PLANS.map((plan) => (
            <div 
              key={plan.id} 
              className="bg-white hover:border-zinc-300 border border-zinc-200 transition-all cursor-pointer group shadow-sm hover:shadow-md hover:-translate-y-1 h-full flex flex-col rounded-3xl p-6 overflow-hidden relative" 
              onClick={() => handleSelectPlan(plan.id)}
            >
              <div className="flex-1 text-center relative z-10 pt-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="w-14 h-14 bg-zinc-50 border border-zinc-100 text-zinc-850 rounded-2xl flex items-center justify-center mb-4 mx-auto group-hover:scale-105 transition-transform duration-300">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-display font-semibold text-zinc-900 leading-tight">{plan.name}</h3>
                  <p className="text-zinc-500 text-xs leading-relaxed font-light">{plan.description}</p>
                </div>
                <div className="text-xs font-mono font-medium text-zinc-400 mt-6 bg-zinc-50/50 py-1.5 rounded-xl border border-zinc-100/50">
                  {plan.duration} Days
                </div>
              </div>
              <div className="pt-6 relative z-10 w-full mt-auto">
                <Button className="w-full bg-zinc-900 text-white hover:bg-zinc-800 rounded-2xl h-11 font-semibold transition-all border-0 cursor-pointer text-xs">
                  Select Path
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const currentPlan = READING_PLANS.find(p => p.id === selectedPlanId);

  return (
    <div className="space-y-8 animate-in fade-in duration-750 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 px-4">
        <div className="text-center sm:text-left space-y-2">
          <Badge className="bg-zinc-900 text-white border-0 px-3 py-1 rounded-full font-semibold font-mono tracking-wider text-[9px]">DAILY MANNA</Badge>
          <h2 className="text-2xl md:text-3xl font-display font-semibold text-zinc-900 tracking-tight">Day {profile?.readingPlanDay || 1}: {currentPlan?.name}</h2>
        </div>
        <Button variant="outline" size="sm" onClick={() => setSelectedPlanId(null)} className="text-zinc-500 hover:text-rose-500 hover:border-rose-100 p-5 rounded-2xl font-semibold border-zinc-200 text-xs cursor-pointer">
          Reset Path
        </Button>
      </div>

      <Card className="overflow-hidden border border-zinc-200 shadow-xl shadow-zinc-950/5 rounded-3xl bg-white">
        <div className="bg-zinc-900 px-6 py-4 flex items-center justify-between border-b border-zinc-800">
          <div className="flex items-center space-x-2.5">
             <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
             <span className="font-semibold text-zinc-300 tracking-[0.1em] uppercase text-[9px] font-mono">Sacred Scripture</span>
          </div>
          <Badge variant="outline" className="bg-white/5 text-zinc-400 border-zinc-700 font-medium px-3 py-0.5 rounded-full text-[10px] font-mono">World English Bible</Badge>
        </div>
        <CardContent className="p-8 md:p-16 lg:p-20 bg-[#FCFAF2]/60">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-6">
              <div className="w-12 h-12 border-2 border-zinc-200 border-t-zinc-900 rounded-full animate-spin"></div>
              <p className="text-zinc-500 font-mono tracking-wider uppercase text-[10px] animate-pulse">Retrieving Word...</p>
            </div>
          ) : readingData ? (
            <div className="max-w-3xl mx-auto space-y-10">
              <div className="text-center space-y-2">
                <h3 className="text-3xl md:text-5xl font-serif font-semibold text-zinc-900 tracking-tight">{readingData.reference}</h3>
                <div className="w-16 h-1 bg-zinc-200 mx-auto mt-4 rounded-full"></div>
              </div>
              <div className="space-y-8 text-xl md:text-2xl text-zinc-800 leading-relaxed font-serif text-center selection:bg-amber-100">
                {readingData.text.split("\n").filter((line: string) => line.trim()).map((paragraph: string, idx: number) => (
                   <p key={idx} className="italic text-zinc-800">
                     {paragraph.replace(/[0-9]+:[0-9]+/, "")}
                   </p>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-20">
               <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                 <X className="w-8 h-8" />
               </div>
               <p className="text-zinc-900 font-semibold text-lg mb-4 tracking-tight">The connection to the Word was interrupted.</p>
               <Button className="bg-zinc-900 hover:bg-zinc-800 text-white px-6 h-11 rounded-2xl font-semibold cursor-pointer text-xs" onClick={() => fetchReading(selectedPlanId!, profile?.readingPlanDay || 1)}>Restore Connection</Button>
            </div>
          )}
        </CardContent>
        <CardFooter className="bg-zinc-50/50 p-8 md:p-12 flex flex-col items-center space-y-6 border-t border-zinc-100">
          <div className="max-w-md text-center space-y-1.5">
            <p className="text-zinc-500 font-mono tracking-widest text-[9px] uppercase font-bold">Today&apos;s Meditation</p>
            <p className="text-sm md:text-base text-zinc-600 font-serif italic">&quot;Every person should follow and obey God&apos;s word to come closer to Him everyday.&quot;</p>
          </div>
          <Button 
            className="w-full max-w-sm bg-zinc-900 hover:bg-zinc-800 text-white font-semibold h-14 rounded-2xl text-base shadow-lg shadow-zinc-900/10 hover:shadow-none transition-all active:scale-[0.98] border-0 cursor-pointer"
            onClick={handleCompleteToday}
            disabled={isFinishing || loading || !readingData}
          >
            {isFinishing ? "Completing Meditations..." : "CONCLUDE READING"}
          </Button>
          <div className="flex items-center space-x-2 text-zinc-400 font-semibold tracking-wide text-[10px] font-mono">
             <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
             <span>Home Feed unlocks upon sealing scripture</span>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
