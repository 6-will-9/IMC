document.addEventListener('DOMContentLoaded', () => {
  const logoContainer = document.getElementById('contenedor-de-logo');

  // Función para crear un logo dinámico
  function crearLogo(clase, ruta, alt = '') {
    const img = document.createElement('img');
    img.className = clase;
    img.src = ruta;
    img.alt = alt;
    return img;
  }

  // Lista de logos (editable)
  const logos = [
    { clase: 'logo-3', ruta: 'imagen/logo-3.webp', alt: 'Logo principal' }
  ];

  // Insertar todos los logos en el contenedor
  logos.forEach(logo => logoContainer.appendChild(crearLogo(logo.clase, logo.ruta, logo.alt)));
});