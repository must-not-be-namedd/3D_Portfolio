import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Compass, FileDown, Globe, Mail, TrainFront } from 'lucide-react';
import {
  INITIAL_LANTERNS,
  SKILL_CRYSTAL_GROUPS,
  SkyLanternNote,
  STATION_STOPS,
  WORLD_IDENTITY,
} from './data/planetWorldData';
import { PlanetWorldCanvas } from './components/PlanetWorldCanvas';
import { SplitFlapBoard } from './components/SplitFlapBoard';
import { BottomStopsDock } from './components/BottomStopsDock';
import { StationSidebarCard } from './components/StationSidebarCard';
import {
  ExpressAndResumeModal,
  GalleryLightboxModal,
} from './components/ExpressAndModals';

function parseHashToStationIndex(): { entered: boolean; index: number } {
  if (typeof window === 'undefined') return { entered: false, index: 0 };
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!raw) return { entered: false, index: 0 };
  const found = STATION_STOPS.find((s) => s.slug === raw);
  return found ? { entered: true, index: found.index } : { entered: false, index: 0 };
}

export const App: React.FC = () => {
  const initialRoute = parseHashToStationIndex();

  const [sceneReady, setSceneReady] = useState(false);
  const [enteredWorld, setEnteredWorld] = useState(initialRoute.entered);
  const [activeStationIndex, setActiveStationIndex] = useState(initialRoute.index);
  const [visitedStations, setVisitedStations] = useState<number[]>(
    initialRoute.entered ? [initialRoute.index] : [0]
  );
  const [cardOpen, setCardOpen] = useState(true);
  const [inTransit, setInTransit] = useState(false);
  const [driversCab, setDriversCab] = useState(false);
  const [wholePlanetView, setWholePlanetView] = useState(false);

  // Interactive 3D World Props State
  const [activeCrystalCluster, setActiveCrystalCluster] = useState<number | null>(2);
  const [selectedSkillName, setSelectedSkillName] = useState<string | null>(
    SKILL_CRYSTAL_GROUPS[2].skills[2].name
  );
  const [lanterns, setLanterns] = useState<SkyLanternNote[]>(INITIAL_LANTERNS);
  const [lanternComposerOpen, setLanternComposerOpen] = useState(false);
  const [mailPlaneFlightTrigger, setMailPlaneFlightTrigger] = useState(0);

  // Modals State
  const [modalMode, setModalMode] = useState<'express' | 'resume'>('express');
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const expressDialogRef = useRef<HTMLDialogElement | null>(null);
  const lightboxDialogRef = useRef<HTMLDialogElement | null>(null);
  const labelsContainerRef = useRef<HTMLDivElement | null>(null);

  const navigateToStation = useCallback((index: number, openCard = true) => {
    const normalized =
      ((index % STATION_STOPS.length) + STATION_STOPS.length) % STATION_STOPS.length;
    const stop = STATION_STOPS[normalized];
    setEnteredWorld(true);
    setWholePlanetView(false);
    setActiveStationIndex(normalized);
    setCardOpen(openCard);
    setVisitedStations((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
    if (typeof window !== 'undefined' && stop) {
      const targetHash = `#/${stop.slug}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
    }
  }, []);

  const handleRideTrain = () => {
    navigateToStation(0, true);
  };

  const handlePrevStop = useCallback(() => {
    setWholePlanetView(false);
    navigateToStation(activeStationIndex - 1, cardOpen);
  }, [activeStationIndex, cardOpen, navigateToStation]);

  const handleNextStop = useCallback(() => {
    setWholePlanetView(false);
    navigateToStation(activeStationIndex + 1, cardOpen);
  }, [activeStationIndex, cardOpen, navigateToStation]);

  const handleResetJourney = () => {
    setDriversCab(false);
    setWholePlanetView(false);
    navigateToStation(0, true);
  };

  const handleToggleDriversCab = () => {
    setWholePlanetView(false);
    setDriversCab((c) => !c);
  };

  const handleToggleWholePlanet = () => {
    setDriversCab(false);
    setWholePlanetView((w) => !w);
  };

  const openExpressOrResume = (mode: 'express' | 'resume') => {
    setModalMode(mode);
    requestAnimationFrame(() => {
      expressDialogRef.current?.showModal();
    });
  };

  const openGalleryLightbox = (idx = 0) => {
    setLightboxIndex(idx);
    requestAnimationFrame(() => {
      lightboxDialogRef.current?.showModal();
    });
  };

  const handleOpenLanternFrom3D = useCallback(() => {
    setDriversCab(false);
    setWholePlanetView(false);
    navigateToStation(8, true);
    setLanternComposerOpen(true);
  }, [navigateToStation]);

  // Direct 3D Crystal Tap handler!
  const handleSelectCrystalFrom3D = useCallback(
    (clusterIndex: number) => {
      const grp = SKILL_CRYSTAL_GROUPS[clusterIndex];
      if (!grp) return;
      setDriversCab(false);
      setWholePlanetView(false);
      if (activeStationIndex !== 5) {
        navigateToStation(5, true);
      } else {
        setCardOpen(true);
      }
      setActiveCrystalCluster(clusterIndex);
      if (grp.skills[0]) {
        setSelectedSkillName(grp.skills[0].name);
      }
    },
    [activeStationIndex, navigateToStation]
  );

  const handleAddLantern = (author: string, message: string) => {
    setLanterns((prev) => [
      {
        id: `l-${Date.now()}`,
        author,
        message,
        tag: 'Lantern Hill',
      },
      ...prev,
    ]);
  };

  const handleSendPostcard = (_name: string, _email: string, _msg: string) => {
    // Launch the 3D Mail Biplane across the starry sky immediately without hijacking browser focus!
    setMailPlaneFlightTrigger((n) => n + 1);
  };

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashToStationIndex();
      if (parsed.entered) {
        setEnteredWorld(true);
        setActiveStationIndex(parsed.index);
        setVisitedStations((prev) =>
          prev.includes(parsed.index) ? prev : [...prev, parsed.index]
        );
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!enteredWorld) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.querySelector('dialog[open]')) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextStop();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevStop();
      }
    };

    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [enteredWorld, handleNextStop, handlePrevStop]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const showSidebarCard = enteredWorld && cardOpen && !driversCab && !wholePlanetView;
  const shiftHudLeft = showSidebarCard;
  const currentStop = STATION_STOPS[activeStationIndex] ?? STATION_STOPS[0];
  const nextStop = STATION_STOPS[(activeStationIndex + 1) % STATION_STOPS.length];

  return (
    <div className="planet-app-shell">
      {/* Full-Viewport 3D Spherical Planet, Train & 9 Architectural Stations */}
      <PlanetWorldCanvas
        enteredWorld={enteredWorld}
        activeStationIndex={activeStationIndex}
        visitedStations={visitedStations}
        cardOpen={showSidebarCard}
        driversCab={driversCab}
        wholePlanetView={wholePlanetView}
        activeCrystalCluster={activeCrystalCluster}
        lanternCount={lanterns.length}
        mailPlaneFlightTrigger={mailPlaneFlightTrigger}
        onReady={handleSceneReady}
        onTransitStateChange={setInTransit}
        onSelectStationFrom3D={(idx) => navigateToStation(idx, true)}
        onSelectCrystalFrom3D={handleSelectCrystalFrom3D}
        onOpenLanternComposerFrom3D={handleOpenLanternFrom3D}
        labelsContainerRef={labelsContainerRef}
      />

      {/* Projected 3D Floating Pill Badges Overlay */}
      <div ref={labelsContainerRef} className="projected-pills-layer" aria-hidden={!enteredWorld} />

      {/* Initial Loader Overlay ("Laying the tracks…") */}
      {!sceneReady && (
        <div className="tracks-loader-overlay" role="progressbar" aria-label="Laying the tracks…">
          <div className="loader-spinner" />
          <p>Laying the tracks…</p>
        </div>
      )}

      {/* Persistent Top-Left & Top-Right Glassmorphic Corner Pills */}
      <button
        type="button"
        className="corner-pill top-left-pill glass-panel"
        onClick={() => openExpressOrResume('resume')}
      >
        <FileDown size={15} aria-hidden="true" />
        <span>Résumé</span>
      </button>

      <button
        type="button"
        className="corner-pill top-right-pill glass-panel"
        onClick={() => {
          setDriversCab(false);
          setWholePlanetView(false);
          navigateToStation(8, true);
        }}
      >
        <Mail size={15} aria-hidden="true" />
        <span>Contact</span>
      </button>

      {/* Landing Veil Card (with Khushi's Real Framed Cutout Portrait!) */}
      {!enteredWorld && (
        <div className="landing-veil">
          <main className="landing-card glass-panel">
            <div className="landing-portrait-stage">
              <div className="portrait-aurora-ring" aria-hidden="true" />
              <img
                src="./khushi-profile.png"
                alt={`Photo of ${WORLD_IDENTITY.name}`}
                className="landing-portrait-cutout"
              />
            </div>

            <div className="landing-card-content">
              <h1 className="landing-name">{WORLD_IDENTITY.name}</h1>
              <p className="landing-bio">{WORLD_IDENTITY.shortBio}</p>

              <nav className="landing-quick-links" aria-label="Quick links">
                <ul>
                  <li>
                    <button
                      type="button"
                      className="underline-link btn-as-link"
                      onClick={() => openExpressOrResume('resume')}
                    >
                      Résumé
                    </button>
                  </li>
                  <li>
                    <a
                      href={WORLD_IDENTITY.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline-link"
                    >
                      LinkedIn
                    </a>
                  </li>
                  <li>
                    <a
                      href={WORLD_IDENTITY.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline-link"
                    >
                      GitHub
                    </a>
                  </li>
                  <li>
                    <a href={`mailto:${WORLD_IDENTITY.primaryEmail}`} className="underline-link">
                      Email
                    </a>
                  </li>
                </ul>
              </nav>

              <div className="landing-cta-stack">
                <button
                  type="button"
                  className="ride-train-cta"
                  onClick={handleRideTrain}
                >
                  <span>Ride the train</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="express-30s-btn"
                  onClick={() => openExpressOrResume('express')}
                >
                  Express: 30-second version
                </button>
              </div>
            </div>
          </main>
        </div>
      )}

      {/* Active World Journey HUD */}
      {enteredWorld && (
        <>
          <SplitFlapBoard
            activeStationIndex={activeStationIndex}
            inTransit={inTransit}
            shiftedLeft={shiftHudLeft}
            onPrev={handlePrevStop}
            onNext={handleNextStop}
          />

          {/* 55%-Width Information Card in Normal Side View */}
          <StationSidebarCard
            stationIndex={activeStationIndex}
            isOpen={showSidebarCard}
            onClose={() => setCardOpen(false)}
            onNavigateStation={(idx) => navigateToStation(idx, true)}
            onToggleWholePlanet={handleToggleWholePlanet}
            onOpenExpressModal={() => openExpressOrResume('express')}
            onOpenResumeModal={() => openExpressOrResume('resume')}
            onOpenGalleryLightbox={openGalleryLightbox}
            activeCrystalCluster={activeCrystalCluster}
            selectedSkillName={selectedSkillName}
            onSelectSkillCrystal={(clusterIdx, skName) => {
              setActiveCrystalCluster(clusterIdx);
              setSelectedSkillName(skName);
            }}
            lanterns={lanterns}
            lanternComposerOpen={lanternComposerOpen}
            onSetLanternComposerOpen={setLanternComposerOpen}
            onAddLantern={handleAddLantern}
            onSendPostcard={handleSendPostcard}
          />

          {/* Driver's Cab View: Smoke-Free Windshield + Station Highlights & What to Expect Card! */}
          {driversCab && (
            <aside
              className="cab-highlights-card glass-panel"
              aria-label={`Driver's cab highlights for ${currentStop.name}`}
            >
              <div className="cab-highlights-top">
                <span className="cab-mode-pill">
                  <TrainFront size={13} aria-hidden="true" /> DRIVER’S CAB · {currentStop.platformLabel}
                </span>
                <button
                  type="button"
                  className="chip-link"
                  onClick={() => {
                    setDriversCab(false);
                    setCardOpen(true);
                  }}
                >
                  Side View
                </button>
              </div>

              <h2 className="cab-station-heading">{currentStop.name}</h2>
              <p className="cab-station-tagline">{currentStop.cabHighlights.tagline}</p>

              <div className="cab-what-to-expect">
                <span className="mono-kicker">STATION HIGHLIGHTS &amp; WHAT TO EXPECT</span>
                <ul>
                  {currentStop.cabHighlights.points.map((pt, idx) => (
                    <li key={idx}>{pt}</li>
                  ))}
                </ul>
              </div>

              <div className="cab-footer-actions">
                <button
                  type="button"
                  className="cream-cta-btn"
                  onClick={handleNextStop}
                >
                  <span>Drive to {nextStop.slug === 'achievements' ? 'Achievements' : nextStop.name}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </aside>
          )}

          {/* Whole-Planet Zoom Banner */}
          {wholePlanetView && (
            <div className="whole-planet-banner glass-panel">
              <Globe size={16} aria-hidden="true" />
              <span>
                <strong>Whole Planet View</strong> · Drag to orbit 360°, scroll to zoom, or tap any
                station pill to land
              </span>
              <button
                type="button"
                className="cream-cta-btn compact-pill"
                onClick={() => {
                  setWholePlanetView(false);
                  setCardOpen(true);
                }}
              >
                <Compass size={14} aria-hidden="true" />
                <span>Land at {currentStop.name}</span>
              </button>
            </div>
          )}

          {!cardOpen && !driversCab && !wholePlanetView && (
            <button
              type="button"
              className="reopen-station-pill glass-panel"
              onClick={() => setCardOpen(true)}
            >
              Open {currentStop.name} Card
            </button>
          )}

          <BottomStopsDock
            activeStationIndex={activeStationIndex}
            visitedStations={visitedStations}
            driversCab={driversCab}
            wholePlanetView={wholePlanetView}
            shiftedLeft={shiftHudLeft}
            onSelectStation={(idx) => {
              setDriversCab(false);
              setWholePlanetView(false);
              navigateToStation(idx, true);
            }}
            onToggleDriversCab={handleToggleDriversCab}
            onToggleWholePlanet={handleToggleWholePlanet}
            onResetJourney={handleResetJourney}
          />
        </>
      )}

      {/* Express 30-Second / Printable 2026 Résumé Modal & Gallery Lightbox */}
      <ExpressAndResumeModal
        dialogRef={expressDialogRef}
        mode={modalMode}
        onJumpToStation={(idx) => navigateToStation(idx, true)}
      />

      <GalleryLightboxModal
        dialogRef={lightboxDialogRef}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
};
