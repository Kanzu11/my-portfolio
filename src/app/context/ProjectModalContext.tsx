import { createContext, useContext, useState, type ReactNode } from "react";
import { projects, type PortfolioProject } from "../data/portfolio";
import ProjectDetailModal from "../components/ProjectDetailModal";

interface ProjectModalContextType {
  activeProject: PortfolioProject | null;
  openProject: (projectOrId: PortfolioProject | string) => void;
  closeProject: () => void;
}

const ProjectModalContext = createContext<ProjectModalContextType | undefined>(undefined);

export function ProjectModalProvider({ children }: { children: ReactNode }) {
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);

  const openProject = (projectOrId: PortfolioProject | string) => {
    if (typeof projectOrId === "string") {
      const found = projects.find((p) => p.id === projectOrId) ?? null;
      setActiveProject(found);
      return;
    }
    setActiveProject(projectOrId);
  };

  const closeProject = () => setActiveProject(null);

  return (
    <ProjectModalContext.Provider value={{ activeProject, openProject, closeProject }}>
      {children}
      <ProjectDetailModal project={activeProject} onClose={closeProject} />
    </ProjectModalContext.Provider>
  );
}

export function useProjectModal() {
  const context = useContext(ProjectModalContext);
  if (!context) {
    throw new Error("useProjectModal must be used within a ProjectModalProvider");
  }
  return context;
}
