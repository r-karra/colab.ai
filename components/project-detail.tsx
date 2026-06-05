'use client';

import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  PlusCircle, 
  FileText, 
  Database, 
  Sparkles, 
  BrainCircuit, 
  CheckCircle2, 
  Code2, 
  Cloud, 
  DatabaseBackup, 
  History, 
  MessageSquare, 
  Send, 
  Users, 
  Pencil, 
  Trash2, 
  ExternalLink, 
  Lock, 
  Unlock, 
  MoreVertical, 
  X,
  Target,
  Rocket
} from 'lucide-react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  writeBatch,
  limit
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { 
  DropdownMenu, 
  DropdownMenuTrigger, 
  DropdownMenuContent, 
  DropdownMenuItem 
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { safeFormatDistanceToNow } from '@/lib/date';

export function ProjectDetailComponent({
  project,
  user,
  profile,
  onBack,
}: {
  project: any;
  user: any;
  profile: any;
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
      where("projectId", "==", project.id)
    );
    return onSnapshot(q, (snapshot) => {
      setProjectPapers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, "papers"));
  }, [project.id]);

  useEffect(() => {
    const q = query(
      collection(db, "datasets"),
      where("projectId", "==", project.id)
    );
    return onSnapshot(q, (snapshot) => {
      setProjectDatasets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)));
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

  const isAdmin = profile?.role === "developer";
  const isOwner = user?.uid === project.ownerId;
  const isEditor = isAdmin; // Simplified for extraction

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
      handleFirestoreError(e, OperationType.CREATE, `projects/${project.id}/milestones`);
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
      handleFirestoreError(e, OperationType.UPDATE, `projects/${project.id}/milestones/${milestone.id}`);
    }
  };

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
      handleFirestoreError(e, OperationType.CREATE, `projects/${project.id}/requests`);
    } finally {
      setIsRequesting(false);
    }
  };

  useEffect(() => {
    if (!project.id) return;
    const q = query(
      collection(db, "projects", project.id, "activity"),
      orderBy("createdAt", "desc"),
    );
    return onSnapshot(q, (snapshot) => {
      setActivities(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
  }, [project.id]);

  useEffect(() => {
    if (!project.id) return;
    const q = query(
      collection(db, "projects", project.id, "discussions"),
      orderBy("createdAt", "desc"),
    );
    return onSnapshot(q, (snapshot) => {
      setDiscussions(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
  }, [project.id]);

  useEffect(() => {
    if (!project.id) return;
    const q = query(
      collection(db, "projects", project.id, "milestones"),
      orderBy("createdAt", "asc"),
    );
    return onSnapshot(q, (snapshot) => {
      setMilestones(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
  }, [project.id]);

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
            <Badge variant="outline" className="text-xs px-2.5 py-0.5 uppercase font-bold tracking-wider border-gray-300 text-gray-700">
              {project.status}
            </Badge>
            <Badge className={`text-xs px-2.5 py-0.5 uppercase font-bold tracking-wider ${project.focus === "environment" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"}`}>
              {project.focus}
            </Badge>
          </div>
        </div>

        {!isOwner && (
          <Button
            className={hasRequested ? "bg-gray-100 text-gray-600" : "bg-black text-white"}
            onClick={handleRequestCollaboration}
            disabled={isRequesting || hasRequested}
          >
            {hasRequested ? "Request Sent" : "Request to Collaborate"}
          </Button>
        )}
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="w-full justify-start border-b border-gray-200 bg-transparent p-0 h-10 mb-8 overflow-x-auto">
          <TabsTrigger value="overview" className="border-b-2 border-transparent data-[state=active]:border-black rounded-none">Overview</TabsTrigger>
          <TabsTrigger value="activity" className="border-b-2 border-transparent data-[state=active]:border-black rounded-none">Discussions</TabsTrigger>
          <TabsTrigger value="papers" className="border-b-2 border-transparent data-[state=active]:border-black rounded-none">Papers</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">About Project</h3>
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{project.description}</p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Milestones</h3>
            <div className="space-y-2">
              {milestones.map((m) => (
                <div key={m.id} className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-lg">
                   <div 
                    onClick={() => handleToggleMilestone(m)}
                    className={`w-5 h-5 rounded border ${m.completed ? 'bg-black border-black' : 'border-gray-300'} flex items-center justify-center cursor-pointer`}
                   >
                     {m.completed && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                   </div>
                   <span className={`text-sm ${m.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>{m.title}</span>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="activity">
           <div className="space-y-6">
              <div className="flex gap-4">
                <Textarea 
                  placeholder="Ask a question or share an update..."
                  value={newDiscussion}
                  onChange={(e) => setNewDiscussion(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>
              <div className="space-y-4">
                {discussions.map(d => (
                  <div key={d.id} className="p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
                    <p className="text-sm text-gray-800">{d.content}</p>
                    <p className="text-[10px] text-gray-400 mt-2">{safeFormatDistanceToNow(d.createdAt)} ago</p>
                  </div>
                ))}
              </div>
           </div>
        </TabsContent>

        <TabsContent value="papers">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projectPapers.map(p => (
              <div key={p.id} className="p-4 bg-white border border-gray-100 rounded-xl">
                <h4 className="font-bold text-gray-900">{p.title}</h4>
                <a href={p.url} className="text-blue-500 text-xs hover:underline mt-1 block">View Resource</a>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
