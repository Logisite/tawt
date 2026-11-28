import { CHAPTERS } from "./data";

export default function ChapterRail() {
  return (
    <nav className="chapter-rail" aria-label="Chapters">
      {CHAPTERS.map((chapter, index) => (
        <a
          key={chapter.id}
          href={`#${chapter.id}`}
          className={`chapter-dot ${index === 0 ? "is-active" : ""}`}
          data-chapter={chapter.id}
          aria-label={chapter.label}
        >
          <span className="chapter-label">{chapter.label}</span>
        </a>
      ))}
    </nav>
  );
}
