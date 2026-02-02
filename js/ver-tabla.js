// Función para cargar pacientes
function cargarPacientes() {
    return JSON.parse(localStorage.getItem('pacientes') || '[]');
}

// Función para guardar un paciente
function guardarPaciente(paciente) {
    let pacientes = cargarPacientes();
    pacientes.push(paciente);
    localStorage.setItem('pacientes', JSON.stringify(pacientes));
    alert("Paciente guardado con éxito.");
    cargarTablaPacientes();
}

// Función para eliminar un paciente
function eliminarPaciente(index, tipo) {
    if (!confirm("¿Estás seguro de que deseas eliminar este paciente?")) {
        return;
    }
    const pacientes = cargarPacientes();
    const pacientesPorTipo = {
        Lactantes: [],
        Niños: [],
        "Adolescentes e Infantes": [],
        Adultos: []
    };
    pacientes.forEach(paciente => {
        let tipoCapitalizado;
        if (paciente.tipo === "lactantes") tipoCapitalizado = "Lactantes";
        else if (paciente.tipo === "niños") tipoCapitalizado = "Niños";
        else if (paciente.tipo === "niños_adolescentes") tipoCapitalizado = "Adolescentes e Infantes";
        else tipoCapitalizado = "Adultos";
        pacientesPorTipo[tipoCapitalizado].push(paciente);
    });
    if (pacientesPorTipo[tipo] && pacientesPorTipo[tipo][index]) {
        const pacienteAEliminar = pacientesPorTipo[tipo][index];
        const nuevoArrayPacientes = pacientes.filter(paciente => {
            return !(paciente.nombre === pacienteAEliminar.nombre &&
                    paciente.apellidoPaterno === pacienteAEliminar.apellidoPaterno &&
                    paciente.apellidoMaterno === pacienteAEliminar.apellidoMaterno &&
                    paciente.edad === pacienteAEliminar.edad &&
                    paciente.fecha === pacienteAEliminar.fecha);
        });
        localStorage.setItem('pacientes', JSON.stringify(nuevoArrayPacientes));
        cargarTablaPacientes();
        alert("Paciente eliminado con éxito.");
    } else {
        alert("No se encontró el paciente seleccionado.");
    }
}

// Función para formatear la edad de lactantes
function formatearEdadLactante(edad) {
    const años = Math.floor(edad / 12);
    const meses = edad % 12;
    if (años > 0 && meses > 0) {
        return `${años} año${años > 1 ? 's' : ''} y ${meses} mes${meses > 1 ? 'es' : ''}`;
    } else if (años > 0) {
        return `${años} año${años > 1 ? 's' : ''}`;
    } else {
        return `${meses} mes${meses > 1 ? 'es' : ''}`;
    }
}

// Función para formatear la circunferencia
function formatearCircunferencia(valor, tipo) {
    if (!valor) return '-';
    let rango = '';
    if (tipo === 'abdominal') {
        if (valor < 30) rango = ' (Bajo)';
        else if (valor >= 30 && valor <= 50) rango = ' (Normal)';
        else rango = ' (Alto)';
    } else if (tipo === 'cefalica') {
        if (valor < 30) rango = ' (Bajo)';
        else if (valor >= 30 && valor <= 50) rango = ' (Normal)';
        else rango = ' (Alto)';
    }
    return `${valor} cm${rango}`;
}

