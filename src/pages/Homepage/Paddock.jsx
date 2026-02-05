import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getTeams } from '../../services/firebaseService';
import f1Logo from '../../assets/f1-formula-18381-removebg-preview.png';
import sf25 from '../../assets/ferrari-SF-25-removebg-preview (1).png';
import mc35 from '../../assets/mc35-removebg-preview.png';
import rb19 from '../../assets/rb19-removebg-preview.png';
import williams from '../../assets/williams-removebg-preview.png';
import './paddock.css';

const CAR_IMAGE_BY_TEAM = {
  SF: sf25,   // Ferrari SF-25
  MC: mc35,   // McLaren MCL35
  RB: rb19,   // Red Bull RB19
  W: williams, // Williams
};

const defaultCar = f1Logo;

export default function Paddock() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const location = useLocation();

  useEffect(() => {
    getTeams()
      .then(setTeams)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // When navigating back from Track/Podium with a selected team, use it
  useEffect(() => {
    const stateTeam = location.state?.selectedTeam;
    if (stateTeam && teams.some((t) => t.id === stateTeam.id)) {
      setSelectedTeam(stateTeam);
    }
  }, [location.state?.selectedTeam, teams]);

  const carSrc = selectedTeam
    ? (CAR_IMAGE_BY_TEAM[selectedTeam.id] ?? defaultCar)
    : defaultCar;

  return (
    <div className="paddock">
      <header className="paddock-header">
        <h1>ESPREZZATURA</h1>
      </header>

      <div className="hero">
        <div className="hero-car-wrapper">
          <div
            className="hero-car-tint"
            style={
              selectedTeam
                ? { backgroundColor: selectedTeam.color }
                : undefined
            }
          />
          <img
            src={carSrc}
            alt={selectedTeam ? `${selectedTeam.name} car` : 'F1 car'}
            className="hero-car-img"
          />
          {selectedTeam && (
            <span
              className="hero-car-team"
              style={{
                background: selectedTeam.color,
                color: selectedTeam.textColor,
              }}
            >
              {selectedTeam.name}
            </span>
          )}
        </div>

        <p className="hero-pick-label">
          {selectedTeam
            ? `Showing ${selectedTeam.name} car`
            : 'Pick a team to see their car'}
        </p>

        <div className="hero-team-picker">
          {loading && (
            <p style={{ color: 'rgba(255,255,255,0.8)' }}>Loading teams…</p>
          )}
          {!loading &&
            teams.map((team) => (
              <button
                key={team.id}
                type="button"
                className={`hero-team-btn ${
                  selectedTeam?.id === team.id ? 'active' : ''
                }`}
                style={{
                  background: team.color,
                  color: team.textColor,
                }}
                onClick={() => setSelectedTeam(team)}
              >
                {team.name}
              </button>
            ))}
        </div>

        <div className="hero-actions">
          <Link to="/podium" className="btn-hero primary">
            Team Placement Status
          </Link>
          <Link
            to="/track"
            className="btn-hero secondary"
            state={
              selectedTeam
                ? { selectedTeam, teams: teams.map((t) => ({ ...t, level: 0 })) }
                : undefined
            }
          >
            PICK YOUR TEAM
          </Link>
          <Link to="/races" className="btn-hero secondary">
            Races
          </Link>
        </div>
      </div>

      <footer className="paddock-footer"></footer>
    </div>
  );
}