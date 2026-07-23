import type { Project } from "../content/projects";

export function ProjectWindow({ project }: { project: Project }) {
  const updated = project.updated
    ? new Date(project.updated).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
      })
    : null;

  return (
    <div className="flex flex-col gap-3 min-w-0 sm:min-w-[300px]">
      <h3 className="m-0 font-bold text-[13px]">{project.title}</h3>

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        {project.language && (
          <span className="bevel-in bg-white px-2 py-0.5">{project.language}</span>
        )}
        {project.stars > 0 && (
          <span className="bevel-in bg-white px-2 py-0.5">★ {project.stars}</span>
        )}
        {updated && (
          <span className="text-[var(--color-win-gray-dark)]">updated {updated}</span>
        )}
      </div>

      <p className="m-0 leading-snug">{project.blurb}</p>

      {/* Actions */}
      <div className="flex flex-wrap gap-2 pt-1">
        <a
          className="bevel-out inline-block bg-[var(--color-win-gray)] px-3 py-1 text-black no-underline"
          href={project.url}
          target="_blank"
          rel="noreferrer"
        >
          📂 View on GitHub
        </a>
        {project.homepage && (
          <a
            className="bevel-out inline-block bg-[var(--color-win-gray)] px-3 py-1 text-black no-underline"
            href={project.homepage}
            target="_blank"
            rel="noreferrer"
          >
            🌐 Live
          </a>
        )}
      </div>
    </div>
  );
}
