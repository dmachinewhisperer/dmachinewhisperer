export interface ProjectData {
  title: string;
  description: string;
  technologies: string[];
  status: 'production' | 'hobby';
  demoUrl?: string;
  /** The main button's text; defaults to Live Demo. */
  demoLabel?: string;
  /** Shows a Closed Source note when there is no public code. */
  closedSource?: boolean;
  githubUrl?: string;
  images?: string[];
  /** A demo video, shown in place of screenshots. */
  video?: { src: string; poster: string };
  features?: string[];
  /** Lists of linked items, such as published models, shown in place of features. */
  sections?: { title: string; items: { name: string; url?: string; description: string }[] }[];
  challenges?: string[];
  learnings?: string[];
  startDate?: string;
  endDate?: string;
}

export interface ProjectComponent extends React.FC {
  title: string;
  description: string;
}