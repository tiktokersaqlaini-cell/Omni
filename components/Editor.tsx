
import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Share, 
  Play, 
  Plus, 
  Type, 
  Video, 
  Mic, 
  Music, 
  Layers, 
  Trash2, 
  Loader2,
  Maximize2,
  Sparkles,
  RefreshCw,
  Download,
  X,
  Edit3,
  Globe,
  Award,
  Search,
  Cloud,
  CheckCircle2,
  ChevronDown
} from 'lucide-react';
import { Project, Scene, VideoStyle, AspectRatio, Resolution, SEOData } from '../types';
import { GeminiService } from '../services/gemini';

interface EditorProps {
  project: Project;
  onBack: () => void;
  onSave: (p: Project) => void;
}

const Editor: React.FC<EditorProps> = ({ project, onBack, onSave }) => {
  const [activeTab, setActiveTab] = useState<'script' | 'seo' | 'audio' | 'style'>('script');
  const [currentProject, setCurrentProject] = useState<Project>(project);
  const [selectedSceneIndex, setSelectedSceneIndex] = useState<number>(0);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isGeneratingSEO, setIsGeneratingSEO] = useState<boolean>(false);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [scriptInput, setScriptInput] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [localNarration, setLocalNarration] = useState<string>('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const gemini = new GeminiService();

  const activeScene = currentProject.scenes[selectedSceneIndex];

  useEffect(() => {
    if (activeScene) {
      setLocalNarration(activeScene.text);
    } else {
      setLocalNarration('');
    }
  }, [selectedSceneIndex, activeScene?.id]);

  useEffect(() => {
    if (!activeScene || localNarration === activeScene.text) return;
    const timer = setTimeout(() => {
      handleUpdateScene(selectedSceneIndex, { text: localNarration });
    }, 500);
    return () => clearTimeout(timer);
  }, [localNarration]);

  const handleUpdateScene = (index: number, updates: Partial<Scene>) => {
    const newScenes = [...currentProject.scenes];
    newScenes[index] = { ...newScenes[index], ...updates };
    const updated = { ...currentProject, scenes: newScenes };
    setCurrentProject(updated);
    onSave(updated);
  };

  const handleGenerateFromScript = async () => {
    if (!scriptInput.trim()) return;
    setIsGenerating(true);
    try {
      const sceneBlueprints = await gemini.scriptToScenes(scriptInput, currentProject.style);
      const newScenes: Scene[] = sceneBlueprints.map(sb => ({
        id: Math.random().toString(36).substr(2, 9),
        text: sb.text || '',
        visualPrompt: sb.visualPrompt || '',
        status: 'empty',
        duration: sb.duration || 5
      }));
      setCurrentProject(prev => ({ ...prev, scenes: newScenes }));
      setSelectedSceneIndex(0);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateSEO = async () => {
    setIsGeneratingSEO(true);
    try {
      const seo = await gemini.generateSEO(currentProject);
      setCurrentProject(prev => ({ ...prev, seoData: seo }));
    } finally {
      setIsGeneratingSEO(false);
    }
  };

  const handleGenerateSceneMedia = async (index: number) => {
    const scene = currentProject.scenes[index];
    handleUpdateScene(index, { status: 'generating' });
    try {
      const audioUrl = await gemini.generateSpeech(scene.text);
      const videoUrl = await gemini.generateSceneVideo(scene.visualPrompt || scene.text, currentProject.aspectRatio);
      handleUpdateScene(index, { videoUrl, audioUrl, status: 'ready' });
    } catch (err) {
      console.error(err);
      handleUpdateScene(index, { status: 'error' });
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden text-white">
      {/* Pro Editor Header */}
      <header className="h-16 border-b border-white/10 px-6 flex items-center justify-between bg-[#0f0f0f] relative z-20">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div className="flex flex-col">
            <input 
              value={currentProject.title}
              onChange={(e) => setCurrentProject({ ...currentProject, title: e.target.value })}
              className="bg-transparent text-sm font-bold focus:outline-none focus:text-indigo-400 transition-colors w-64"
            />
            <div className="flex items-center gap-2 text-[10px] text-gray-500 uppercase tracking-widest font-black">
              <span className="text-indigo-500">PRO MODE</span>
              <span className="w-1 h-1 rounded-full bg-gray-700"></span>
              <span>{currentProject.aspectRatio}</span>
              <span className="w-1 h-1 rounded-full bg-gray-700"></span>
              <span>{currentProject.targetLanguage}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-lg border border-white/5 text-xs text-gray-400">
            <Globe size={14} className="text-indigo-400" />
            <span>Target: {currentProject.targetLanguage}</span>
          </div>
          <button 
            onClick={() => setShowExportModal(true)}
            className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
          >
            <Download size={18} />
            Export
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Pro Toolbar Sidebar */}
        <aside className="w-80 border-r border-white/10 bg-[#0f0f0f] flex flex-col shadow-2xl">
          <div className="flex border-b border-white/5 p-2 gap-1 bg-[#151515]">
            <TabButton active={activeTab === 'script'} onClick={() => setActiveTab('script')} icon={<Type size={16} />} label="Script" />
            <TabButton active={activeTab === 'seo'} onClick={() => setActiveTab('seo')} icon={<Search size={16} />} label="SEO" />
            <TabButton active={activeTab === 'audio'} onClick={() => setActiveTab('audio')} icon={<Mic size={16} />} label="Voice" />
            <TabButton active={activeTab === 'style'} onClick={() => setActiveTab('style')} icon={<Award size={16} />} label="Brand" />
          </div>

          <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
            {activeTab === 'script' && (
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Magic Command Engine</label>
                  <textarea 
                    value={scriptInput}
                    onChange={(e) => setScriptInput(e.target.value)}
                    placeholder="Ask Lumina: 'Create a 30s marketing video in Urdu about luxury perfumes...'"
                    className="w-full h-32 bg-white/5 border border-white/10 rounded-xl p-4 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none resize-none leading-relaxed mb-3 placeholder:text-gray-600"
                  />
                  <button 
                    onClick={handleGenerateFromScript}
                    disabled={isGenerating}
                    className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-xs tracking-wide"
                  >
                    {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                    ACTIVATE MAGIC ENGINE
                  </button>
                </div>

                {currentProject.scenes.length > 0 && (
                  <div className="p-4 bg-indigo-600/10 border border-indigo-500/30 rounded-2xl">
                    <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2 mb-3">
                      <Edit3 size={14} />
                      Scene {selectedSceneIndex + 1} Narration
                    </label>
                    <textarea 
                      value={localNarration}
                      onChange={(e) => setLocalNarration(e.target.value)}
                      className="w-full h-24 bg-black/40 border border-indigo-500/30 rounded-xl p-3 text-xs focus:outline-none resize-none leading-relaxed text-indigo-50"
                    />
                  </div>
                )}

                <div className="pt-6 border-t border-white/5">
                  <div className="flex items-center justify-between mb-4">
                     <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Story Timeline</label>
                     <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded text-gray-400">{currentProject.scenes.length} Segments</span>
                  </div>
                  <div className="space-y-2">
                    {currentProject.scenes.map((scene, idx) => (
                      <div 
                        key={scene.id}
                        onClick={() => setSelectedSceneIndex(idx)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all ${selectedSceneIndex === idx ? 'bg-indigo-500/20 border-indigo-500/50 shadow-lg shadow-indigo-500/10' : 'bg-white/5 border-white/5 hover:border-white/20'}`}
                      >
                        <div className="flex justify-between items-center gap-2">
                          <p className="text-[11px] line-clamp-1 text-gray-300 font-medium">{scene.text || 'Untitled Segment'}</p>
                          {scene.status === 'ready' ? <CheckCircle2 size={14} className="text-green-500" /> : scene.status === 'generating' ? <Loader2 size={12} className="animate-spin text-indigo-400" /> : <div className="w-1.5 h-1.5 rounded-full bg-gray-700" />}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'seo' && (
              <div className="space-y-6">
                <button 
                  onClick={handleGenerateSEO}
                  disabled={isGeneratingSEO}
                  className="w-full py-3 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl font-bold flex items-center justify-center gap-2 transition-all text-xs"
                >
                  {isGeneratingSEO ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
                  GENERATE SEO METADATA
                </button>

                {currentProject.seoData && (
                  <div className="space-y-4 animate-in fade-in duration-500">
                    <div>
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Optimized Title</label>
                      <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-xs text-indigo-300">{currentProject.seoData.suggestedTitle}</div>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Description</label>
                      <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-[11px] leading-relaxed text-gray-400 h-32 overflow-y-auto">{currentProject.seoData.description}</div>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Smart Tags</label>
                      <div className="flex flex-wrap gap-1.5">
                        {currentProject.seoData.tags.map(tag => (
                          <span key={tag} className="px-2 py-1 bg-indigo-500/10 text-indigo-400 rounded-md text-[10px] font-bold border border-indigo-500/20">#{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'style' && (
              <div className="space-y-6">
                 <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3 block">Video Canvas</label>
                    <div className="grid grid-cols-3 gap-2">
                      {Object.values(AspectRatio).map(ratio => (
                        <button 
                          key={ratio}
                          onClick={() => setCurrentProject({...currentProject, aspectRatio: ratio})}
                          className={`py-2 rounded-lg border text-[10px] font-black transition-all ${currentProject.aspectRatio === ratio ? 'bg-indigo-600 border-indigo-600' : 'bg-white/5 border-white/10 hover:border-white/20'}`}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                 </div>
                 <div className="p-4 bg-indigo-600/5 border border-indigo-500/20 rounded-2xl">
                    <div className="flex items-center justify-between mb-4">
                       <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Brand Kit Overlay</label>
                       <div 
                        onClick={() => setCurrentProject({...currentProject, brandKitEnabled: !currentProject.brandKitEnabled})}
                        className={`w-10 h-5 rounded-full relative transition-all cursor-pointer ${currentProject.brandKitEnabled ? 'bg-indigo-600' : 'bg-gray-700'}`}
                       >
                         <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${currentProject.brandKitEnabled ? 'left-6' : 'left-1'}`}></div>
                       </div>
                    </div>
                    <div className="space-y-2 opacity-50 pointer-events-none">
                       <div className="flex items-center gap-3 p-2 bg-black/20 rounded-lg">
                          <div className="w-8 h-8 rounded bg-gray-600"></div>
                          <span className="text-[10px] font-bold">Default Logo</span>
                       </div>
                       <div className="flex gap-2">
                          <div className="w-6 h-6 rounded bg-indigo-500"></div>
                          <div className="w-6 h-6 rounded bg-purple-500"></div>
                          <div className="w-6 h-6 rounded bg-pink-500"></div>
                       </div>
                    </div>
                 </div>
              </div>
            )}
          </div>
        </aside>

        {/* Pro Canvas Viewport */}
        <main className="flex-1 bg-[#050505] flex flex-col relative overflow-hidden">
          <div className="flex-1 flex flex-col items-center justify-center p-12 bg-dot-pattern">
            <div 
              className={`bg-black rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden transition-all duration-700 border border-white/10 group`}
              style={{
                width: '100%',
                maxWidth: '1000px',
                aspectRatio: currentProject.aspectRatio.replace(':', '/')
              }}
            >
              {activeScene?.status === 'ready' ? (
                <div className="w-full h-full relative">
                  <video 
                    ref={videoRef}
                    src={activeScene.videoUrl} 
                    className="w-full h-full object-cover" 
                    autoPlay={isPlaying}
                    loop
                  />
                  {/* Alex Hormozi Style Captions Simulation */}
                  <div className="absolute bottom-12 left-0 right-0 px-10 text-center pointer-events-none">
                     <span className="text-3xl md:text-5xl font-black uppercase tracking-tighter italic text-yellow-400 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] px-4 py-1 bg-black/40 rounded-lg">
                       {activeScene.text.split(' ').slice(0, 5).join(' ')}...
                     </span>
                  </div>
                </div>
              ) : activeScene?.status === 'generating' ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-6 bg-[#0a0a0a]">
                  <div className="relative">
                    <Loader2 className="animate-spin text-indigo-500" size={64} />
                    <Sparkles className="absolute -top-2 -right-2 text-purple-400 animate-pulse" size={24} />
                  </div>
                  <div className="text-center">
                    <p className="font-black text-2xl tracking-tighter italic">CRAFTING MAGIC...</p>
                    <p className="text-gray-500 text-xs uppercase tracking-widest mt-2">Scene {selectedSceneIndex + 1} processing on Veo 3.1 Fast</p>
                  </div>
                </div>
              ) : activeScene ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-8 bg-[#0a0a0a] p-12">
                   <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-4">
                      <Video className="text-white/20" size={40} />
                   </div>
                   <div className="text-center max-w-xl">
                     <p className="text-gray-400 mb-8 italic text-lg leading-relaxed font-medium">"{activeScene.text}"</p>
                     <div className="flex gap-3 justify-center">
                        <button 
                          onClick={() => handleGenerateSceneMedia(selectedSceneIndex)}
                          className="px-8 py-4 bg-white text-black rounded-2xl font-black flex items-center gap-3 hover:scale-105 transition-transform active:scale-95 shadow-xl shadow-white/10"
                        >
                            <Sparkles size={20} />
                            GENERATE SCENE
                        </button>
                        <button className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl font-bold flex items-center gap-2 hover:bg-white/10 transition-colors">
                           <Layers size={18} />
                           B-Roll Swap
                        </button>
                     </div>
                   </div>
                </div>
              ) : null}

              {/* Pro Player HUD */}
              <div className="absolute top-6 right-6 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                 <div className="px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-lg border border-white/10 text-[10px] font-bold tracking-widest uppercase">
                    PRO PREVIEW: 1080P
                 </div>
              </div>

              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-6 bg-black/60 backdrop-blur-xl px-8 py-4 rounded-3xl border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity shadow-2xl">
                <button className="text-gray-400 hover:text-indigo-400 transition-colors">
                  <RefreshCw size={22} />
                </button>
                <button onClick={togglePlay} className="w-14 h-14 bg-indigo-600 text-white rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-xl shadow-indigo-600/30">
                  {isPlaying ? <X size={28} /> : <Play size={28} fill="currentColor" />}
                </button>
                <button className="text-gray-400 hover:text-indigo-400 transition-colors">
                  <Maximize2 size={22} />
                </button>
              </div>
            </div>
          </div>

          {/* Pro Timeline */}
          <div className="h-64 border-t border-white/10 bg-[#0f0f0f] flex flex-col shadow-inner">
            <div className="h-12 border-b border-white/5 px-8 flex items-center justify-between text-[10px] font-black text-gray-500 uppercase tracking-widest">
              <div className="flex items-center gap-8">
                <span className="text-indigo-400">Timeline Editor</span>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-2 rounded-sm bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
                  <span>Visual Stream</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-2 rounded-sm bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                  <span>TTS / Audio</span>
                </div>
              </div>
              <div className="flex items-center gap-6">
                 <span className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-indigo-500"></div> {currentProject.scenes.length} Segments</span>
                 <span className="font-mono text-indigo-400">Total: 00:{(currentProject.scenes.length * 5).toString().padStart(2, '0')}s</span>
              </div>
            </div>
            
            <div className="flex-1 overflow-x-auto overflow-y-hidden flex p-6 gap-3 custom-scrollbar">
              {currentProject.scenes.map((scene, idx) => (
                <div 
                  key={scene.id}
                  onClick={() => setSelectedSceneIndex(idx)}
                  className={`min-w-[220px] h-full rounded-2xl border-2 transition-all cursor-pointer relative group overflow-hidden ${selectedSceneIndex === idx ? 'border-indigo-500 ring-4 ring-indigo-500/10 scale-[1.02]' : 'border-white/5 hover:border-white/20'}`}
                >
                   {scene.videoUrl ? (
                     <video src={scene.videoUrl} className="w-full h-full object-cover" />
                   ) : (
                     <div className="w-full h-full bg-[#151515] flex flex-col items-center justify-center gap-2">
                       <Video className="text-white/5" size={32} />
                       <span className="text-[9px] font-black text-white/20 tracking-tighter">EMPTY SEGMENT</span>
                     </div>
                   )}
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60"></div>
                   <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded border border-white/10">
                      <span className="text-[10px] font-black tracking-widest">S0{idx + 1}</span>
                   </div>
                   <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1.5 bg-red-500/80 rounded-lg hover:bg-red-500 transition-colors">
                        <Trash2 size={12} />
                      </button>
                   </div>
                   <div className="absolute bottom-3 left-3 text-[10px] font-mono text-white/80">
                      0{idx * 5}:00
                   </div>
                </div>
              ))}
              <button className="min-w-[140px] h-full rounded-2xl border-2 border-dashed border-white/5 hover:border-white/10 flex flex-col items-center justify-center gap-3 text-gray-600 hover:text-indigo-400 hover:bg-indigo-500/5 transition-all">
                <Plus size={28} />
                <span className="text-[10px] font-black uppercase tracking-widest">Add Segment</span>
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* Pro Export Manager Modal */}
      {showExportModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-2xl bg-[#0f0f0f] border border-white/10 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black italic uppercase tracking-tighter">Pro Export Engine</h2>
                <p className="text-gray-500 text-xs mt-1 uppercase tracking-widest">Configure your final delivery payload</p>
              </div>
              <button onClick={() => setShowExportModal(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="p-8 space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4 block">Resolution (High-Tier)</label>
                  <div className="space-y-2">
                    {Object.values(Resolution).map(res => (
                      <button 
                        key={res}
                        onClick={() => setCurrentProject({...currentProject, resolution: res})}
                        className={`w-full p-4 rounded-xl border flex items-center justify-between transition-all ${currentProject.resolution === res ? 'bg-indigo-600/10 border-indigo-600' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
                      >
                        <div className="text-left">
                          <p className="text-sm font-bold">{res === Resolution.ULTRA_4K ? 'Ultra HD (4K)' : res === Resolution.STANDARD_1080P ? 'Full HD (1080p)' : 'Draft (720p)'}</p>
                          <p className="text-[10px] text-gray-500">{res === Resolution.ULTRA_4K ? 'Maximum fidelity, longest render' : 'Standard professional output'}</p>
                        </div>
                        {currentProject.resolution === res && <CheckCircle2 size={18} className="text-indigo-500" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4 block">Delivery Destinations</label>
                  <div className="grid grid-cols-2 gap-3">
                    <DestinationCard icon={<Cloud size={20} />} label="Drive" />
                    <DestinationCard icon={<Share size={20} />} label="YouTube" />
                    <DestinationCard icon={<Globe size={20} />} label="S3 Storage" />
                    <DestinationCard icon={<Mic size={20} />} label="Audio Only" />
                  </div>
                  <div className="mt-6 p-4 bg-indigo-600/5 border border-indigo-500/20 rounded-xl">
                    <p className="text-[10px] text-indigo-300 font-bold mb-1 uppercase tracking-widest">Metadata Sync</p>
                    <p className="text-[11px] text-gray-500">Auto-inject Title, Tags, and Description into video container.</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setShowExportModal(false)}
                  className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-700 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-indigo-600/20 active:scale-[0.98] transition-all"
                >
                  START RENDERING PAYLOAD
                </button>
                <button className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl font-bold flex items-center gap-2 hover:bg-white/10 transition-colors">
                  <Layers size={20} />
                  Queue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const DestinationCard: React.FC<{ icon: React.ReactNode; label: string }> = ({ icon, label }) => (
  <button className="flex flex-col items-center justify-center gap-2 p-4 bg-white/5 border border-white/5 rounded-xl hover:border-white/20 transition-all active:scale-95 group">
    <div className="text-gray-400 group-hover:text-indigo-400 transition-colors">{icon}</div>
    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">{label}</span>
  </button>
);

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl transition-all ${active ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-gray-500 hover:text-white hover:bg-white/5 border border-transparent'}`}
  >
    {icon}
    <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
  </button>
);

export default Editor;
