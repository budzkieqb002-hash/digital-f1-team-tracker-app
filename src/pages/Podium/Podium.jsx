import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import { getTeams, getStandings, saveStandings } from '../../services/firebaseService';
import './podium.css';

const LEVEL_TO_CHALLENGE = 5;

// Rewards system: Define rewards unlocked at certain levels
const getRewards = (level) => {
  const rewards = [
    { level: 3, name: 'Bronze Badge', description: 'A shiny bronze badge for your team!' },
    { level: 5, name: 'Silver Trophy', description: 'An elegant silver trophy.' },
    { level: 10, name: 'Gold Champion Cup', description: 'The ultimate gold cup for champions!' },
    { level: 15, name: 'Platinum Star', description: 'A rare platinum star emblem.' },
  ];
  return rewards.filter(reward => level >= reward.level);
};

function mergeTeamsWithStandings(teamsList, teamLevels = {}, order = []) {
  const byId = Object.fromEntries(teamsList.map(t => [t.id, { ...t, level: teamLevels[t.id] ?? 0 }]));
  const ordered = order.length ? order.filter(id => byId[id]).map(id => byId[id]) : Object.values(byId);
  const rest = Object.values(byId).filter(t => !order.includes(t.id));
  return [...ordered, ...rest];
}

export default function Podium() {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedTeam = location.state?.selectedTeam;
  const passedTeams = location.state?.teams;
  const passedLevels = location.state?.levels || {};

  const [teams, setTeams] = useState(passedTeams || []);
  const [loading, setLoading] = useState(!passedTeams);

  const persistStandings = useCallback((teamsList) => {
    if (teamsList.length === 0) return;
    const teamLevels = teamsList.reduce((acc, t) => ({ ...acc, [t.id]: t.level ?? 0 }), {});
    const order = teamsList.map(t => t.id);
    saveStandings(teamLevels, order).catch(console.error);
  }, []);

  // Load teams + standings from Firestore when no passed data
  useEffect(() => {
    if (passedTeams?.length) {
      getStandings().then(({ teamLevels, order }) => {
        const merged = mergeTeamsWithStandings(
          passedTeams,
          { ...teamLevels, ...passedLevels },
          order.length ? order : undefined
        );
        setTeams(merged);
      }).catch(console.error).finally(() => setLoading(false));
      return;
    }
    Promise.all([getTeams(), getStandings()])
      .then(([teamsList, { teamLevels, order }]) => {
        setTeams(mergeTeamsWithStandings(teamsList, teamLevels, order));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [passedTeams]);

  // Persist to Firestore when teams (levels/order) change
  useEffect(() => {
    if (teams.length > 0) persistStandings(teams);
  }, [teams, persistStandings]);

  function levelUp(id) {
    setTeams(prev => prev.map(t => t.id === id ? { ...t, level: t.level + 1 } : t));
  }

  function challengeForFirst(id) {
    const challenger = teams.find(t => t.id === id);
    if (!challenger || challenger.level < LEVEL_TO_CHALLENGE) return;
    // Move challenger to first position, preserve relative order for others
    setTeams(prev => {
      const others = prev.filter(t => t.id !== id);
      return [challenger, ...others];
    });
  }

  if (loading) {
    return (
      <div className="podium-page">
        <p style={{ color: 'rgba(255,255,255,0.8)' }}>Loading standings…</p>
      </div>
    );
  }

  if (teams.length === 0) {
    return (
      <div className="podium-page">
        <h1>No teams data available.</h1>
        <Link to="/track" className="btn primary">Go to Track and select a team</Link>
      </div>
    );
  }

  const topThree = teams.slice(0, 3);
  const displayTeams = selectedTeam ? teams.filter(t => t.id === selectedTeam.id) : teams;  // Focus on selected if any

  return (
    <div className="podium-page">
      <header className="podium-header">
        <h1>Podium {selectedTeam ? `for ${selectedTeam.name}` : ''}</h1>
        <div>
          <Link to="/" className="btn ghost">Paddock</Link>
        </div>
      </header>

      <section className="podium-stage" aria-live="polite">
        {topThree.map((t, i) => {
          const pos = i + 1;
          const className = `pod pos${pos}`;
          const medalClass = pos === 1 ? 'gold' : pos === 2 ? 'silver' : 'bronze';
          return (
            <div className={className} key={t.id}>
              <div className={`medal ${medalClass}`}>{pos}</div>
              <div className="name">{t.name}</div>
              <div style={{marginTop:8, fontSize:13, color:'rgba(245,246,247,0.85)'}}>Level: {t.level}</div>
            </div>
          );
        })}
      </section>

      <section style={{padding:20, marginTop:24}}>
        <h3 style={{marginTop:0}}>Teams & Leveling {selectedTeam ? `(Focused on ${selectedTeam.name})` : ''}</h3>
        <div style={{display:'grid', gap:12}}>
          {displayTeams.map(t => {
            const unlockedRewards = getRewards(t.level);
            return (
              <div key={t.id} style={{display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, padding:12, borderRadius:10, background:'rgba(255,255,255,0.02)'}}>
                <div>
                  <div style={{fontWeight:800}}>{t.name} <span style={{opacity:0.7}}>({t.id})</span></div>
                  <div style={{fontSize:13, color:'rgba(245,246,247,0.75)'}}>Level: {t.level}</div>
                  {/* Rewards Display */}
                  {unlockedRewards.length > 0 && (
                    <div className="rewards-list" style={{marginTop:8, fontSize:12}}>
                      <strong>Rewards:</strong>
                      <ul style={{margin:0, paddingLeft:16}}>
                        {unlockedRewards.map((reward, idx) => (
                          <li key={idx}>{reward.name} - {reward.description}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div style={{display:'flex', gap:10}}>
                  <button className="btn" onClick={() => levelUp(t.id)}>Level Up</button>
                  <button
                    className="btn primary"
                    disabled={t.level < LEVEL_TO_CHALLENGE}
                    onClick={() => challengeForFirst(t.id)}
                    title={t.level < LEVEL_TO_CHALLENGE ? `Need level ${LEVEL_TO_CHALLENGE} to challenge` : 'Challenge for 1st'}
                  >
                    Challenge 1st
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <footer style={{textAlign:'center', marginTop:28}}>
        <Link to="/" className="btn primary">Back to Paddock</Link>
        {selectedTeam && (
          <button 
            className="btn secondary" 
            style={{marginLeft:10}} 
            onClick={() => navigate('/', { state: { levels: teams.reduce((acc, t) => ({ ...acc, [t.id]: t.level }), {}) } })}
          >
            Back to Track (with Levels)
          </button>
        )}
      </footer>
    </div>
  );
}