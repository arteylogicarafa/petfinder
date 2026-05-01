import { useParams, useNavigate } from 'react-router-dom';
import './Details.css';

// Using the same mock data
const MOCK_PETS = [
  { id: 1, name: "Firulais", type: "perro", status: "perdido", lat: 40.4168, lng: -3.7038, img: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80", desc: "Perrito muy dócil, con collar rojo. Visto por última vez cerca del parque central.", user: "Juan Pérez", phone: "+34 600 000 000" },
  { id: 2, name: "Michi", type: "gato", status: "encontrado", lat: 40.4268, lng: -3.7138, img: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80", desc: "Gato blanco con manchas negras. Muy cariñoso, no tiene collar.", user: "Ana Gómez", phone: "+34 611 111 111" }
];

export default function Details() {
  const { id } = useParams();
  const navigate = useNavigate();
  const pet = MOCK_PETS.find(p => p.id === parseInt(id));

  if (!pet) {
    return <div className="details-container"><p>Mascota no encontrada.</p></div>;
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Se busca a ${pet.name}`,
        text: pet.desc,
        url: window.location.href,
      }).catch(console.error);
    } else {
      alert('Enlace copiado al portapapeles!');
    }
  };

  return (
    <div className="details-container">
      <button className="back-btn" onClick={() => navigate(-1)}>← Volver</button>
      
      <div className="pet-image">
        <img src={pet.img} alt={pet.name} />
        <span className={`status-badge ${pet.status}`}>{pet.status}</span>
      </div>

      <div className="pet-info">
        <div className="info-header">
          <h2>{pet.name}</h2>
          <button className="share-btn" onClick={handleShare}>🔗 Compartir</button>
        </div>
        
        <p className="pet-type">Tipo: {pet.type === 'perro' ? 'Perro 🐕' : 'Gato 🐈'}</p>
        
        <div className="description-card">
          <h3>Descripción</h3>
          <p>{pet.desc}</p>
        </div>

        <div className="contact-card">
          <h3>Reportado por: {pet.user}</h3>
          <p>Se ruega contactar si hay información util.</p>
          <div className="contact-buttons">
            <a href={`tel:${pet.phone}`} className="btn btn-call">📞 Llamar</a>
            <a href={`https://wa.me/${pet.phone.replace(/\s+/g, '')}`} target="_blank" rel="noreferrer" className="btn btn-whatsapp">💬 WhatsApp</a>
          </div>
        </div>
        
        <button className="btn-resolve">✅ Marcar como resuelto</button>
      </div>
    </div>
  );
}
