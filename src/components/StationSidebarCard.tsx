import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Flame,
  Globe,
  Plane,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  ACHIEVEMENT_GROUPS,
  EDUCATION_RECORDS,
  EXPERIENCE_ENTRIES,
  GALLERY_FRAMES,
  PROJECT_ENTRIES,
  SKILL_CRYSTAL_GROUPS,
  SkyLanternNote,
  STATION_STOPS,
  WORLD_IDENTITY,
} from '../data/planetWorldData';

interface StationSidebarCardProps {
  stationIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onNavigateStation: (index: number) => void;
  onToggleWholePlanet: () => void;
  onOpenExpressModal: () => void;
  onOpenResumeModal: () => void;
  onOpenGalleryLightbox: (initialIndex?: number) => void;
  activeCrystalCluster: number | null;
  selectedSkillName: string | null;
  onSelectSkillCrystal: (clusterIdx: number, skillName: string) => void;
  lanterns: SkyLanternNote[];
  lanternComposerOpen: boolean;
  onSetLanternComposerOpen: (open: boolean) => void;
  onAddLantern: (author: string, message: string) => void;
  onSendPostcard: (name: string, email: string, msg: string) => void;
}

export const StationSidebarCard: React.FC<StationSidebarCardProps> = ({
  stationIndex,
  isOpen,
  onClose,
  onNavigateStation,
  onToggleWholePlanet,
  onOpenExpressModal,
  onOpenResumeModal,
  onOpenGalleryLightbox,
  activeCrystalCluster,
  selectedSkillName,
  onSelectSkillCrystal,
  lanterns,
  lanternComposerOpen,
  onSetLanternComposerOpen,
  onAddLantern,
  onSendPostcard,
}) => {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    fidelity: true,
    'samsung-rnd': true,
    'protocol-daily-challenge': true,
    'flipkart-grid': true,
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Contact Mail Plane Form State
  const [pcName, setPcName] = useState('');
  const [pcEmail, setPcEmail] = useState('');
  const [pcMsg, setPcMsg] = useState('');
  const [lastSentMailto, setLastSentMailto] = useState<string | null>(null);

  // Lantern Hill State
  const [lanternAuthor, setLanternAuthor] = useState('');
  const [lanternText, setLanternText] = useState('');
  const [readingLanterns, setReadingLanterns] = useState(true);
  const [lanternReleasedToast, setLanternReleasedToast] = useState(false);

  if (!isOpen) return null;

  const stop = STATION_STOPS[stationIndex] ?? STATION_STOPS[0];
  const nextStop = STATION_STOPS[(stationIndex + 1) % STATION_STOPS.length];

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 2000);
    } catch {
      setCopiedKey(null);
    }
  };

  const handlePostcardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pcMsg.trim()) return;
    const subject = encodeURIComponent(
      `[Midnight Express Mail] From ${pcName || 'Portfolio Visitor'}`
    );
    const body = encodeURIComponent(
      `Hi Khushi,\n\n${pcMsg}\n\n— ${pcName || 'Visitor'}${pcEmail ? ` (${pcEmail})` : ''}`
    );
    setLastSentMailto(`mailto:${WORLD_IDENTITY.primaryEmail}?subject=${subject}&body=${body}`);
    onSendPostcard(pcName, pcEmail, pcMsg);
    setPcMsg('');
  };

  const handleLanternSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lanternText.trim()) return;
    onAddLantern(lanternAuthor.trim() || 'Night Traveler', lanternText.trim());
    setLanternAuthor('');
    setLanternText('');
    onSetLanternComposerOpen(false);
    setReadingLanterns(true);
    setLanternReleasedToast(true);
    window.setTimeout(() => setLanternReleasedToast(false), 4000);
  };

  const activeCrystalGroup =
    activeCrystalCluster !== null ? SKILL_CRYSTAL_GROUPS[activeCrystalCluster] : null;

  return (
    <aside className="station-card glass-panel" aria-label={`${stop.name} — ${stop.platformLabel}`}>
      {/* Sticky Header */}
      <header className="station-card-header">
        <div className="station-header-left">
          <h2 className="station-card-title">{stop.name}</h2>
          <span className="platform-badge">{stop.platformLabel}</span>
        </div>
        <button
          type="button"
          className="mini-planet-zoom-btn"
          onClick={onToggleWholePlanet}
          title="Zoom out and see the whole planet"
        >
          <Globe size={14} aria-hidden="true" />
          <span>Whole Planet</span>
        </button>
      </header>

      {/* Scrollable Wide 55% Station Content */}
      <div className="station-card-body">
        {/* PLATFORM 0 — HOME STATION */}
        {stop.slug === 'home' && (
          <div className="station-stack">
            <div className="home-hero-intro">
              <div className="home-mini-avatar-frame">
                <img src="./khushi-profile.png" alt={WORLD_IDENTITY.name} />
              </div>
              <div className="home-intro-copy">
                <p className="station-prose">{WORLD_IDENTITY.shortBio}</p>
                <div className="pill-links-wrap">
                  <a href={`mailto:${WORLD_IDENTITY.primaryEmail}`} className="chip-link">
                    Email
                  </a>
                  <a
                    href={WORLD_IDENTITY.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chip-link"
                  >
                    LinkedIn ↗
                  </a>
                  <a
                    href={WORLD_IDENTITY.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chip-link"
                  >
                    GitHub ↗
                  </a>
                  <button type="button" className="chip-link" onClick={onOpenResumeModal}>
                    Résumé
                  </button>
                  <a
                    href={WORLD_IDENTITY.legacyPortfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chip-link"
                  >
                    Archive v1 ↗
                  </a>
                </div>
              </div>
            </div>

            <div className="mini-metrics-grid four-col-desktop">
              <div className="mini-metric-tile">
                <span className="mono-kicker">DISPLACE ’26</span>
                <strong>4th Global</strong>
              </div>
              <div className="mini-metric-tile">
                <span className="mono-kicker">API LATENCY</span>
                <strong>800→100ms</strong>
              </div>
              <div className="mini-metric-tile">
                <span className="mono-kicker">BMSCE CGPA</span>
                <strong>9.65 / 10</strong>
              </div>
              <div className="mini-metric-tile">
                <span className="mono-kicker">LEADERSHIP</span>
                <strong>117 Events</strong>
              </div>
            </div>

            <div className="interactive-shortcuts-grid">
              <button
                type="button"
                className="shortcut-feature-tile"
                onClick={() => onNavigateStation(5)}
              >
                <span className="mono-kicker">PLATFORM 5 · SKILLS</span>
                <strong>💎 Tap on the 3D Crystals</strong>
                <small>Light up skill spires around the Observatory</small>
              </button>
              <button
                type="button"
                className="shortcut-feature-tile"
                onClick={onToggleWholePlanet}
              >
                <span className="mono-kicker">ORBITAL CAMERA</span>
                <strong>🌍 Zoom Out: Whole Planet</strong>
                <small>Spin the full 360° miniature railway world</small>
              </button>
              <button
                type="button"
                className="shortcut-feature-tile"
                onClick={() => {
                  onNavigateStation(8);
                  onSetLanternComposerOpen(true);
                }}
              >
                <span className="mono-kicker">PLATFORM 8 · LANTERN HILL</span>
                <strong>🏮 Leave a Sky-Lantern</strong>
                <small>Release a glowing lantern over Lantern Hill</small>
              </button>
              <button
                type="button"
                className="shortcut-feature-tile"
                onClick={() => onNavigateStation(8)}
              >
                <span className="mono-kicker">PLATFORM 8 · AIRMAIL</span>
                <strong>✈️ Send Mail &amp; Fly Plane</strong>
                <small>Watch the 3D Mail Biplane soar into the sky</small>
              </button>
            </div>

            <div className="home-bottom-row">
              <p className="station-hint">
                Use the split-flap departure board, bottom dock stops, <kbd>←</kbd> <kbd>→</kbd>{' '}
                arrow keys, scroll wheel zoom, or tap any 3D station building on the planet to
                travel.
              </p>
              <button
                type="button"
                className="express-inline-btn"
                onClick={onOpenExpressModal}
              >
                <Zap size={15} aria-hidden="true" />
                <span>Express: 30-second version</span>
              </button>
            </div>
          </div>
        )}

        {/* PLATFORM 1 — ABOUT ME */}
        {stop.slug === 'about' && (
          <div className="station-stack">
            <div className="about-bio-columns">
              {WORLD_IDENTITY.extendedBio.map((para, idx) => (
                <p key={idx} className="station-prose">
                  {para}
                </p>
              ))}
            </div>

            <div className="subsection-block">
              <h3 className="mono-section-label">BEYOND THE CODE · 6 OFF-DUTY INTERESTS</h3>
              <div className="interests-chip-grid">
                {WORLD_IDENTITY.interests.map((item) => (
                  <div key={item.name} className="interest-pill" title={item.note}>
                    <strong>{item.name}</strong>
                    <span>{item.note}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PLATFORM 2 — EDUCATION */}
        {stop.slug === 'education' && (
          <div className="station-stack">
            {EDUCATION_RECORDS.map((ed) => (
              <article key={ed.id} className="world-article-card spacious-card">
                <div className="article-head">
                  <h3>{ed.institution}</h3>
                  <span className="mono-meta">{ed.period}</span>
                </div>
                <p className="article-role">{ed.degree}</p>
                <div className="score-badges-row">
                  {ed.metrics.map((m) => (
                    <span key={m.label} className="mono-score-pill">
                      {m.label} <strong>{m.value}</strong>
                    </span>
                  ))}
                </div>
                <ul className="article-bullets">
                  {ed.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}

        {/* PLATFORM 3 — EXPERIENCE (2-COLUMN WIDE DESKTOP GRID) */}
        {stop.slug === 'experience' && (
          <div className="cards-grid-2col">
            {EXPERIENCE_ENTRIES.map((exp) => {
              const expanded = Boolean(expandedIds[exp.id]);
              return (
                <article key={exp.id} className="world-article-card">
                  <div className="article-head">
                    <h3>{exp.company}</h3>
                    <span className="mono-meta">{exp.period}</span>
                  </div>
                  <p className="article-role">{exp.role}</p>
                  <span className="highlight-tag">{exp.badge}</span>
                  <p className="article-summary">{exp.summary}</p>

                  <button
                    type="button"
                    className="accordion-pill-btn"
                    onClick={() => toggleExpand(exp.id)}
                    aria-expanded={expanded}
                  >
                    <ChevronDown
                      size={14}
                      className={`chev-icon ${expanded ? 'is-open' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{expanded ? 'Hide case study' : 'Read the case study'}</span>
                  </button>

                  {expanded && (
                    <div className="case-study-drawer">
                      <ul className="article-bullets">
                        {exp.caseStudy.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                      <div className="mini-tag-cloud">
                        {exp.stack.map((t) => (
                          <span key={t} className="tech-mini-tag">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {exp.relatedProjectLabel && (
                    <button
                      type="button"
                      className="see-also-link"
                      onClick={() => onNavigateStation(4)}
                    >
                      See also: {exp.relatedProjectLabel} →
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* PLATFORM 4 — PROJECTS (ALL 8 PROJECTS IN 2-COLUMN WIDE DESKTOP GRID) */}
        {stop.slug === 'projects' && (
          <div className="cards-grid-2col">
            {PROJECT_ENTRIES.map((proj) => {
              const expanded = Boolean(expandedIds[proj.id]);
              return (
                <article key={proj.id} className="world-article-card">
                  <div className="article-head">
                    <h3>{proj.title}</h3>
                    <span className="mono-meta">{proj.period}</span>
                  </div>
                  <span className="highlight-tag">{proj.metricBadge}</span>
                  <p className="article-summary">{proj.summary}</p>

                  <div className="article-actions-row">
                    <button
                      type="button"
                      className="accordion-pill-btn"
                      onClick={() => toggleExpand(proj.id)}
                      aria-expanded={expanded}
                    >
                      <ChevronDown
                        size={14}
                        className={`chev-icon ${expanded ? 'is-open' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{expanded ? 'Hide details' : 'Read the case study'}</span>
                    </button>

                    {proj.liveUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="chip-link"
                      >
                        {proj.liveLabel ?? 'Live Demo'} <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                    <a
                      href={proj.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="chip-link"
                    >
                      GitHub <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>

                  {expanded && (
                    <div className="case-study-drawer">
                      {proj.imageUrl && (
                        <img
                          src={proj.imageUrl}
                          alt={proj.title}
                          loading="lazy"
                          decoding="async"
                          className="project-inline-thumb"
                        />
                      )}
                      <ul className="article-bullets">
                        {proj.caseStudy.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                      <div className="mini-tag-cloud">
                        {proj.stack.map((t) => (
                          <span key={t} className="tech-mini-tag">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {proj.relatedExpLabel && (
                    <button
                      type="button"
                      className="see-also-link"
                      onClick={() => onNavigateStation(3)}
                    >
                      See also: {proj.relatedExpLabel} →
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* PLATFORM 5 — SKILLS (TAP ON 3D CRYSTALS OR CLICK SKILL PILLS!) */}
        {stop.slug === 'skills' && (
          <div className="station-stack">
            <div className="crystal-garden-status-bar">
              <p className="station-hint">
                <Sparkles size={14} aria-hidden="true" />
                <strong>Interactive Crystal Garden:</strong> Tap directly on any <strong>3D crystal spire</strong> outside the Observatory (on the left) — or pick a skill below — to illuminate it!
              </p>
              {activeCrystalGroup && (
                <div
                  className="active-crystal-readout"
                  style={{ borderColor: activeCrystalGroup.crystalColorHex }}
                >
                  <span style={{ color: activeCrystalGroup.crystalColorHex }}>◆ ACTIVE CRYSTAL:</span>
                  <strong>{activeCrystalGroup.category}</strong>
                </div>
              )}
            </div>

            <div className="skills-grid-2col">
              {SKILL_CRYSTAL_GROUPS.map((group) => {
                const isGroupActive = activeCrystalCluster === group.clusterIndex;
                return (
                  <div
                    key={group.id}
                    className={`skill-crystal-section ${isGroupActive ? 'is-group-highlighted' : ''}`}
                    style={
                      isGroupActive
                        ? { borderColor: `${group.crystalColorHex}66` }
                        : undefined
                    }
                  >
                    <h3 className="mono-section-label" style={{ color: group.crystalColorHex }}>
                      ● {group.category}
                    </h3>
                    <div className="crystal-pills-list">
                      {group.skills.map((sk) => {
                        const isSelected = selectedSkillName === sk.name;
                        return (
                          <button
                            key={sk.name}
                            type="button"
                            className={`crystal-skill-btn ${isSelected ? 'is-lit' : ''}`}
                            style={
                              isSelected
                                ? {
                                    borderColor: group.crystalColorHex,
                                    boxShadow: `0 0 16px ${group.crystalColorHex}40`,
                                  }
                                : undefined
                            }
                            onClick={() => onSelectSkillCrystal(group.clusterIndex, sk.name)}
                          >
                            <span
                              className="crystal-diamond"
                              style={{ color: group.crystalColorHex }}
                            >
                              ◆
                            </span>
                            <span className="crystal-skill-text">
                              <strong>{sk.name}</strong>
                              <small>Used in: {sk.usedIn}</small>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PLATFORM 6 — ACHIEVEMENTS & LEADERSHIP */}
        {stop.slug === 'achievements' && (
          <div className="cards-grid-2col">
            {ACHIEVEMENT_GROUPS.map((ach) => (
              <article key={ach.id} className="world-article-card">
                <span className="mono-kicker">{ach.category}</span>
                <h3 className="ach-highlight-title">{ach.highlight}</h3>
                <ul className="article-bullets">
                  {ach.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}

        {/* PLATFORM 7 — GALLERY */}
        {stop.slug === 'gallery' && (
          <div className="station-stack">
            <p className="station-prose">
              A visual exhibition of live deployed interfaces, deep-learning workbenches, and
              high-concurrency system architectures.
            </p>

            <div className="gallery-3x2-grid">
              {GALLERY_FRAMES.map((frame, idx) => (
                <button
                  key={frame.id}
                  type="button"
                  className="gallery-thumb-btn"
                  onClick={() => onOpenGalleryLightbox(idx)}
                >
                  {frame.imageUrl ? (
                    <img
                      src={frame.imageUrl}
                      alt={frame.title}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div
                      className="gallery-procedural-tile"
                      style={{ borderColor: frame.accentHex }}
                    >
                      <span className="mono-kicker" style={{ color: frame.accentHex }}>
                        {frame.tag}
                      </span>
                      <strong>{frame.title}</strong>
                    </div>
                  )}
                  <span className="gallery-thumb-caption">{frame.title}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="express-inline-btn"
              onClick={() => onOpenGalleryLightbox(0)}
            >
              <span>Open full-screen gallery</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* PLATFORM 8 — CONTACT, SOARING MAIL BIPLANE & LANTERN HILL */}
        {stop.slug === 'contact' && (
          <div className="station-stack">
            <div className="contact-top-channels">
              <div className="contact-kv-group">
                <span className="mono-section-label">EMAIL (PRIMARY &amp; ACADEMIC)</span>
                <div className="copy-line-row">
                  <a href={`mailto:${WORLD_IDENTITY.primaryEmail}`} className="underline-link">
                    {WORLD_IDENTITY.primaryEmail}
                  </a>
                  <button
                    type="button"
                    className="mini-copy-btn"
                    onClick={() => copyText('e1', WORLD_IDENTITY.primaryEmail)}
                    aria-label="Copy primary email"
                  >
                    {copiedKey === 'e1' ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </div>
                <div className="copy-line-row">
                  <a href={`mailto:${WORLD_IDENTITY.academicEmail}`} className="underline-link">
                    {WORLD_IDENTITY.academicEmail}
                  </a>
                  <button
                    type="button"
                    className="mini-copy-btn"
                    onClick={() => copyText('e2', WORLD_IDENTITY.academicEmail)}
                    aria-label="Copy academic email"
                  >
                    {copiedKey === 'e2' ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </div>
              </div>

              <div className="contact-kv-group">
                <span className="mono-section-label">PHONE, LOCATION &amp; PROFILES</span>
                <div className="copy-line-row">
                  <a href="tel:+916363492192" className="underline-link">
                    {WORLD_IDENTITY.phone}
                  </a>
                  <span className="mono-meta">· {WORLD_IDENTITY.location}</span>
                </div>
                <div className="elsewhere-row">
                  <a
                    href={WORLD_IDENTITY.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline-link"
                  >
                    LinkedIn ↗
                  </a>
                  <a
                    href={WORLD_IDENTITY.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline-link"
                  >
                    GitHub ↗
                  </a>
                  <button
                    type="button"
                    className="underline-link btn-as-link"
                    onClick={onOpenResumeModal}
                  >
                    resume.pdf (2026 Dossier)
                  </button>
                </div>
              </div>
            </div>

            <div className="contact-grid-2col">
              {/* 1. Leave Me a Mail -> Watch the 3D Mail Plane Fly Out! */}
              <div className="postcard-box">
                <span className="mono-section-label">✈️ LEAVE ME A MAIL · AIRMAIL RUNWAY</span>
                <p className="postcard-note">
                  Write a note below and watch the 3D vintage Mail Biplane take off and fly across
                  the starry sky on the left!
                </p>
                <form onSubmit={handlePostcardSubmit} className="postcard-form">
                  <label>
                    <span>YOUR NAME</span>
                    <input
                      type="text"
                      value={pcName}
                      onChange={(e) => setPcName(e.target.value)}
                      placeholder="Alex Rivera"
                    />
                  </label>
                  <label>
                    <span>YOUR EMAIL</span>
                    <input
                      type="email"
                      value={pcEmail}
                      onChange={(e) => setPcEmail(e.target.value)}
                      placeholder="alex@company.com"
                    />
                  </label>
                  <label>
                    <span>MESSAGE</span>
                    <textarea
                      rows={3}
                      value={pcMsg}
                      onChange={(e) => setPcMsg(e.target.value)}
                      placeholder="Say hello or share an opportunity..."
                      required
                    />
                  </label>
                  <button type="submit" className="cream-cta-btn full-width-btn">
                    <Plane size={15} aria-hidden="true" />
                    <span>Send mail &amp; launch plane</span>
                  </button>
                  {lastSentMailto && (
                    <div className="plane-sent-banner" role="status">
                      <span>✈️ Look at the 3D sky on the left — the Mail Plane is flying out!</span>
                      <a href={lastSentMailto} className="underline-link">
                        Open in Mail App ↗
                      </a>
                    </div>
                  )}
                </form>
              </div>

              {/* 2. Lantern Hill -> Leave a Glowing Sky-Lantern! */}
              <div className="lantern-hill-box">
                <span className="mono-section-label">🏮 LANTERN HILL · LEAVE A LANTERN</span>
                <p className="postcard-note">
                  Release a glowing golden sky-lantern onto Lantern Hill (or tap the 3D wooden sign
                  outside!).
                </p>
                <div className="article-actions-row">
                  <button
                    type="button"
                    className="cream-cta-btn"
                    onClick={() => onSetLanternComposerOpen(!lanternComposerOpen)}
                  >
                    <Flame size={14} aria-hidden="true" />
                    <span>{lanternComposerOpen ? 'Close composer' : 'Leave a lantern'}</span>
                  </button>
                  <button
                    type="button"
                    className="chip-link"
                    onClick={() => setReadingLanterns((r) => !r)}
                  >
                    {readingLanterns ? 'Hide notes' : `Read lanterns (${lanterns.length})`}
                  </button>
                </div>

                {lanternReleasedToast && (
                  <p className="plane-sent-banner" role="status">
                    🏮 Your glowing sky-lantern is rising over Lantern Hill right now!
                  </p>
                )}

                {lanternComposerOpen && (
                  <form onSubmit={handleLanternSubmit} className="lantern-composer">
                    <input
                      type="text"
                      value={lanternAuthor}
                      onChange={(e) => setLanternAuthor(e.target.value)}
                      placeholder="Your name or callsign"
                    />
                    <textarea
                      rows={2}
                      value={lanternText}
                      onChange={(e) => setLanternText(e.target.value)}
                      placeholder="Write a warm note to float above Lantern Hill..."
                      required
                    />
                    <button type="submit" className="cream-cta-btn full-width-btn">
                      Release sky-lantern ✨
                    </button>
                  </form>
                )}

                {readingLanterns && (
                  <div className="lantern-notes-list">
                    {lanterns.map((l) => (
                      <div key={l.id} className="lantern-note-item">
                        <p>“{l.message}”</p>
                        <span>
                          — {l.author} · {l.tag}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sticky Footer */}
      <footer className="station-card-footer">
        <button
          type="button"
          className="cream-cta-btn continue-cta"
          onClick={() => onNavigateStation(nextStop.index)}
        >
          <span>
            Continue to {nextStop.slug === 'achievements' ? 'Achievements' : nextStop.name}
          </span>
          <ArrowRight size={16} aria-hidden="true" />
        </button>

        <button type="button" className="ghost-pill-btn" onClick={onClose}>
          Close
        </button>
      </footer>
    </aside>
  );
};
