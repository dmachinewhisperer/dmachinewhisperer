import { CheckCircle, ExternalLink, Github, Server, Wrench } from "lucide-react";
import type { ProjectData } from "../types/project";

/** A project's page: heading, links, demo video or screenshots, features and technologies. */
const ProjectPage = ({ project }: { project: ProjectData }) => {
  const status = project.status === "production" ? "Production" : "Hobby";

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">{project.title}</h1>
          <p className="text-lg text-slate-600">{project.description}</p>
        </div>
        <span className="px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
          {project.status === "production" ? (
            <Server size={14} className="inline mr-1" />
          ) : (
            <Wrench size={14} className="inline mr-1" />
          )}
          {status}
        </span>
      </div>

      {project.demoUrl || project.githubUrl || project.closedSource ? (
        <div className="flex gap-4">
          {project.demoUrl ? (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              <ExternalLink size={16} />
              {project.demoLabel ?? "Live Demo"}
            </a>
          ) : null}
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors duration-200"
            >
              <Github size={16} />
              Source Code
            </a>
          ) : project.closedSource ? (
            <span className="flex items-center gap-2 px-4 py-2 bg-gray-300 text-slate-700 rounded-lg cursor-not-allowed">
              <Github size={16} />
              Closed Source
            </span>
          ) : null}
        </div>
      ) : null}

      {project.video ? (
        <video
          className="pf-video"
          src={project.video.src}
          poster={project.video.poster}
          autoPlay
          muted
          loop
          playsInline
          controls
          preload="metadata"
        >
          {project.title} demo
        </video>
      ) : project.images ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {project.images.map((image, index) => (
            <div key={image} className="rounded-lg overflow-hidden border border-slate-200">
              <img
                src={image}
                alt={`${project.title} screenshot ${index + 1}`}
                className="w-full h-48 object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
          ))}
        </div>
      ) : null}

      {project.sections?.map((section) => (
        <section key={section.title} className="pf-links-list">
          <h3>{section.title}</h3>
          <ul>
            {section.items.map((item) => {
              const body = (
                <>
                  <span className="pf-links-name">
                    {item.name}
                    {item.url ? <ExternalLink size={14} /> : null}
                  </span>
                  <span className="pf-links-desc">{item.description}</span>
                </>
              );
              return (
                <li key={item.name}>
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      {body}
                    </a>
                  ) : (
                    <div>{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {project.features?.length ? (
          <div className="bg-slate-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Features</h3>
            <ul className="space-y-2">
              {project.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-slate-700">
                  <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className={`bg-slate-50 rounded-lg p-6${project.features?.length ? "" : " lg:col-span-2"}`}>
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Technologies</h3>
          <div className="flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 bg-white text-slate-700 rounded-full text-sm border border-slate-200"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectPage;
