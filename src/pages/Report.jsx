import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Report.css';

export default function Report() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    type: 'perro',
    status: 'perdido',
    description: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate API call to Firebase/Supabase/PHP
    alert('Reporte creado con éxito!');
    navigate('/');
  };

  const handleLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => alert('Ubicación obtenida!'),
        () => alert('Error obteniendo ubicación')
      );
    }
  };

  return (
    <div className="report-container">
      <h2>Reportar Mascota</h2>
      <p className="subtitle">Ayuda a una mascota a volver a casa.</p>
      
      <form onSubmit={handleSubmit} className="report-form">
        <div className="form-group">
          <label>Estado</label>
          <div className="radio-group">
            <label className={`radio-btn ${formData.status === 'perdido' ? 'active-lost' : ''}`}>
              <input type="radio" name="status" value="perdido" 
                checked={formData.status === 'perdido'} 
                onChange={e => setFormData({...formData, status: e.target.value})} 
              />
              He perdido a mi mascota
            </label>
            <label className={`radio-btn ${formData.status === 'encontrado' ? 'active-found' : ''}`}>
              <input type="radio" name="status" value="encontrado" 
                checked={formData.status === 'encontrado'} 
                onChange={e => setFormData({...formData, status: e.target.value})} 
              />
              He encontrado una mascota
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>Nombre (opcional si es encontrado)</label>
          <input type="text" placeholder="Ej. Max" 
            value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
          />
        </div>

        <div className="form-group">
          <label>Tipo de Mascota</label>
          <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
            <option value="perro">Perro 🐕</option>
            <option value="gato">Gato 🐈</option>
            <option value="ave">Ave 🦜</option>
            <option value="otro">Otro</option>
          </select>
        </div>

        <div className="form-group">
          <label>Foto</label>
          <div className="file-upload">
            <span>📸 Subir Foto</span>
            <input type="file" accept="image/*" />
          </div>
        </div>

        <div className="form-group">
          <label>Ubicación Vista por Última Vez</label>
          <button type="button" className="btn-location" onClick={handleLocation}>
            📍 Usar mi ubicación actual
          </button>
        </div>

        <div className="form-group">
          <label>Breve Descripción</label>
          <textarea rows="4" placeholder="Detalles de collares, marcas, etc."
            value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
          ></textarea>
        </div>

        <button type="submit" className="btn-submit">Crear Reporte</button>
      </form>
    </div>
  );
}
