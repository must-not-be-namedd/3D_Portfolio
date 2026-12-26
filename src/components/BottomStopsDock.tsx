import React from 'react';
import {
  Briefcase,
  Cog,
  Globe,
  Home,
  House,
  Image,
  Landmark,
  Mail,
  RotateCcw,
  Telescope,
  TrainFront,
  Trophy,
} from 'lucide-react';
import { STATION_STOPS, StationSlug } from '../data/planetWorldData';

interface BottomStopsDockProps {
  activeStationIndex: number;
  visitedStations: number[];
  driversCab: boolean;
  wholePlanetView: boolean;
  shiftedLeft: boolean;
  onSelectStation: (index: number) => void;
  onToggleDriversCab: () => void;
  onToggleWholePlanet: () => void;
  onResetJourney: () => void;
}

function renderStationIcon(slug: StationSlug) {
  switch (slug) {
    case 'home':
      return <Home size={15} aria-hidden="true" />;
    case 'about':
      return <House size={15} aria-hidden="true" />;
    case 'education':
      return <Landmark size={15} aria-hidden="true" />;
    case 'experience':
      return <Briefcase size={15} aria-hidden="true" />;
    case 'projects':
      return <Cog size={15} aria-hidden="true" />;
    case 'skills':
      return <Telescope size={15} aria-hidden="true" />;
    case 'achievements':
      return <Trophy size={15} aria-hidden="true" />;
    case 'gallery':
      return <Image size={15} aria-hidden="true" />;
    case 'contact':
      return <Mail size={15} aria-hidden="true" />;
  }
}

export const BottomStopsDock: React.FC<BottomStopsDockProps> = ({
  activeStationIndex,
  visitedStations,
  driversCab,
  wholePlanetView,
  shiftedLeft,
  onSelectStation,
  onToggleDriversCab,
  onToggleWholePlanet,
  onResetJourney,
}) => {
  return (
    <nav
      className={`bottom-stops-dock glass-panel ${shiftedLeft ? 'is-shifted-left' : ''}`}
      aria-label="Stops"
    >
      <div className="dock-group" role="group" aria-label="Camera modes">
        <button
          type="button"
          className={`dock-stop-btn cab-toggle-btn ${driversCab ? 'is-cab-active' : ''}`}
          onClick={onToggleDriversCab}
          aria-pressed={driversCab}
          aria-label="Driver's seat"
          title={driversCab ? "Exit Driver's seat view" : "Driver's seat (First-person cab view)"}
        >
          <TrainFront size={15} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`dock-stop-btn planet-toggle-btn ${wholePlanetView ? 'is-cab-active' : ''}`}
          onClick={onToggleWholePlanet}
          aria-pressed={wholePlanetView}
          aria-label="Zoom out to whole planet"
          title={wholePlanetView ? 'Return to station zoom' : 'Zoom out and see the whole planet'}
        >
          <Globe size={15} aria-hidden="true" />
        </button>
      </div>

      <span className="dock-divider" aria-hidden="true" />

      <div className="dock-stops-list">
        {STATION_STOPS.map((stop) => {
          const isActive = stop.index === activeStationIndex;
          const isVisited = visitedStations.includes(stop.index);
          return (
            <button
              key={stop.slug}
              type="button"
              className={`dock-stop-btn ${isActive && !wholePlanetView ? 'is-active' : ''}`}
              onClick={() => onSelectStation(stop.index)}
              aria-label={stop.name}
              aria-current={isActive ? 'step' : undefined}
              title={`${stop.platformLabel} — ${stop.name}`}
            >
              {renderStationIcon(stop.slug)}
              {isVisited && !isActive && <span className="visited-gold-dot" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <span className="dock-divider" aria-hidden="true" />

      <button
        type="button"
        className="dock-stop-btn"
        onClick={onResetJourney}
        aria-label="Reset journey"
        title="Reset journey to Home Station"
      >
        <RotateCcw size={14} aria-hidden="true" />
      </button>
    </nav>
  );
};
