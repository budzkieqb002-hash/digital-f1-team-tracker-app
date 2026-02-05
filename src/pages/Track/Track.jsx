import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getTeams } from '../../services/firebaseService';
import './track.css';

export default function Track() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [levels, setLevels] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    getTeams()
      .then(setTeams)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const levelUp = (id) => {
    setLevels(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  return (
    <div className="track-page">
      <header className="track-header">
        
      </header>

      <div className="track-content">
        <h1 className="select-header">Select a team</h1>
        {loading && <p style={{ color: 'rgba(255,255,255,0.8)' }}>Loading teams…</p>}
        <div className="team-buttons">
          {teams.map(team => (
           <button
            key={team.id}
            className={`team-btn ${selected === team.id ? 'active' : ''}`}
            style={{ background: team.color, color: team.textColor }}
          onClick={() => {
            navigate('/podium', { 
               state: { 
               selectedTeam: team, 
               teams: teams.map(t => ({ ...t, level: levels[t.id] || 0 })),  // Include levels in teams
               levels: levels 
    } 
  });
}}
        >
          <span className="team-name">{team.name}</span>
          {levels[team.id] && <span className="team-level">Lv {levels[team.id]}</span>}
          </button>
          ))}
        </div>

        {selected && (
          <div className="team-actions">
            <button className="btn primary" onClick={() => levelUp(selected)}>
              Level Up
            </button>
            <Link to="/podium" className="btn primary">
              View Podium
            </Link>
          </div>
        )}
      </div>

      <footer className="track-footer"></footer>
      
      
    </div>
  );
}