// Función para generar Excel
function generarExcel() {
    const pacientes = cargarPacientes();
    if (pacientes.length === 0) {
        alert("No hay pacientes registrados para exportar a Excel.");
        return;
    }
    const XLSX = window.XLSX;
    const pacientesPorTipo = {
        Lactantes: [],
        Niños: [],
        "Adolescentes e Infantes": [],
        Adultos: []
    };
    pacientes.forEach(paciente => {
        let tipoCapitalizado;
        if (paciente.tipo === "lactantes") tipoCapitalizado = "Lactantes";
        else if (paciente.tipo === "niños") tipoCapitalizado = "Niños";
        else if (paciente.tipo === "niños_adolescentes") tipoCapitalizado = "Adolescentes e Infantes";
        else tipoCapitalizado = "Adultos";
        pacientesPorTipo[tipoCapitalizado].push(paciente);
    });
    const wb = XLSX.utils.book_new();
    let hayDatos = false;
    for (const tipo in pacientesPorTipo) {
        if (pacientesPorTipo[tipo].length > 0) {
            hayDatos = true;
            const datos = pacientesPorTipo[tipo].map(paciente => {
                let edadFormateada = paciente.edad;
                if (tipo === "Lactantes") {
                    edadFormateada = formatearEdadLactante(paciente.edad);
                }
                let circunferenciaAbdominal = formatearCircunferencia(paciente.circunferenciaAbdominal, 'abdominal');
                let circunferenciaCefalica = formatearCircunferencia(paciente.circunferenciaCefalica, 'cefalica');
                return {
                    "Nombre Completo": `${paciente.nombre} ${paciente.apellidoPaterno} ${paciente.apellidoMaterno}`,
                    "Nombre Completo": `${paciente.apellidoPaterno} ${paciente.apellidoMaterno} ${paciente.nombre}`,
                  
                    "Sexo": paciente.sexo || '-',
                    "Edad": edadFormateada,
                    "Peso (kg)": paciente.peso || '-',
                    "Talla (cm)": paciente.talla || '-',
                    "IMC": paciente.imc || '-',
                    "Clasificación": paciente.clasificacion || '-',
                    "Circunferencia Abdominal (cm)": circunferenciaAbdominal,
                    "Circunferencia Cefálica (cm)": circunferenciaCefalica,
                    "Fecha": paciente.fecha || '-'
                };
            });
            const ws = XLSX.utils.json_to_sheet(datos);
            const range = XLSX.utils.decode_range(ws['!ref']);
            for (let C = range.s.c; C <= range.e.c; ++C) {
                const cellAddress = XLSX.utils.encode_cell({ r: 0, c: C });
                if (!ws[cellAddress]) continue;
                ws[cellAddress].s = {
                    font: { bold: true },
                    fill: { fgColor: { rgb: "01c7ff" } },
                    border: {
                        top: { style: "thin" },
                        bottom: { style: "thin" },
                        left: { style: "thin" },
                        right: { style: "thin" }
                    }
                };
            }
            for (let R = range.s.r; R <= range.e.r; ++R) {
                for (let C = range.s.c; C <= range.e.c; ++C) {
                    const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
                    if (!ws[cellAddress]) continue;
                    ws[cellAddress].s = {
                        ...ws[cellAddress].s,
                        border: {
                            top: { style: "thin" },
                            bottom: { style: "thin" },
                            left: { style: "thin" },
                            right: { style: "thin" }
                        }
                    };
                }
            }
            const wscols = [
                { wch: 30 }, // Nombre Completo
                { wch: 15 }, // Tipo
                { wch: 10 }, // Sexo
                { wch: 15 }, // Edad
                { wch: 10 }, // Peso (kg)
                { wch: 10 }, // Talla (cm)
                { wch: 10 }, // IMC
                { wch: 25 }, // Clasificación
                { wch: 25 }, // Circunferencia Abdominal (cm)
                { wch: 25 }, // Circunferencia Cefálica (cm)
                { wch: 20 }  // Fecha
            ];
            ws['!cols'] = wscols;
            XLSX.utils.book_append_sheet(wb, ws, tipo);
        }
    }
    if (hayDatos) {
        XLSX.writeFile(wb, "registro_pacientes_imc.xlsx");
    } else {
        alert("No hay datos para exportar a Excel.");
    }
}

