import ProjectPage from '../components/ProjectPage';
import type { ProjectComponent, ProjectData } from '../types/project';

const videos = `${import.meta.env.BASE_URL}assets/videos`;

const project: ProjectData = {
  title: 'Micro Prompts',
  description:
    'Implements openais chat completions and googles gemini api and can also handle files (video, audio, etc) if you have a large flash budget. Install from the Arduino library.',
  technologies: ['C', 'LLM Prompting', 'Embedded Systems', 'Microcontrollers', 'Arduino Framework', 'ESP-IDF'],
  status: 'hobby',
  githubUrl: 'https://github.com/dmachinewhisperer/micro-prompts',
  video: { src: `${videos}/microprompts.mp4`, poster: `${videos}/microprompts.jpg` },
  features: [
    'Platform independent (mostly)',
    'Available in the Arduino library system and as an ESP-IDF component.',
    'Extending to other platforms is trivial',
    'Open source',
  ],
};

const MicroPrompts: ProjectComponent = () => <ProjectPage project={project} />;
MicroPrompts.title = 'Micro Prompts';
MicroPrompts.description = 'A prompting library for embedded systems.';

export default MicroPrompts;
