'use client';

import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  updateDoc, 
  doc 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';
import { safeFormatDistanceToNow } from '@/lib/date';

export function NotificationsTab({ user }: { user: any }) {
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
                      {safeFormatDistanceToNow(notif.createdAt, { addSuffix: true })}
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
