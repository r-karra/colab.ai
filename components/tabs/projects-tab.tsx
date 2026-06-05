'use client';

import React, { useState, useEffect } from 'react';
import { 
  PlusCircle, 
  FileText, 
  Database, 
  Search, 
  ChevronRight 
} from 'lucide-react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  setDoc, 
  doc, 
  limit 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogTrigger, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter 
} from '@/components/ui/dialog';
import { ProjectDetailComponent } from '../project-detail';

export function ProjectsTab({ user, profile }: { user: any; profile: any }) {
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
        } catch (pdfError) {
          console.error("PDF extraction error:", pdfError);
          if (!isPdf) {
            content = await file.text();
          } else {
             content = "Extraction failed.";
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
      where("type", "==", "proposal")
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
        profile={profile}
        onBack={() => setSelectedProject(null)}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="py-12 md:py-16 border-b border-gray-100 mb-12">
        <h1 className="text-4xl md:text-6xl font-display font-medium tracking-tight text-gray-900 mb-6">
          Exploration Lab
        </h1>
        <p className="max-w-2xl text-lg md:text-xl text-gray-500 leading-relaxed font-sans font-light">
          We translate discovery into real-world impact. Research papers, datasets, and projects focusing on human wellbeing.
        </p>
        
        <div className="mt-10 flex flex-wrap gap-4 items-center">
          {user && (
            profile?.role === "developer" ? (
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-[#4285F4] hover:bg-[#3367D6] text-white rounded-full px-8 py-6 h-auto text-lg font-medium shadow-none">
                    Propose a Project
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogTitle>New Research Project</DialogTitle>
                  <div className="grid gap-6">
                    <Input
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="Project Title"
                    />
                    <Textarea
                      value={projectDesc}
                      onChange={(e) => setProjectDesc(e.target.value)}
                      placeholder="Description..."
                    />
                  </div>
                  <DialogFooter>
                    <Button onClick={handleCreateProject}>Launch</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            ) : null
          )}

          <div className="flex bg-gray-100/50 p-1 rounded-full border border-gray-200">
            <button 
              onClick={() => setProjectView("projects")}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${projectView === "projects" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"}`}
            >
              Projects
            </button>
            <button 
              onClick={() => setProjectView("proposals")}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${projectView === "proposals" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"}`}
            >
              Proposals
            </button>
          </div>
        </div>
      </div>

      <div className="pb-12">
        {projectView === "projects" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                user={user}
                onClick={() => setSelectedProject(project)}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {proposals.map((proposal) => (
              <ResearchProposalCard 
                key={proposal.id} 
                proposal={proposal} 
                onClick={() => setSelectedProposal(proposal)} 
              />
            ))}
          </div>
        )}
      </div>

      <div className="mt-20 pt-20 border-t border-gray-100">
        <h2 className="text-3xl font-display font-medium text-gray-900 mb-12">Community Resources</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
           <div>
              <div className="flex items-center gap-2 mb-8 text-[#4285F4]">
                <FileText className="w-5 h-5" />
                <h3 className="font-sans font-bold uppercase tracking-[0.2em] text-[10px]">Publications</h3>
              </div>
              <div className="space-y-2">
                {communityPapers.map(paper => (
                  <ResourceItem key={paper.id} title={paper.title} type="Research" url={paper.url} />
                ))}
              </div>
           </div>
           <div>
              <div className="flex items-center gap-2 mb-8 text-[#34A853]">
                <Database className="w-5 h-5" />
                <h3 className="font-sans font-bold uppercase tracking-[0.2em] text-[10px]">Open Data</h3>
              </div>
              <div className="space-y-2">
                {communityDatasets.map(dataset => (
                  <ResourceItem key={dataset.id} title={dataset.title} type="Dataset" url={dataset.url} />
                ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function ResourceItem({ title, type, url }: { title: string; type: string; url?: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="group flex flex-col items-start py-6 border-b border-gray-100 hover:bg-gray-50/50 transition-all px-2 -mx-2 rounded-lg">
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{type}</span>
      <h4 className="text-xl font-sans font-medium text-gray-900 group-hover:text-[#4285F4] transition-colors">{title}</h4>
      <div className="mt-4 flex items-center text-[#4285F4] opacity-0 group-hover:opacity-100 transition-all font-bold text-xs uppercase">
        <span>View report</span>
        <ChevronRight className="w-4 h-4 ml-1" />
      </div>
    </a>
  );
}

function ResearchProposalCard({ proposal, onClick }: { proposal: any; onClick: () => void }) {
  return (
    <div onClick={onClick} className="group cursor-pointer space-y-4 pb-10 border-b border-gray-100 hover:border-gray-900 transition-all">
      <h3 className="text-2xl font-display font-medium text-gray-900 line-clamp-2 truncate">{proposal.proposalData?.problem}</h3>
      <p className="text-base text-gray-500 line-clamp-3">{proposal.proposalData?.solution}</p>
      <div className="flex items-center text-sm font-bold text-gray-900 group-hover:translate-x-2 transition-transform">
        Explore <ChevronRight className="w-4 h-4 ml-1 text-[#4285F4]" />
      </div>
    </div>
  );
}

function ProjectCard({ project, user, onClick }: { project: any; user: any; onClick: () => void }) {
  return (
    <div className="group cursor-pointer flex flex-col h-full border-b border-gray-100 pb-12 hover:border-gray-900 transition-all" onClick={onClick}>
      <div className="relative aspect-video mb-8 bg-gray-100 overflow-hidden rounded-sm">
        <Badge className="absolute top-4 left-4 uppercase text-[10px] bg-[#4285F4] text-white border-0">{project.focus}</Badge>
      </div>
      <h3 className="text-2xl font-display font-medium text-gray-900 mb-4 group-hover:text-[#4285F4]">{project.name}</h3>
      <p className="text-base text-gray-500 line-clamp-3 mb-4">{project.description}</p>
      <div className="mt-auto flex items-center justify-between text-xs font-bold uppercase tracking-widest">
        <span>{project.status}</span>
        <ChevronRight className="w-4 h-4 text-[#4285F4]" />
      </div>
    </div>
  );
}
