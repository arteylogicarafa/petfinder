import { useNavigate } from 'react-router-dom';
import './Situation.css';

export default function Situation() {
  const navigate = useNavigate();

  return (
    <div className="situation-container">
      <h2 className="situation-title">What situation are you<br/>in?</h2>
      
      <div className="cards-wrapper">
        <div className="situation-card" onClick={() => navigate('/report?status=lost')}>
          <div className="card-icon-wrapper">
            <span className="card-emoji">❓🐾</span>
          </div>
          <p className="card-text">I lost<br/>my animal</p>
        </div>

        <div className="situation-card" onClick={() => navigate('/report?status=found')}>
          <div className="card-icon-wrapper">
            <span className="card-emoji">🏠🐾</span>
          </div>
          <p className="card-text">I found<br/>a lost animal</p>
        </div>

        <div className="situation-card" onClick={() => navigate('/report?status=stray')}>
          <div className="card-icon-wrapper">
            <span className="card-emoji">👁️🐾</span>
          </div>
          <p className="card-text">I saw<br/>a stray animal</p>
        </div>
      </div>
    </div>
  );
}
