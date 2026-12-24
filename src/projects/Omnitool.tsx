import ProjectPage from '../components/ProjectPage';
import type { ProjectComponent, ProjectData } from '../types/project';

const videos = `${import.meta.env.BASE_URL}assets/videos`;

const project: ProjectData = {
  title: 'Omnitool',
  description:
    'File processing web app that carries out everyday file workflows end to end. Users upload files and describe the job in plain words, such as converting a PDF to Word and then extracting page 2 as an image. Jobs that need several steps are executed by an AI agent working in an isolated sandbox.',
  technologies: ['Go', 'React', 'TypeScript', 'SQLite', 'Docker', 'AI Agents', 'Sandboxing'],
  status: 'production',
  demoUrl: 'https://omni.tooling.com.ng',
  closedSource: true,
  video: { src: `${videos}/omnitool.mp4`, poster: `${videos}/omnitool.jpg` },
  features: [
    'Executes multi-step file workflows from a single request',
    '45 built-in tools covering PDF, image, office, audio and video files',
    'Accepts plain-language job descriptions or a directly selected tool',
    'Runs each job in its own disposable Docker sandbox, with no network access for tool jobs',
    'Verifies uploads by file content, not by extension',
  ],
};

const Omnitool: ProjectComponent = () => <ProjectPage project={project} />;
Omnitool.title = 'Omnitool';
Omnitool.description = 'File tools that work together';

export default Omnitool;
