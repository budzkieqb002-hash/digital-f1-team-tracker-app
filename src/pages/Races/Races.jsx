import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getRaces, addRace } from '../../services/firebaseService';
import './races.css';

export default function Races() {
  const [races, setRaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', date: '', circuit: '', status: 'upcoming' });

  const loadRaces = () => {
    setLoading(true);
    getRaces()
      .then(setRaces)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => loadRaces(), []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addRace({
      name: form.name.trim(),
      date: form.date.trim(),
      circuit: form.circuit.trim(),
      status: form.status,
    })
      .then(() => {
        setForm({ name: '', date: '', circuit: '', status: 'upcoming' });
        loadRaces();
      })
      .catch(console.error);
  };

  return (
    <div className="races-page">
      <header className="races-header">
        <h1>Races</h1>
        <Link to="/" className="btn ghost">Paddock</Link>
      </header>

      <section className="races-form-section">
        <h2>Add race</h2>
        <form onSubmit={handleSubmit} className="races-form">
          <input
            type="text"
            placeholder="Race name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <input
            type="text"
            placeholder="Date (e.g. 2025-03-02)"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          />
          <input
            type="text"
            placeholder="Circuit"
            value={form.circuit}
            onChange={(e) => setForm((f) => ({ ...f, circuit: e.target.value }))}
          />
          <select
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
          >
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
          </select>
          <button type="submit" className="btn primary">Add race</button>
        </form>
      </section>

      <section className="races-list-section">
        <h2>Race calendar</h2>
        {loading && <p className="races-loading">Loading races…</p>}
        {!loading && races.length === 0 && (
          <p className="races-empty">No races yet. Add one above.</p>
        )}
        <ul className="races-list">
          {races.map((race) => (
            <li key={race.id} className="race-card">
              <div className="race-name">{race.name}</div>
              {race.circuit && <div className="race-circuit">{race.circuit}</div>}
              {race.date && <div className="race-date">{race.date}</div>}
              <span className={`race-status race-status-${race.status}`}>{race.status}</span>
            </li>
          ))}
        </ul>
      </section>

      <footer className="races-footer">
        <Link to="/" className="btn primary">Back to Paddock</Link>
      </footer>
    </div>
  );
}
