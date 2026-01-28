
import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Video, 
  Sparkles,
  X,
  AlertCircle,
  Zap,
  ArrowRight,
  Globe
} from 'lucide-react';
import { Project, VideoStyle, AspectRatio, Resolution, Scene } from './types';
import { GeminiService, checkApiKey, openApiKeySelection } from './services/gemini';

// Sub-components
import Header from './components/Header';
import Editor from './components/Editor';
import ProjectList from './components/ProjectList';
import LandingPage from './components/LandingPage';

const App: React.FC = () => {
  const [view, setView] = useState<'landing' | 'dashboard' | 'editor'>('landing');
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [magicPrompt, setMagicPrompt] = useState<string>('');
  const [isMagicLoading, setIsMagicLoading] = useState<boolean>(false);

  useEffect(() => {
    const verifyKey = async () => {
      const exists = await checkApiKey();
      setHasApiKey(exists);
    };
    verifyKey();
  }, []);

  const handleMagicCreate = async () => {
    if (!magicPrompt.trim()) return;
    if (!hasApiKey) {
      await openApiKeySelection();
      setHasApiKey(true);
      return;
    }

    setIsMagicLoading(true);
    const gemini = new GeminiService();
    try {
      const partial = await gemini.magicPromptToProject(magicPrompt);
      const newProject: Project = {
        id: Math.random().toString(36).substr(2, 9),
        title: partial.title || 'Magic Generation',
        style: (partial.style as VideoStyle) || VideoStyle.EXPLAINER,
        aspectRatio: (partial.aspectRatio as AspectRatio) || AspectRatio.LANDSCAPE,
        resolution: Resolution.STANDARD_1080P,
        targetLanguage: partial.targetLanguage || 'English',
        brandKitEnabled: false,
        scenes: (partial.scenes as Scene[]) || []
      };
      setProjects(prev => [newProject, ...prev]);
      setActiveProject(newProject);
      setView('editor');
      setMagicPrompt('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsMagicLoading(false);
    }
  };

  const handleCreateProject = () => {
    if (!hasApiKey) {
      openApiKeySelection().then(() => setHasApiKey(true));
      return;
    }
    const newProject: Project = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'Untitled Project',
      style: VideoStyle.EXPLAINER,
      aspectRatio: AspectRatio.LANDSCAPE,
      resolution: Resolution.STANDARD_1080P,
      targetLanguage: 'English',
      brandKitEnabled: false,
      scenes: []
    };
    setProjects(prev => [newProject, ...prev]);
    setActiveProject(newProject);
    setView('editor');
  };

  const handleOpenProject = (project: Project) => {
    setActiveProject(project);
    setView('editor');
  };

  const handleSaveProject = (updated: Project) => {
    setProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
    setActiveProject(updated);
  };

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-white overflow-hidden font-inter selection:bg-indigo-500/30">
      {view === 'landing' && <LandingPage onStart={() => setView('dashboard')} />}
      
      {view === 'dashboard' && (
        <div className="flex-1 flex flex-col">
          <Header onNewProject={handleCreateProject} />
          <main className="flex-1 overflow-y-auto p-12 custom-scrollbar">
            <div className="max-w-5xl mx-auto">
              
              {/* Magic Command Section */}
              <div className="mb-16 relative">
                 <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-3xl blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
                 <div className="relative bg-[#111] border border-white/5 rounded-3xl p-8 flex flex-col gap-6 shadow-2xl">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                          <Zap size={22} className="text-white fill-white" />
                       </div>
                       <div>
                          <h2 className="text-xl font-black italic uppercase tracking-tighter">Command Center</h2>
                          <p className="text-gray-500 text-[10px] uppercase tracking-widest font-bold">Natural Language Video Architect</p>
                       </div>
                    </div>
                    
                    <div className="flex gap-3">
                       <div className="flex-1 relative">
                          <input 
                            value={magicPrompt}
                            onChange={(e) => setMagicPrompt(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleMagicCreate()}
                            placeholder="Type a command: 'Create a 60s real estate video in Urdu with futuristic visuals'..."
                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-gray-600 pr-12"
                          />
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-700">
                             <Sparkles size={18} />
                          </div>
                       </div>
                       <button 
                        onClick={handleMagicCreate}
                        disabled={isMagicLoading || !magicPrompt.trim()}
                        className="px-8 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-indigo-600/20"
                       >
                          {isMagicLoading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
                          GENERATE
                       </button>
                    </div>

                    <div className="flex gap-4">
                       <CommandTag icon={<Globe size={12}/>} label="Auto-Locate Language" />
                       <CommandTag icon={<Video size={12}/>} label="Auto-Scene Selection" />
                       <CommandTag icon={<Sparkles size={12}/>} label="Magic Style Sync" />
                    </div>
                 </div>
              </div>

              <div className="flex justify-between items-end mb-8">
                <div>
                  <h1 className="text-4xl font-black tracking-tighter italic uppercase">Studio Projects</h1>
                  <p className="text-gray-500 text-xs uppercase tracking-widest font-bold mt-1">Cloud synchronized & production ready</p>
                </div>
                <button 
                  onClick={handleCreateProject}
                  className="bg-white/5 border border-white/10 hover:bg-white/10 text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-black uppercase tracking-widest text-[10px] transition-all"
                >
                  <Plus size={16} />
                  Manual Build
                </button>
              </div>
              <ProjectList projects={projects} onOpen={handleOpenProject} />
            </div>
          </main>
        </div>
      )}

      {view === 'editor' && activeProject && (
        <Editor 
          project={activeProject} 
          onBack={() => setView('dashboard')} 
          onSave={handleSaveProject}
        />
      )}

      {!hasApiKey && view !== 'landing' && (
        <div className="fixed bottom-6 right-6 z-[100] animate-in slide-in-from-right-10 duration-500">
          <div className="bg-[#1a1a1a]/80 border border-yellow-500/30 p-5 rounded-2xl flex items-center gap-6 backdrop-blur-xl shadow-2xl">
            <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
              <AlertCircle className="text-yellow-500" size={28} />
            </div>
            <div>
              <p className="font-black text-sm uppercase tracking-tighter italic">Key Selection Required</p>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Lumina requires a Pro API key for Veo 3.1 & Gemini 3</p>
            </div>
            <button 
              onClick={() => openApiKeySelection().then(() => setHasApiKey(true))}
              className="bg-yellow-500 text-black text-[10px] font-black uppercase tracking-widest px-6 py-3 rounded-xl hover:bg-yellow-400 transition-all shadow-lg shadow-yellow-500/20"
            >
              Select Key
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const CommandTag: React.FC<{icon: React.ReactNode, label: string}> = ({icon, label}) => (
  <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-lg border border-white/5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
     <span className="text-indigo-400">{icon}</span>
     {label}
  </div>
);

const Loader2: React.FC<{size?: number, className?: string}> = ({size = 24, className = ""}) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={`lucide lucide-loader-2 ${className}`}
  >
    <path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/>
  </svg>
);

export default App;
