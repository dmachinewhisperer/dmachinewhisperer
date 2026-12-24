import ProjectPage from '../components/ProjectPage';
import type { ProjectComponent, ProjectData } from '../types/project';

const videos = `${import.meta.env.BASE_URL}assets/videos`;

const project: ProjectData = {
  title: 'DubStack',
  description:
    'Dubstack is a browser-based web app for dubbing gameplay videos (or any video, for that matter). All models and the FFmpeg runtime run in the browser via WebAssembly',
  technologies: ['Python', 'TTS', 'ASR', 'Hugging face', 'WebAssembly'],
  status: 'hobby',
  demoUrl: 'https://dubstack.tooling.com.ng/',
  githubUrl: 'https://github.com/dmachinewhisperer/dubstack',
  video: { src: `${videos}/dubstack.mp4`, poster: `${videos}/dubstack.jpg` },
  features: [
    'Uses only local TTS models',
    'Supports voice cloning and subtitle styling',
    'Lightweight and very fast even on CPUs',
    'Models supported includes: supertonic 66m, kokoro 82m, chatterbox 500m',
  ],
};

const dubStack: ProjectComponent = () => <ProjectPage project={project} />;
dubStack.title = 'DubStack';
dubStack.description = 'Local dubbing';

export default dubStack;
