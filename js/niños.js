// Espera a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    // =============================================
    // FUNCIONES AUXILIARES
    // =============================================
    // Función para capitalizar la primera letra de cada palabra
    function capitalizarTexto(texto) {
        if (!texto) return "";
        return texto.toLowerCase().split(' ').map(palabra =>
            palabra.charAt(0).toUpperCase() + palabra.slice(1)
        ).join(' ');
    }

    // =============================================
    // VALIDACIONES DE CAMPOS
    // =============================================
    // Capitalizar nombres y apellidos mientras se escribe
    ['nombres', 'apellido-paterno', 'apellido-materno'].forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', function() {
                this.value = capitalizarTexto(this.value.replace(/[^a-zA-ZáéíóúüñÁÉÍÓÚÜÑ\s]/g, ''));
            });
        }
    });

    // Validar inputs numéricos (solo números y decimales)
    ['edad', 'peso', 'talla', 'cintura'].forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', function() {
                if (id === 'peso' || id === 'cintura') {
                    this.value = this.value.replace(/[^0-9.]/g, '');
                    const parts = this.value.split('.');
                    if (parts.length > 2) this.value = parts[0] + '.' + parts.slice(1).join('');
                } else {
                    this.value = this.value.replace(/[^0-9]/g, '');
                }
            });
        }
    });

    // Validar valores máximos para talla y peso (niños 0-5 años)
    const tallaInput = document.getElementById('talla');
    if (tallaInput) {
        tallaInput.addEventListener('blur', function() {
            const talla = parseFloat(this.value);
            if (talla > 120) {
                alert('La talla no puede ser mayor a 120 cm para niños de 0-5 años.');
                this.value = '100';
            }
        });
    }

    const pesoInput = document.getElementById('peso');
    if (pesoInput) {
        pesoInput.addEventListener('blur', function() {
            const peso = parseFloat(this.value);
            if (peso > 30) {
                alert('El peso no puede ser mayor a 30 kg para niños de 0-5 años.');
                this.value = '15';
            }
        });
    }

    // Cambiar color del fondo según el sexo seleccionado
    const sexoInput = document.getElementById('sexo');
    if (sexoInput) {
        sexoInput.addEventListener('change', function() {
            const sexo = this.value;
            document.body.className = sexo;
            const modal = document.querySelector('.modal-color-sexo');
            if (modal) modal.className = 'modal-color-sexo ' + sexo;
        });
    }

    // =============================================
    // FUNCIONES PARA CINTURA ABDOMINAL (OPCIONAL)
    // =============================================
    // Evaluar riesgo cardiometabólico según cintura
    function evaluarRiesgoCintura(cintura, sexo, edad) {
        if (!cintura) return "No registrado";

        // Umbrales aproximados para niños según edad y sexo (en cm)
        const umbrales = {
            masculino: {
                0: 45, 1: 47, 2: 49, 3: 50, 4: 51, 5: 52
            },
            femenino: {
                0: 44, 1: 46, 2: 48, 3: 49, 4: 50, 5: 51
            }
        };

        // Obtener el umbral más cercano según la edad
        const edades = Object.keys(umbrales[sexo]).map(Number);
        const edadCercana = edades.reduce((prev, curr) =>
            Math.abs(curr - edad) < Math.abs(prev - edad) ? curr : prev
        );
        const umbral = umbrales[sexo][edadCercana];

        const valor = parseFloat(cintura);
        if (valor >= umbral) {
            return `<span style="color: #ff3300; font-weight: bold; font-size: 1.3rem;">Riesgo ELEVADO (umbral: ${umbral} cm)</span>`;
        } else {
            return `<span style="color: #4caf50; font-weight: bold; font-size: 1.3rem;">Riesgo normal (umbral: ${umbral} cm)</span>`;
        }
    }

    // =============================================
    // TABLAS DE PERCENTILES OMS (0-5 AÑOS)
    // =============================================
    // Percentiles para niños (masculino)
    const percentilesMasculino = {
        0: { p3: 12.1, p5: 12.7, p85: 17.8, p97: 19.2 },
        1: { p3: 13.2, p5: 13.7, p85: 18.5, p97: 20.1 },
        2: { p3: 13.8, p5: 14.2, p85: 18.0, p97: 19.8 },
        3: { p3: 14.0, p5: 14.5, p85: 17.9, p97: 19.6 },
        4: { p3: 14.1, p5: 14.8, p85: 17.6, p97: 19.3 },
        5: { p3: 14.2, p5: 15.0, p85: 17.5, p97: 19.2 }
    };

    // Percentiles para niñas (femenino)
    const percentilesFemenino = {
        0: { p3: 11.8, p5: 12.4, p85: 17.5, p97: 19.0 },
        1: { p3: 12.9, p5: 13.5, p85: 18.0, p97: 19.7 },
        2: { p3: 13.5, p5: 14.0, p85: 17.8, p97: 19.5 },
        3: { p3: 13.7, p5: 14.2, p85: 17.6, p97: 19.3 },
        4: { p3: 13.8, p5: 14.5, p85: 17.4, p97: 19.1 },
        5: { p3: 13.9, p5: 14.7, p85: 17.3, p97: 19.0 }
    };

    // =============================================
    // CÁLCULO DEL IMC Y PERCENTILES
    // =============================================
    // Calcular percentil y diagnóstico según IMC, edad y sexo
    function calcularPercentilIMC(imc, edad, sexo) {
        const percentiles = sexo === 'masculino' ? percentilesMasculino : percentilesFemenino;
        const edades = Object.keys(percentiles).map(Number).sort((a, b) => a - b);

        // Encontrar las edades más cercanas
        let edadInferior = edades[0];
        let edadSuperior = edades[edades.length - 1];

        for (let i = 0; i < edades.length; i++) {
            if (edades[i] <= edad) edadInferior = edades[i];
            if (edades[i] >= edad) {
                edadSuperior = edades[i];
                break;
            }
        }

        // Si la edad está en la tabla, usar esos valores directamente
        if (edadInferior === edadSuperior) {
            const percentilesEdad = percentiles[edadInferior];
            if (imc < percentilesEdad.p3) return { percentil: "<3", diagnostico: "bajo-peso" };
            else if (imc < percentilesEdad.p5) return { percentil: "3-5", diagnostico: "peso-bajo" };
            else if (imc < percentilesEdad.p85) return { percentil: "5-85", diagnostico: "peso-saludable" };
            else if (imc < percentilesEdad.p97) return { percentil: "85-97", diagnostico: "sobrepeso" };
            else return { percentil: "≥97", diagnostico: "obesidad" };
        }
        // Si la edad no está en la tabla, interpolar los valores
        else {
            const percentilesInferior = percentiles[edadInferior];
            const percentilesSuperior = percentiles[edadSuperior];
            const factor = (edad - edadInferior) / (edadSuperior - edadInferior);

            const p3 = percentilesInferior.p3 + (percentilesSuperior.p3 - percentilesInferior.p3) * factor;
            const p5 = percentilesInferior.p5 + (percentilesSuperior.p5 - percentilesInferior.p5) * factor;
            const p85 = percentilesInferior.p85 + (percentilesSuperior.p85 - percentilesInferior.p85) * factor;
            const p97 = percentilesInferior.p97 + (percentilesSuperior.p97 - percentilesInferior.p97) * factor;

            if (imc < p3) return { percentil: "<3", diagnostico: "bajo-peso" };
            else if (imc < p5) return { percentil: "3-5", diagnostico: "peso-bajo" };
            else if (imc < p85) return { percentil: "5-85", diagnostico: "peso-saludable" };
            else if (imc < p97) return { percentil: "85-97", diagnostico: "sobrepeso" };
            else return { percentil: "≥97", diagnostico: "obesidad" };
        }
    }

    // =============================================
    // MOSTRAR RESULTADOS Y RECOMENDACIONES
    // =============================================
    // Mostrar orientaciones según diagnóstico
    function mostrarOrientacion(diagnostico) {
        const orientaciones = {
            "bajo-peso": `
                <h3>Orientación para Bajo Peso</h3>
                <p><strong>Percentil:</strong> <3</p>
                <ul>
                    <li>Consulta a un pediatra o nutricionista para evaluar la ingesta calórica.</li>
                    <li>Monitorea el crecimiento con curvas de percentiles OMS.</li>
                </ul>
            `,
            "peso-bajo": `
                <h3>Orientación para Peso Bajo</h3>
                <p><strong>Percentil:</strong> 3-5</p>
                <ul>
                    <li>El niño tiene riesgo moderado de bajo peso. Revisa su alimentación.</li>
                    <li>Fomenta una dieta equilibrada con todos los grupos alimenticios.</li>
                </ul>
            `,
            "peso-saludable": `
                <h3>Orientación para Peso Saludable</h3>
                <p><strong>Percentil:</strong> 5-85</p>
                <ul>
                    <li>Mantén una dieta variada y actividad física regular.</li>
                    <li>Evita alimentos ultraprocesados y bebidas azucaradas.</li>
                </ul>
            `,
            "sobrepeso": `
                <h3>Orientación para Sobrepeso</h3>
                <p><strong>Percentil:</strong> 85-97</p>
                <ul>
                    <li>Reduce el consumo de azúcares añadidos y grasas saturadas.</li>
                    <li>Promueve al menos 60 minutos de actividad física diaria.</li>
                </ul>
            `,
            "obesidad": `
                <h3>Orientación para Obesidad</h3>
                <p><strong>Percentil:</strong> ≥97</p>
                <ul>
                    <li>Busca apoyo de un equipo multidisciplinario (nutricionista, pediatra, psicólogo).</li>
                    <li>Evita dietas restrictivas. Enfócate en hábitos sostenibles.</li>
                </ul>
            `
        };
        document.getElementById('orientacion-rangos').innerHTML = orientaciones[diagnostico] || '';
    }

    // Mostrar recomendaciones según diagnóstico
    function mostrarRecomendaciones(diagnostico) {
        const recomendaciones = {
            "bajo-peso": `
                <h3>Recomendaciones</h3>
                <ul>
                    <li>Prioriza alimentos densos en nutrientes: huevos, aguacate, frutos secos, lácteos enteros.</li>
                    <li>Ofrece comidas pequeñas y frecuentes (5-6 al día).</li>
                </ul>
            `,
            "peso-bajo": `
                <h3>Recomendaciones</h3>
                <ul>
                    <li>Incluye fuentes de grasas saludables: aceite de oliva, pescado azul, semillas.</li>
                    <li>Monitorea el crecimiento cada 3 meses con un pediatra.</li>
                </ul>
            `,
            "peso-saludable": `
                <h3>Recomendaciones</h3>
                <ul>
                    <li>Mantén horarios regulares de comidas y sueño.</li>
                    <li>Limita el tiempo de pantalla a <2 horas/día (OMS).</li>
                </ul>
            `,
            "sobrepeso": `
                <h3>Recomendaciones</h3>
                <ul>
                    <li>Elimina refrescos y jugos envasados. Ofrece agua como única bebida.</li>
                    <li>Involucra a la familia en actividades físicas (caminatas, baile).</li>
                </ul>
            `,
            "obesidad": `
                <h3>Recomendaciones</h3>
                <ul>
                    <li>Evita usar la comida como premio o castigo.</li>
                    <li>Consulta a un endocrinólogo pediátrico para descartar causas médicas.</li>
                </ul>
            `
        };
        document.getElementById('recomendaciones').innerHTML = recomendaciones[diagnostico] || '';
    }

    // Resaltar el rango activo en el gráfico
    function resaltarRangoActivo(diagnostico) {
        const rangos = document.querySelectorAll('#grafico-menor .rango');
        rangos.forEach(rango => {
            rango.classList.remove('activo');
            rango.style.opacity = '0.6';
            rango.style.transform = 'scale(1)';
        });
        const rangoActivo = document.querySelector(`.rango.${diagnostico}`);
        if (rangoActivo) {
            rangoActivo.classList.add('activo');
            rangoActivo.style.opacity = '1';
            rangoActivo.style.transform = 'scale(1.05)';
        }
    }

    // Mostrar resultados en el modal
    function mostrarResultado(nombres, apellidos, edad, peso, talla, imc, sexo, cintura, percentil, diagnostico) {
        const resultadoDiv = document.getElementById('resultado');
        const colorDiagnostico = diagnostico === 'peso-saludable' ? '#4caf50' :
                                 diagnostico === 'bajo-peso' || diagnostico === 'peso-bajo' ? '#4db8ff' : '#ff3300';

        resultadoDiv.innerHTML = `
            <strong>Paciente:</strong> ${nombres} ${apellidos}<br>
            <strong>Edad:</strong> ${edad} años<br>
            <strong>Sexo:</strong> ${sexo === 'masculino' ? 'Niño' : 'Niña'}<br>
            <strong>Peso:</strong> ${peso} kg<br>
            <strong>Talla:</strong> ${(talla * 100).toFixed(1)} cm<br>
            <strong>IMC:</strong> <span class="imc-${diagnostico}" style="color: ${colorDiagnostico}; font-weight: bold;">${imc.toFixed(2)}</span><br>
            <strong>Percentil:</strong> ${percentil}<br>
            <strong>Diagnóstico:</strong> <span style="color: ${colorDiagnostico}; font-weight: bold;">${diagnostico.replace('-', ' ')}</span><br>
            ${cintura ? `<strong>Circunferencia abdominal:</strong> ${cintura} cm — ${evaluarRiesgoCintura(cintura, sexo, edad)}<br>` : ''}
        `;
    }

    // =============================================
    // CÁLCULO FINAL DEL IMC
    // =============================================
    document.getElementById('btnCalcular').addEventListener('click', function() {
        // Obtener valores de los inputs
        const nombres = capitalizarTexto(document.getElementById('nombres').value.trim());
        const apellidoPaterno = capitalizarTexto(document.getElementById('apellido-paterno').value.trim());
        const apellidoMaterno = capitalizarTexto(document.getElementById('apellido-materno').value.trim());
        const edad = parseInt(document.getElementById('edad').value);
        const peso = parseFloat(document.getElementById('peso').value);
        const talla = parseFloat(document.getElementById('talla').value) / 100; // Convertir a metros
        const sexo = document.getElementById('sexo').value;
        const cintura = document.getElementById('cintura').value;

        // Validar campos obligatorios
        if (!nombres || !apellidoPaterno || !apellidoMaterno || isNaN(edad) || isNaN(peso) || isNaN(talla) || edad < 0 || edad > 5) {
            alert('Por favor, completa todos los campos con valores válidos (edad 0-5 años).');
            return;
        }

        // Calcular IMC
        const imc = peso / (talla * talla);
        const { percentil, diagnostico } = calcularPercentilIMC(imc, edad, sexo);

        // Mostrar resultados
        mostrarResultado(
            nombres,
            `${apellidoPaterno} ${apellidoMaterno}`,
            edad,
            peso,
            talla,
            imc,
            sexo,
            cintura,
            percentil,
            diagnostico
        );

        // Mostrar orientaciones y recomendaciones
        mostrarOrientacion(diagnostico);
        mostrarRecomendaciones(diagnostico);
        resaltarRangoActivo(diagnostico);


        // Guardar paciente en localStorage
    const paciente = {
        tipo: "niños",
        nombre: nombres,
        apellidoPaterno: apellidoPaterno,
        apellidoMaterno: apellidoMaterno,
        edad: edad,
        peso: peso,
        sexo: sexo,
        talla: (talla * 100).toFixed(1), // Convertir a centímetros
        imc: imc.toFixed(2),
        percentilIMC: percentil,
        clasificacion: diagnostico.replace('-', ' '),
        circunferenciaAbdominal: cintura || null,
        fecha: new Date().toLocaleString()
    };
    guardarPaciente(paciente);

        // Abrir modal
        document.getElementById('modal-toggle').checked = true;
    });

    // Cerrar modal al hacer clic en la "X"
    document.getElementById('cerrar-modal').addEventListener('click', function() {
        document.getElementById('modal-toggle').checked = false;
    });
});
