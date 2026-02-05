import { Routes, Route } from 'react-router-dom';
import Paddock from './pages/Homepage/Paddock';
import Track from './pages/Track/Track';
import Podium from './pages/Podium/Podium';
import Races from './pages/Races/Races';

function App() {
  return (
    <div>
      <Routes>
        <Route path="/" element={<Paddock />} />
        <Route path="/track" element={<Track />} />
        <Route path="/podium" element={<Podium />} />
        <Route path="/races" element={<Races />} />
      </Routes>
    </div>
  )
}

export default App;