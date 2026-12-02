import React from "react";
import { FiGithub, FiArrowUpRight } from "react-icons/fi";
import Split from "./Split";
import projects from "../data/projects";

const Projects = () => (
  <section id="projects" className="section projects">
    <div className="container">
      <div className="section-head projects-head">
        <div className="projects-head-main">
          <div className="section-tag" data-reveal>
            <span>04</span> Selected work
          </div>
          <h2 className="display-md projects-title">
            <Split>Projects crafted with</Split>{" "}
            <span className="grad-text">
              <Split>obsessive detail.</Split>
            </span>
          </h2>
        </div>

        <p className="projects-lead" data-reveal>
          <span className="mono projects-count">
            {String(projects.length).padStart(2, "0")} Featured Builds
          </span>
          <span className="projects-sub">
            Full-stack apps, interactive interfaces &amp; database systems.
          </span>
        </p>
      </div>

      <div className="projects-grid">
        {projects.map((p, i) => {
          const index = String(i + 1).padStart(2, "0");
          return (
            <article className="project-card" key={p.id} style={{ "--i": i }}>
              {/* Sliding cover overlay (reference-inspired left slide interaction) */}
              <div className="project-overlay">
                <div className="project-overlay-content">
                  <div className="project-cover-top">
                    <span className="mono project-cover-index">{index}</span>
                    <span className="project-cover-badge">{p.category}</span>
                  </div>

                  <div className="project-cover-bottom">
                    <span className="mono project-cover-year">{p.year}</span>
                    <h3 className="project-cover-title">{p.title}</h3>
                    <span className="project-cover-cue mono">
                      Inspect build <FiArrowUpRight aria-hidden="true" />
                    </span>
                  </div>
                </div>

                <a
                  href={p.github}
                  target="_blank"
                  rel="noreferrer"
                  className="project-cover-media"
                  data-cursor="View"
                  aria-label={`${p.title} on GitHub`}
                >
                  <div className="project-shot-frame">
                    <img
                      src={p.image}
                      alt={`${p.title} screenshot`}
                      loading="lazy"
                    />
                    <span className="project-shot-veil" aria-hidden="true" />
                  </div>
                </a>

                <div className="project-dots" aria-hidden="true">
                  <span className="project-dot" />
                  <span className="project-dot" />
                  <span className="project-dot" />
                </div>
              </div>

              {/* Revealed project details panel */}
              <div className="project-details">
                <div className="project-meta mono">
                  <span className="accent">{index}</span>
                  <span>{p.category}</span>
                  <span>{p.year}</span>
                </div>

                <h3 className="project-details-title">{p.title}</h3>
                <p className="project-details-desc">{p.description}</p>

                <div className="tags project-tags">
                  {p.technologies.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>

                <div className="project-links">
                  <a
                    href={p.github}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-ghost sm"
                    data-magnetic
                  >
                    <FiGithub /> <span>Source</span>
                  </a>
                  {p.live !== "#" && (
                    <a
                      href={p.live}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-primary sm"
                      data-magnetic
                    >
                      <span>Live</span> <FiArrowUpRight />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  </section>
);

export default Projects;
