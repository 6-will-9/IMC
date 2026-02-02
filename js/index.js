async function cargarContenido(url, containerId) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Error al cargar ${url}. Estado: ${response.status}`);
        }
        const html = await response.text();
        document.getElementById(containerId).innerHTML = html;
    } catch (error) {
        console.error(`Error: ${error.message}`);
        document.getElementById(containerId).innerHTML =
            `<p style="color: red; text-align: center;">Error al cargar el contenido.</p>`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    cargarContenido('cabecera.html', 'cabecera-contenedor');
    cargarContenido('pie.html', 'pie-contenedor');
});
