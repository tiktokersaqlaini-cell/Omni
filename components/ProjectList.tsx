
import React from 'react';
import { Project } from '../types';
import { Film, Calendar, MoreVertical, PlayCircle } from 'lucide-react';

interface ProjectListProps {
  projects: Project[];
  onOpen: (project: Project) => void;
}

const ProjectList: React.FC<ProjectListProps> = ({ projects, onOpen }) => {
  if (projects.length === 0) {
    return (
      <div className="text-center py-20 bg-white/5 border border-dashed border-white/10 rounded-3xl">
        <Film className="mx-auto text-gray-600 mb-4" size={48} />
        <h3 className="text-xl font-semibold mb-2">No projects yet</h3>
        <p className="text-gray-400 max-w-xs mx-auto">
          Start your video creation journey by clicking the "New Video" button above.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {projects.map((project) => (
        <div 
          key={project.id}
          onClick={() => onOpen(project)}
          className="group bg-[#151515] border border-white/5 rounded-2xl overflow-hidden cursor-pointer hover:border-indigo-500/50 transition-all hover:shadow-2xl hover:shadow-indigo-500/10"
        >
          <div className="aspect-video bg-[#222] relative overflow-hidden flex items-center justify-center">
            {project.scenes[0]?.videoUrl ? (
              <video src={project.scenes[0].videoUrl} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
            ) : (
              <Film className="text-white/10" size={64} />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <PlayCircle className="text-white scale-150" />
            </div>
          </div>
          <div className="p-5">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-bold text-lg leading-tight truncate">{project.title}</h3>
              <button className="text-gray-500 hover:text-white transition-colors">
                <MoreVertical size={18} />
              </button>
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                Just now
              </span>
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider font-bold">
                {project.style}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProjectList;
