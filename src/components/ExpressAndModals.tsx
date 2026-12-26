import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Printer, TrainFront, X } from 'lucide-react';
import {
  ACHIEVEMENT_GROUPS,
  EDUCATION_RECORDS,
  EXPERIENCE_ENTRIES,
  GALLERY_FRAMES,
  PROJECT_ENTRIES,
  SKILL_CRYSTAL_GROUPS,
  WORLD_IDENTITY,
} from '../data/planetWorldData';

interface ExpressModalProps {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  mode: 'express' | 'resume';
  onJumpToStation: (stationIndex: number) => void;
}

export const ExpressAndResumeModal: React.FC<ExpressModalProps> = ({
  dialogRef,
  mode,
  onJumpToStation,
}) => {
  const pressedOutside = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside.current = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside.current && isOutside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [dialogRef]);

  return (
    <dialog
      ref={dialogRef}
      className="world-dialog glass-panel"
      aria-labelledby="express-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <header className="world-dialog-header">
        <div>
          <span className="platform-badge">
            {mode === 'resume' ? 'OFFICIAL 2026 DOSSIER' : 'EXPRESS · 30-SECOND OVERVIEW'}
          </span>
          <h1 id="express-dialog-title" className="dialog-heading">
            {WORLD_IDENTITY.name}
          </h1>
          <p className="dialog-sub">
            Cloud &amp; DevOps · AI Automation · Full-Stack Development — {WORLD_IDENTITY.location}
          </p>
        </div>

        <div className="dialog-header-actions">
          <button
            type="button"
            className="chip-link"
            onClick={() => window.print()}
            title="Print or Save as PDF"
          >
            <Printer size={14} aria-hidden="true" />
            <span>Print / PDF</span>
          </button>
          <form method="dialog">
            <button type="submit" className="ghost-pill-btn" aria-label="Close modal">
              <X size={16} aria-hidden="true" />
            </button>
          </form>
        </div>
      </header>

      <div className="world-dialog-body">
        <div className="express-contact-bar">
          <a href={`mailto:${WORLD_IDENTITY.primaryEmail}`}>{WORLD_IDENTITY.primaryEmail}</a>
          <span>·</span>
          <a href={`mailto:${WORLD_IDENTITY.academicEmail}`}>{WORLD_IDENTITY.academicEmail}</a>
          <span>·</span>
          <a href="tel:+916363492192">{WORLD_IDENTITY.phone}</a>
          <span>·</span>
          <a href={WORLD_IDENTITY.linkedinUrl} target="_blank" rel="noopener noreferrer">
            LinkedIn ↗
          </a>
          <span>·</span>
          <a href={WORLD_IDENTITY.githubUrl} target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
        </div>

        <section className="express-section">
          <div className="express-sec-head">
            <h2>Experience &amp; Open Source</h2>
            <button
              type="button"
              className="jump-train-btn"
              onClick={() => {
                dialogRef.current?.close();
                onJumpToStation(3);
              }}
            >
              <TrainFront size={13} /> Visit Platform 3
            </button>
          </div>
          <div className="express-cards-grid">
            {EXPERIENCE_ENTRIES.map((exp) => (
              <div key={exp.id} className="express-item">
                <div className="article-head">
                  <strong>{exp.company}</strong>
                  <span className="mono-meta">{exp.period}</span>
                </div>
                <div className="article-role">{exp.role}</div>
                <ul>
                  {exp.caseStudy.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="express-section">
          <div className="express-sec-head">
            <h2>All 8 Engineered Projects</h2>
            <button
              type="button"
              className="jump-train-btn"
              onClick={() => {
                dialogRef.current?.close();
                onJumpToStation(4);
              }}
            >
              <TrainFront size={13} /> Visit Platform 4
            </button>
          </div>
          <div className="express-cards-grid two-col">
            {PROJECT_ENTRIES.map((p) => (
              <div key={p.id} className="express-item">
                <div className="article-head">
                  <strong>{p.title}</strong>
                  <span className="mono-meta">{p.metricBadge}</span>
                </div>
                <p>{p.summary}</p>
                <div className="express-links">
                  {p.liveUrl && (
                    <a href={p.liveUrl} target="_blank" rel="noopener noreferrer">
                      {p.liveLabel ?? 'Live'} ↗
                    </a>
                  )}
                  <a href={p.repoUrl} target="_blank" rel="noopener noreferrer">
                    Code ↗
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="express-section">
          <h2>Technical Skills (7 Domains)</h2>
          <div className="express-skills-table">
            {SKILL_CRYSTAL_GROUPS.map((g) => (
              <p key={g.id}>
                <strong>{g.category}:</strong> {g.skills.map((s) => s.name).join(' · ')}
              </p>
            ))}
          </div>
        </section>

        <section className="express-section">
          <h2>Education, Podiums &amp; Off-Track Pursuits</h2>
          {EDUCATION_RECORDS.map((ed) => (
            <p key={ed.id}>
              <strong>{ed.institution}</strong> — {ed.degree} (<strong>CGPA 9.65/10</strong>,{' '}
              {ed.period})
            </p>
          ))}
          <ul>
            {ACHIEVEMENT_GROUPS.map((a) => (
              <li key={a.id}>
                <strong>{a.highlight}:</strong> {a.items.join(' ')}
              </li>
            ))}
          </ul>
          <p className="express-hobbies-line">
            <strong>Interests:</strong> {WORLD_IDENTITY.interests.map((i) => i.name).join(' · ')}
          </p>
        </section>
      </div>
    </dialog>
  );
};

interface GalleryLightboxProps {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  activeIndex: number;
  onChangeIndex: (idx: number) => void;
}

export const GalleryLightboxModal: React.FC<GalleryLightboxProps> = ({
  dialogRef,
  activeIndex,
  onChangeIndex,
}) => {
  const frame = GALLERY_FRAMES[activeIndex] ?? GALLERY_FRAMES[0];

  return (
    <dialog
      ref={dialogRef}
      className="world-dialog lightbox-dialog glass-panel"
      aria-labelledby="gallery-lightbox-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <header className="world-dialog-header">
        <div>
          <span className="platform-badge">
            EXHIBITION FRAME {activeIndex + 1} / {GALLERY_FRAMES.length} · {frame.tag}
          </span>
          <h1 id="gallery-lightbox-title" className="dialog-heading">
            {frame.title}
          </h1>
          <p className="dialog-sub">{frame.subtitle}</p>
        </div>
        <form method="dialog">
          <button type="submit" className="ghost-pill-btn" aria-label="Close gallery">
            <X size={16} aria-hidden="true" />
          </button>
        </form>
      </header>

      <div className="lightbox-stage">
        {frame.imageUrl ? (
          <img src={frame.imageUrl} alt={frame.title} className="lightbox-full-img" />
        ) : (
          <div className="lightbox-arch-card">
            <strong>LADDER (4th Globally, DISPLACE 2026) &amp; Protocol Daily Challenge</strong>
            <p>
              Six-stage far-field Hindi, Kannada &amp; Hindi–English healthcare speaker diarization
              benchmarked against DiariZen (DER 10.54%), paired with a 500-user real-time WebSocket
              competition arena optimised from 800 ms down to 100 ms (-87.5%).
            </p>
          </div>
        )}
      </div>

      <footer className="lightbox-footer">
        <button
          type="button"
          className="ghost-pill-btn"
          onClick={() =>
            onChangeIndex((activeIndex - 1 + GALLERY_FRAMES.length) % GALLERY_FRAMES.length)
          }
        >
          <ChevronLeft size={15} /> Previous
        </button>

        {frame.linkUrl && (
          <a
            href={frame.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="cream-cta-btn"
          >
            <span>Open Live / Source</span>
            <ExternalLink size={14} />
          </a>
        )}

        <button
          type="button"
          className="ghost-pill-btn"
          onClick={() => onChangeIndex((activeIndex + 1) % GALLERY_FRAMES.length)}
        >
          Next <ChevronRight size={15} />
        </button>
      </footer>
    </dialog>
  );
};
