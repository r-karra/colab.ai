'use client';

import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { safeFormatDistanceToNow } from '@/lib/date';

export function CommunityTab() {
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
                      {u.createdAt ? safeFormatDistanceToNow(u.createdAt) : ""} ago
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
