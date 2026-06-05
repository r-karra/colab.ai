'use client';

import React, { useState, useEffect } from 'react';
import { 
  onSnapshot, 
  doc, 
  updateDoc 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { X } from 'lucide-react';

export function ProfileTab({ user }: { user: any }) {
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
    setBioText(profile?.bio || "");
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
      );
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
