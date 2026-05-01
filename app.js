const app = {
  mapInitialized: false,
  mapInstance: null,
  currentUser: null,
  isRegistering: false,

  navigate: function(viewId, statusParam = null) {
    // SECURITY LOCK: Si no hay usuario y trata de ir a un lugar privado, se expulsa
    if(!this.currentUser && viewId !== 'login') {
        viewId = 'login';
    }

    document.querySelectorAll('.view').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));

    const view = document.getElementById('view-' + viewId);
    if(view) {
      view.style.display = 'block';
      setTimeout(() => view.classList.add('active'), 10);
    }

    const nav = document.getElementById('nav-' + viewId);
    if(nav) nav.classList.add('active');

    // Manejar visibilidad de barra inferior (Navbar) si estamos en el login
    const navBar = document.querySelector('.bottom-nav');
    if(navBar) {
        if(viewId === 'login') {
            navBar.style.display = 'none';
            document.querySelector('.content-area').style.paddingBottom = '0';
        } else {
            navBar.style.display = 'flex';
            document.querySelector('.content-area').style.paddingBottom = '70px';
        }
    }

    // Trigger map load if empty
    if(viewId === 'map') this.initMap();
    
    // Trigger dynamic load of alerts from Database
    if(viewId === 'alerts') this.renderAlerts();
    
    if(viewId === 'report' && statusParam) {
      const radio = document.querySelector(`input[name="status"][value="${statusParam}"]`);
      if(radio) { radio.checked = true; this.updateFormUI(); }
    }
  },

  updateFormUI: function() {
    const lblLost = document.getElementById('lbl-lost');
    const lblFound = document.getElementById('lbl-found');
    const checked = document.querySelector('input[name="status"]:checked').value;
    
    lblLost.className = 'radio-btn';
    lblFound.className = 'radio-btn';
    
    if(checked === 'perdido') lblLost.classList.add('active-lost');
    else if(checked === 'encontrado') lblFound.classList.add('active-found');
  },

  initMap: function() {
    if(this.mapInitialized) { this.mapInstance.invalidateSize(); return; }
    this.mapInitialized = true;
    
    // Initialize Leaflet - Vista general apuntando a toda Venezuela
    const map = L.map('map', {zoomControl: false}).setView([8.0000, -66.0000], 6);
    this.mapInstance = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OSM'
    }).addTo(map);

    // Quitamos los íconos de usuario estáticos locales (esto causaba confusión con Caracas)
    // Dejamos que "loadMapMarkers" posicione la cámara e inserte solo lo de la DB
    this.loadMapMarkers(map);
  },

  loadMapMarkers: function(map) {
    const dogIcon = L.icon({ iconUrl: 'https://cdn-icons-png.flaticon.com/512/616/616408.png', iconSize: [35,35], popupAnchor:[0,-15] });
    const catIcon = L.icon({ iconUrl: 'https://cdn-icons-png.flaticon.com/512/3303/3303983.png', iconSize: [35,35], popupAnchor:[0,-15] });
    const birdIcon = L.icon({ iconUrl: 'https://cdn-icons-png.flaticon.com/512/616/616440.png', iconSize: [35,35], popupAnchor:[0,-15] });
    const otherIcon = L.icon({ iconUrl: 'https://cdn-icons-png.flaticon.com/512/2873/2873307.png', iconSize: [30,30], popupAnchor:[0,-15] });

    fetch('backend/api/pets.php')
      .then(res => res.json())
      .then(res => {
         if(!res.success || !res.data) return;
         
         if(this.petMarkersLayer) {
            map.removeLayer(this.petMarkersLayer);
         }
         this.petMarkersLayer = L.layerGroup().addTo(map);
         const bounds = [];

         res.data.forEach(pet => {
             if(pet.lat && pet.lng && pet.status !== 'resuelto') {
                 let chosenIcon = otherIcon;
                 if(pet.type === 'perro') chosenIcon = dogIcon;
                 else if(pet.type === 'gato') chosenIcon = catIcon;
                 else if(pet.type === 'ave') chosenIcon = birdIcon;

                 const latVal = parseFloat(pet.lat);
                 const lngVal = parseFloat(pet.lng);
                 const marker = L.marker([latVal, lngVal], {icon: chosenIcon});
                 bounds.push([latVal, lngVal]);
                 
                 const finalImg = pet.image_url ? pet.image_url : 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=150&q=80';
                 const petStatus = pet.status ? pet.status.toUpperCase() : 'DESCONOCIDO';
                 
                 marker.bindPopup(`
                    <div style="text-align:center; min-width: 140px;">
                       <img src="${finalImg}" style="width:100%; border-radius:8px; height:100px; object-fit:cover; margin-bottom:5px;"/>
                       <h3 style="margin:0; font-size:14px; font-weight:800; color:#333;">${pet.name || 'Mascota perdida'}</h3>
                       <p style="margin:2px 0 0; font-size:11px; font-weight:bold; color:red;">${petStatus}</p>
                       <button onclick="app.showPet('${pet.id}')" style="margin-top:8px; padding:6px; background:#71b49b; color:white; border:none; border-radius:4px; font-size:12px; cursor:pointer; width:100%;">Ir al Reporte</button>
                    </div>
                 `);
                 marker.addTo(this.petMarkersLayer);
             }
         });
         
         // Alejar o acercar el mapa automáticamente para que todas las mascotas sean visibles a la vez
         if(bounds.length > 0) {
             map.fitBounds(bounds, {padding: [50, 50], maxZoom: 12});
         }
      });
  },

  renderAlerts: function() {
    const feed = document.getElementById('alerts-feed');
    if(!feed) return;
    feed.innerHTML = "<p style='text-align:center;'>Cargando reportes desde la base de datos...</p>";

    // FETCH AL ENDPOINT GET DE DATABASE
    fetch('backend/api/pets.php')
      .then(res => res.json())
      .then(res => {
          if(!res.success) {
             feed.innerHTML = `<p style="color:red;">Error obteniendo alertas: ${res.message}</p>`;
             return;
          }
          const records = res.data;
          if(!records || records.length === 0) {
              feed.innerHTML = "<p style='text-align:center; color:#777;'>No hay reportes de mascotas aún. Sé el primero.</p>";
              return;
          }
          feed.innerHTML = records.map(alert => {
             const finalImg = alert.image_url ? alert.image_url : 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80';
             const isResolved = alert.status === 'resuelto';
             const fechaArreglada = alert.created_at ? new Date(alert.created_at).toLocaleString() : 'Fecha desconocida';
             const petStatus = alert.status ? alert.status.toUpperCase() : 'DESCONOCIDO';
             
             // Revisar si la publicacion me pertenece para habilitar el boton de 'Cerrar caso', asumiendo permisos
             const isOwner = (this.currentUser && alert.user_id && alert.user_id == this.currentUser.id) || !alert.user_id;
             
             return `
               <div class="pet-card" id="card-${alert.id}" style="${isResolved ? 'opacity:0.6;' : ''}">
                 <img src="${finalImg}" alt="${alert.name}" class="pet-card-img" />
                 <div class="pet-card-content">
                   <div class="pet-card-header">
                     <span class="pet-card-title">${alert.name || 'Sin nombre'} <small>(${petStatus})</small></span>
                     <span class="pet-card-date">🗓️ ${fechaArreglada}</span>
                   </div>
                   <p class="pet-card-desc">${alert.description || ''}</p>
                   <div class="pet-card-loc">📍 Dir: ${alert.address || 'Ubicación no descrita'} <br/> 📞 Tel: ${alert.phone || 'N/A'}</div>
                   
                   ${!isResolved ? 
                     (isOwner ? `<button class="btn-resolve" onclick="app.markAsFound(${alert.id})">✅ Marcar como Recuperada</button>` : `<button class="btn-resolve" style="background:white; color:#999; border-color:#eee; cursor:default;">Mascota en búsqueda activa</button>`)
                     : `<button class="btn-resolve" disabled style="background:#eee;color:#777;border-color:#ddd">🎉 Caso Resuelto</button>`
                   }
                 </div>
               </div>
             `;
          }).join('');
      })
      .catch(err => {
          console.error(err);
          feed.innerHTML = "<p>Error de conexión al cargar la plataforma.</p>";
      });
  },

  markAsFound: function(id) {
    if(confirm("¿Estás seguro de que deseas cerrar este caso y marcar a la mascota con el estado RESUELTO?")) {
        fetch('backend/api/pets.php', {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({id: id, status: 'resuelto'})
        })
        .then(res => res.json())
        .then(data => {
            if(data.success) {
                // Refrescar lista!
                this.renderAlerts();
            } else {
                alert("Hubo un error: " + data.message);
            }
        });
    }
  },

  showPet: function(id) {
    // Cerramos cualquier popup abierto
    if(this.mapInstance) { this.mapInstance.closePopup(); }
    
    this.navigate('alerts');
    
    // Scrollear hacia la tarjeta despues de cargarla si existe
    setTimeout(() => {
        const target = document.getElementById('card-' + id);
        if(target) {
            target.scrollIntoView({behavior: 'smooth', block: 'center'});
            // Añadir un destello verde para highlightearla
            target.style.transition = "box-shadow 0.3s";
            target.style.boxShadow = "0 0 20px rgba(113, 180, 155, 0.8)";
            setTimeout(() => target.style.boxShadow = "0 4px 15px rgba(0,0,0,0.05)", 2000);
        } else {
            // Si la vista alertas aún está cargando la db, podemos volver a intentarlo en un segundo
            setTimeout(() => {
                const retry = document.getElementById('card-' + id);
                if(retry) {
                   retry.scrollIntoView({behavior: 'smooth', block: 'center'});
                   retry.style.boxShadow = "0 0 20px rgba(113, 180, 155, 0.8)";
                   setTimeout(() => retry.style.boxShadow = "0 4px 15px rgba(0,0,0,0.05)", 2000);
                }
            }, 1000);
        }
    }, 100);
  },

  submitReport: function(e) {
    e.preventDefault();
    const btnSubmit = document.querySelector('.btn-submit');
    btnSubmit.innerText = 'Subiendo...';
    btnSubmit.disabled = true;

    // AHORA USAMOS FORMDATA PARA PODER ENVIAR ARCHIVOS
    const formData = new FormData();
    formData.append('status', document.querySelector('input[name="status"]:checked').value);
    formData.append('name', document.getElementById('pet-name').value);
    formData.append('phone', document.getElementById('pet-phone').value);
    formData.append('address', document.getElementById('pet-address').value);
    const stateField = document.getElementById('pet-state').value;
    const address = stateField + ", " + document.getElementById('pet-address').value;
    
    formData.append('type', document.getElementById('pet-type').value);
    formData.append('description', document.getElementById('pet-desc').value);
    formData.append('address', address);
    
    // Coordenadas aproximadas de los estados de Venezuela para centrar el PIN base (con un leve random para no agruparlos exactos)
    const stateCoords = {
      "Amazonas": [3.3397, -65.6811], "Anzoátegui": [9.3667, -64.4333], "Apure": [7.2140, -68.9056],
      "Aragua": [10.2222, -67.4300], "Barinas": [8.1882, -69.8028], "Bolívar": [6.1437, -63.5186],
      "Carabobo": [10.1581, -67.9715], "Cojedes": [9.4523, -68.4900], "Delta Amacuro": [8.6508, -61.5976],
      "Distrito Capital": [10.4806, -66.9036], "Falcón": [11.2059, -69.6053], "Guárico": [8.7188, -66.8617],
      "Lara": [10.2078, -69.8392], "Mérida": [8.5983, -71.1449], "Miranda": [10.2520, -66.6026],
      "Monagas": [9.5960, -62.9818], "Nueva Esparta": [11.0028, -63.9575], "Portuguesa": [9.1764, -69.3082],
      "Sucre": [10.3703, -63.1970], "Táchira": [7.8596, -72.0401], "Trujillo": [9.4283, -70.4705],
      "La Guaira": [10.6012, -66.9366], "Yaracuy": [10.2917, -68.7420], "Zulia": [10.0270, -72.2343]
    };

    let baseLat = stateCoords[stateField][0];
    let baseLng = stateCoords[stateField][1];

    const randomLatOffset = (Math.random() * 0.1) - 0.05; 
    const randomLngOffset = (Math.random() * 0.1) - 0.05;
    
    formData.append('lat', (baseLat + randomLatOffset).toFixed(6));
    formData.append('lng', (baseLng + randomLngOffset).toFixed(6));
    
    // ANCLAR USUARIO AUTENTICADO AL REPORTE
    if(this.currentUser) {
        formData.append('user_id', this.currentUser.id);
    }

    // ADJUNTAR LA FOTO REAL
    const imageInput = document.getElementById('pet-image');
    if(imageInput.files.length > 0) {
        formData.append('image', imageInput.files[0]);
    }

    fetch('backend/api/pets.php', {
        method: 'POST',
        body: formData // Body form-data permite subida de archivos pesados de manera nativa sin json
    })
    .then(res => res.json())
    .then(data => {
        btnSubmit.innerText = 'Crear Reporte';
        btnSubmit.disabled = false;
        alert(data.message || 'Reporte enviado!');
        if(data.success) {
            document.querySelector('.report-form').reset();
            this.navigate('alerts'); // Ir directamente a las Fichas tras crear!
        }
    })
    .catch(err => {
        console.error(err);
        btnSubmit.innerText = 'Crear Reporte';
        btnSubmit.disabled = false;
        alert('Error conectando a PetFinder Database.');
    });
  },

  toggleAuthMode: function() {
      this.isRegistering = !this.isRegistering;
      const btn = document.getElementById('auth-btn');
      const text = document.querySelector('#auth-form p');
      
      if(this.isRegistering) {
         btn.innerText = "REGISTRARSE";
         text.innerHTML = "¿Ya tienes cuenta? <b>Inicia sesión</b>";
      } else {
         btn.innerText = "INICIAR SESION";
         text.innerHTML = "¿No tienes cuenta? <b>Regístrate aquí</b>";
      }
  },

  submitAuth: function(e) {
      e.preventDefault();
      const user = document.getElementById('auth-user').value;
      const pass = document.getElementById('auth-pass').value;
      const endpoint = this.isRegistering ? 'backend/api/auth.php?action=register' : 'backend/api/auth.php?action=login';

      fetch(endpoint, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({username: user, password: pass})
      })
      .then(res => res.json())
      .then(data => {
          if(data.success) {
              this.currentUser = data.user;
              // Actualiza perfiles visuales
              document.getElementById('menu-user-name').innerText = data.user.name;
              document.getElementById('menu-avatar-img').src = `https://ui-avatars.com/api/?name=${data.user.name}&background=71b49b&color=fff&size=128`;
              // Dar la bienvenida!
              this.navigate('situation');
          } else {
              alert(data.message || "Error al autenticar");
          }
      })
      .catch(err => {
          console.error(err);
          alert("Error de red conectando al sistema de validación.");
      });
  },

  logout: function() {
      // Limpia autenticacion y cierra vista (forzado por el viewid)
      this.currentUser = null;
      document.getElementById('auth-form').reset();
      this.navigate('login');
  }
};

window.onload = function() {
    const radio = document.querySelector('input[name="status"]:checked');
    if(radio) app.updateFormUI(); // Previene crasheos
    app.navigate('login'); // Arrancamos asegurados
}
