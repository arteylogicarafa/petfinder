import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Report from './pages/Report';
import Details from './pages/Details';
import Situation from './pages/Situation';
import Navbar from './components/Navbar';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        <div className="header" style={{ display: 'none' }}>
          <h1>🐶 PetFinder</h1>
        </div>
        <div className="content-area">
          <Routes>
            <Route path="/" element={<Situation />} />
            <Route path="/map" element={<Home />} />
            <Route path="/report" element={<Report />} />
            <Route path="/pet/:id" element={<Details />} />
          </Routes>
        </div>
        <Navbar />
      </div>
    </Router>
  );
}

export default App;