// Función para limpiar todos los pacientes
function limpiarTodosLosPacientes() {
    const pacientes = cargarPacientes();
    if (pacientes.length === 0) {
        alert("La tabla ya está vacía. No hay pacientes registrados.");
        return;
    }
    if (confirm("¿Estás seguro de que deseas eliminar TODOS los pacientes? Esta acción no se puede deshacer.")) {
        localStorage.removeItem('pacientes');
        cargarTablaPacientes();
        alert("Todos los pacientes han sido eliminados.");
    }
}

// Función para cargar la tabla de pacientes
function cargarTablaPacientes() {
    const cuerpoTabla = document.getElementById('cuerpoTabla');
    if (!cuerpoTabla) {
        return;
    }
    cuerpoTabla.innerHTML = '';
    const pacientes = cargarPacientes();
    const pacientesPorTipo = {
        Lactantes: [],
        Niños: [],
        "Adolescentes e Infantes": [],
        Adultos: []
    };
    pacientes.forEach(paciente => {
        let tipoCapitalizado;
        if (paciente.tipo === "lactantes") tipoCapitalizado = "Lactantes";
        else if (paciente.tipo === "niños") tipoCapitalizado = "Niños";
        else if (paciente.tipo === "niños_adolescentes") tipoCapitalizado = "Adolescentes e Infantes";
        else tipoCapitalizado = "Adultos";
        pacientesPorTipo[tipoCapitalizado].push(paciente);
    });
    for (const tipo in pacientesPorTipo) {
        if (pacientesPorTipo[tipo].length > 0) {
            const filaEncabezado = document.createElement('tr');
            filaEncabezado.innerHTML = `
                <td colspan="12" style="background-color: #01c7ff; color: #021519; font-weight: bold; text-align: center;">
                    ${tipo}
                </td>
            `;
            cuerpoTabla.appendChild(filaEncabezado);
            pacientesPorTipo[tipo].forEach((paciente, index) => {
                const fila = document.createElement('tr');
                let edadFormateada = paciente.edad;
                if (tipo === "Lactantes") {
                    edadFormateada = formatearEdadLactante(paciente.edad);
                }
                let circunferenciaAbdominal = formatearCircunferencia(paciente.circunferenciaAbdominal, 'abdominal');
                let circunferenciaCefalica = formatearCircunferencia(paciente.circunferenciaCefalica, 'cefalica');
                fila.innerHTML = `
                    
                    <td style="text-align: left;">${paciente.apellidoPaterno || ''} ${paciente.apellidoMaterno || ''} ${paciente.nombre || ''}</td>
                    
                    <td style="text-align: center;">${paciente.sexo || ''}</td>
                    <td style="text-align: right;">${edadFormateada}</td>
                    <td style="text-align: right;">${paciente.peso || '-'}</td>
                    <td style="text-align: right;">${paciente.talla || '-'}</td>
                    <td style="text-align: center;">${paciente.imc || '-'}</td>
                    <td>${paciente.clasificacion || '-'}</td>
                    <td>${circunferenciaAbdominal}</td>
                    <td>${circunferenciaCefalica}</td>
                    <td style="text-align: right;">${paciente.fecha || ''}</td>
                    <td style="text-align: center;">
                        <button class="btn-eliminar" onclick="eliminarPaciente(${index}, '${tipo}')">Eliminar</button>
                    </td>
                `;
                cuerpoTabla.appendChild(fila);
            });
        }
    }
}

// Asignar funciones al ámbito global
window.guardarPaciente = guardarPaciente;
window.eliminarPaciente = eliminarPaciente;
window.generarExcel = generarExcel;
window.limpiarTodosLosPacientes = limpiarTodosLosPacientes;

// Esperar a que el elemento cuerpoTabla esté disponible
document.addEventListener('DOMContentLoaded', function() {
    const cuerpoTabla = document.getElementById('cuerpoTabla');
    if (cuerpoTabla) {
        cargarTablaPacientes();
    } else {
        const observer = new MutationObserver(function(mutations, observer) {
            const cuerpoTabla = document.getElementById('cuerpoTabla');
            if (cuerpoTabla) {
                observer.disconnect();
                cargarTablaPacientes();
            }
        });
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
});
