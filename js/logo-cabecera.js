document.addEventListener('DOMContentLoaded', () => {
  const logosContainer = document.getElementById('logo-de-cabecera');

  // Lista de logos con sus clases y rutas
  const logos = [
    { class: 'logo-1', src: '../imagen/logo-IMC.webp' },
    { class: 'logo-2', src: '../imagen/logo-IMC.webp' }
  ];

  // Crear y agregar cada logo
  logos.forEach(logo => {
    const img = document.createElement('img');
    img.className = logo.class;
    img.src = logo.src;
    img.alt = logo.class; // accesibilidad
    logosContainer.appendChild(img);
  });
});