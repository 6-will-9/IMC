const palleteContainer = document.getElementById('palleteContainer');
const savedPalettesContainer = document.getElementById('savedPalettes');

// Generar color random HEX
const randomColor = () => {
  return "#" + Math.floor(Math.random()*16777215).toString(16).padStart(6,'0');
};

// Crear caja de color
const createColorBox = (color) => {
  const box = document.createElement('div');
  box.classList.add('colorBox');
  box.style.backgroundColor = color;
  box.innerHTML = `
    <span>${color}</span>
    <button class="copyBtn" onclick="copyColor('${color}')">Copiar</button>
  `;
  return box;
};

// Generar paleta random con armonía
function generateRandomPalette() {
  palleteContainer.innerHTML = '';
  const count = parseInt(document.getElementById('colorCount').value) || 5;
  for(let i=0; i<count; i++) {
    const color = randomColor();
    palleteContainer.appendChild(createColorBox(color));
  }
  suggestBackgrounds();
}

// Generar paleta desde input con armonía
function generateFromInput() {
  const inputColor = document.getElementById('colorInput').value;
  const count = parseInt(document.getElementById('colorCount').value) || 5;
  if(!inputColor) return;

  palleteContainer.innerHTML = '';
  const harmonies = [inputColor];
  for(let i=1; i<count; i++) {
    harmonies.push(randomColor());
  }

  harmonies.forEach(color => {
    palleteContainer.appendChild(createColorBox(color));
  });
  suggestBackgrounds(inputColor);
}

// Guardar paleta actual
function saveCurrentPalette() {
  const colors = [];
  for(let box of palleteContainer.children) {
    if(box.classList.contains('colorBox')) {
      colors.push(box.querySelector('span').textContent);
    }
  }

  const paletteDiv = document.createElement('div');
  paletteDiv.classList.add('savedPalette');

  colors.forEach(color => {
    paletteDiv.appendChild(createColorBox(color));
  });

  // Botón eliminar
  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = "Eliminar";
  deleteBtn.onclick = () => paletteDiv.remove();

  // Botón volver a trabajar
  const reloadBtn = document.createElement('button');
  reloadBtn.textContent = "Usar";
  reloadBtn.style.background = "#007c9d";
  reloadBtn.onclick = () => {
    palleteContainer.innerHTML = '';
    colors.forEach(color => {
      palleteContainer.appendChild(createColorBox(color));
    });
    suggestBackgrounds(colors[0]);
  };

  paletteDiv.appendChild(deleteBtn);
  paletteDiv.appendChild(reloadBtn);
  savedPalettesContainer.appendChild(paletteDiv);
}

// Copiar color
function copyColor(color) {
  navigator.clipboard.writeText(color);
  alert(`Color ${color} copiado`);
}

// Sugerir fondos
function suggestBackgrounds(baseColor = "#ffffff") {
  const suggestionsDiv = document.createElement('div');
  suggestionsDiv.classList.add('suggestions');

  const light = "#f5f5f5";
  const dark = "#333333";
  const complement = invertColor(baseColor);

  [light, dark, complement].forEach(color => {
    const box = document.createElement('div');
    box.classList.add('suggestionBox');
    box.style.backgroundColor = color;
    box.title = `Sugerencia: ${color}`;
    box.onclick = () => document.body.style.backgroundColor = color;
    suggestionsDiv.appendChild(box);
  });

  palleteContainer.appendChild(suggestionsDiv);
}

// Helper para invertir color (complementario simple)
function invertColor(hex) {
  let color = hex.replace('#','');
  if(color.length !== 6) return "#000000";
  let r = (255 - parseInt(color.substr(0,2),16)).toString(16).padStart(2,'0');
  let g = (255 - parseInt(color.substr(2,2),16)).toString(16).padStart(2,'0');
  let b = (255 - parseInt(color.substr(4,2),16)).toString(16).padStart(2,'0');
  return `#${r}${g}${b}`;
}a