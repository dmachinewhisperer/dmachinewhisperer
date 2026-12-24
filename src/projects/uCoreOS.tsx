import ProjectPage from '../components/ProjectPage';
import type { ProjectComponent, ProjectData } from '../types/project';

const videos = `${import.meta.env.BASE_URL}assets/videos`;

const project: ProjectData = {
  title: 'μcore OS',
  description:
    'μcore is firmware for microcontrollers that implements a Jupyter kernel around the MicroPython interpreter. Add %%ucore to a cell and it runs on the board instead of the host. It ships with uagent, an AI coding agent that understands both sides of the notebook and can write, run and debug cells on your behalf. I am developing it as a hobby project with my friends. We hope notebooks will make embedded programming more accessible someday.',
  technologies: ['C', 'Embedded Systems', 'Micropython Project', 'Kernels', 'Jupyter Notebooks', 'AI Agents'],
  status: 'production',
  demoUrl: 'https://dmachinewhisperer.github.io/ucore/flash/',
  githubUrl: 'https://github.com/dmachinewhisperer/ucore',
  video: { src: `${videos}/ucore.mp4`, poster: `${videos}/ucore.jpg` },
  features: [
    'Extremely lightweight',
    'Supported chips: ESP32, STM32',
    'Runs locally and can be cloud hosted',
    '80%+ jupyter messaging protocol coverage',
    'Built-in AI agent with hardware-aware skills for each chip family',
    'Fully open source',
  ],
};

const uCoreOS: ProjectComponent = () => <ProjectPage project={project} />;
uCoreOS.title = 'μcore OS';
uCoreOS.description = 'Jupyter kernels comes to embedded';

export default uCoreOS;
