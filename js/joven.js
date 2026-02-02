// Espera a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    // Función para capitalizar la primera letra de cada palabra
    function capitalizarTexto(texto) {
        if (!texto) return "";
        return texto.toLowerCase().split(' ').map(palabra =>
            palabra.charAt(0).toUpperCase() + palabra.slice(1)
        ).join(' ');
    }

    // Capitalizar mientras el usuario escribe en los campos de texto
    const textInputs = ['nombres', 'apellido-paterno', 'apellido-materno'];
    textInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', function() {
                this.value = capitalizarTexto(this.value.replace(/[^a-zA-ZáéíóúüñÁÉÍÓÚÜÑ\s]/g, ''));
            });
        }
    });

    // Validar inputs numéricos
    const numericInputs = ['edad', 'peso', 'talla', 'cintura'];
    numericInputs.forEach(id => {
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

    // Validar valores máximos para talla y peso
    const tallaInput = document.getElementById('talla');
    if (tallaInput) {
        tallaInput.addEventListener('blur', function() {
            const talla = parseFloat(this.value);
            if (talla > 220) {
                alert('La talla no puede ser mayor a 220 cm.');
                this.value = '160';
            }
        });
    }

    const pesoInput = document.getElementById('peso');
    if (pesoInput) {
        pesoInput.addEventListener('blur', function() {
            const peso = parseFloat(this.value);
            if (peso > 150) {
                alert('El peso no puede ser mayor a 150 kg.');
                this.value = '50';
            }
        });
    }

    // Cambiar color según el sexo
    const sexoInput = document.getElementById('sexo');
    if (sexoInput) {
        sexoInput.addEventListener('change', function() {
            const sexo = this.value;
            document.body.className = sexo;
            const modalColorSexo = document.querySelector('.modal-color-sexo');
            if (modalColorSexo) {
                modalColorSexo.className = 'modal-color-sexo ' + sexo;
            }
        });
    }

    // Función para evaluar riesgo cardiometabólico
    function evaluarRiesgoCintura(cintura, sexo, edad) {
        if (!cintura) return "No registrado";

        // Umbrales aproximados para adolescentes según edad y sexo
        const umbrales = {
            masculino: {
                5: 65, 10: 75, 15: 85, 19: 90
            },
            femenino: {
                5: 60, 10: 70, 15: 80, 19: 85
            }
        };

        // Obtener el umbral más cercano según la edad
        const edades = Object.keys(umbrales[sexo]).map(Number);
        const edadCercana = edades.reduce((prev, curr) =>
            Math.abs(curr - edad) < Math.abs(prev - edad) ? curr : prev
        );
        const umbral = umbrales[sexo][edadCercana];

        const valorCintura = parseFloat(cintura);
        if (valorCintura >= umbral) {
            return `<span style="color: #ff3300; font-weight: bold; font-size: 1.3rem;">Riesgo cardiometabólico ELEVADO (umbral: ${umbral} cm)</span>`;
        } else {
            return `<span style="color: #4caf50; font-weight: bold; font-size: 1.3rem;">Riesgo cardiometabólico normal (umbral: ${umbral} cm)</span>`;
        }
    }

    // Función para mostrar recomendaciones de cintura
    function mostrarRecomendacionesCintura(cintura, sexo, edad) {
        const umbrales = {
            masculino: {
                5: 65, 10: 75, 15: 85, 19: 90
            },
            femenino: {
                5: 60, 10: 70, 15: 80, 19: 85
            }
        };

        const edades = Object.keys(umbrales[sexo]).map(Number);
        const edadCercana = edades.reduce((prev, curr) =>
            Math.abs(curr - edad) < Math.abs(prev - edad) ? curr : prev
        );
        const umbral = umbrales[sexo][edadCercana];

        if (parseFloat(cintura) >= umbral) {
            return `
                <h3 style="color: #ff3300;">Recomendaciones para reducir la circunferencia abdominal</h3>
                <ul>
                    <li><strong>Alimentación:</strong>
                        <ul>
                            <li>Reduce azúcares refinados y grasas trans.</li>
                            <li>Aumenta el consumo de fibra (verduras, avena).</li>
                        </ul>
                    </li>
                    <li><strong>Ejercicio:</strong>
                        <ul>
                            <li>Realiza 30-60 minutos de ejercicio cardiovascular al día.</li>
                        </ul>
                    </li>
                </ul>
            `;
        }
        return "";
    }

    // Tablas de percentiles de IMC para adolescentes (5-19 años) según OMS/CDC
    const percentilesMasculino = {
        5: { p5: 13.5, p85: 17.4, p95: 19.8 },
        6: { p5: 13.7, p85: 17.8, p95: 20.5 },
        7: { p5: 13.9, p85: 18.2, p95: 21.0 },
        8: { p5: 14.1, p85: 18.6, p95: 21.8 },
        9: { p5: 14.3, p85: 19.0, p95: 22.5 },
        10: { p5: 14.2, p85: 19.8, p95: 23.3 },
        11: { p5: 14.4, p85: 20.2, p95: 24.0 },
        12: { p5: 14.8, p85: 21.2, p95: 25.1 },
        13: { p5: 15.3, p85: 22.0, p95: 25.9 },
        14: { p5: 15.6, p85: 22.6, p95: 26.4 },
        15: { p5: 16.0, p85: 23.3, p95: 27.0 },
        16: { p5: 16.7, p85: 23.9, p95: 27.8 },
        17: { p5: 17.0, p85: 24.3, p95: 28.3 },
        18: { p5: 17.5, p85: 24.8, p95: 28.9 },
        19: { p5: 17.8, p85: 25.0, p95: 29.1 }
    };

    const percentilesFemenino = {
        5: { p5: 13.3, p85: 17.3, p95: 19.8 },
        6: { p5: 13.5, p85: 17.6, p95: 20.3 },
        7: { p5: 13.7, p85: 18.0, p95: 21.0 },
        8: { p5: 13.9, p85: 18.4, p95: 21.8 },
        9: { p5: 14.1, p85: 18.8, p95: 22.5 },
        10: { p5: 14.0, p85: 19.7, p95: 23.4 },
        11: { p5: 14.2, p85: 20.3, p95: 24.1 },
        12: { p5: 14.6, p85: 21.6, p95: 25.8 },
        13: { p5: 15.1, p85: 22.6, p95: 26.8 },
        14: { p5: 15.5, p85: 23.3, p95: 27.8 },
        15: { p5: 15.9, p85: 23.9, p95: 28.6 },
        16: { p5: 16.3, p85: 24.0, p95: 28.6 },
        17: { p5: 16.6, p85: 24.2, p95: 28.7 },
        18: { p5: 16.9, p85: 24.5, p95: 29.1 },
        19: { p5: 17.1, p85: 24.7, p95: 29.3 }
    };

    // Función para calcular el percentil de IMC según edad y sexo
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
            if (imc < percentilesEdad.p5) return { percentil: "<5", diagnostico: "bajo-peso" };
            else if (imc < percentilesEdad.p85) return { percentil: "5-85", diagnostico: "peso-saludable" };
            else if (imc < percentilesEdad.p95) return { percentil: "85-95", diagnostico: "sobrepeso" };
            else return { percentil: "≥95", diagnostico: "obesidad" };
        }
        // Si la edad no está en la tabla, interpolar los valores
        else {
            const percentilesInferior = percentiles[edadInferior];
            const percentilesSuperior = percentiles[edadSuperior];
            const factor = (edad - edadInferior) / (edadSuperior - edadInferior);

            const p5 = percentilesInferior.p5 + (percentilesSuperior.p5 - percentilesInferior.p5) * factor;
            const p85 = percentilesInferior.p85 + (percentilesSuperior.p85 - percentilesInferior.p85) * factor;
            const p95 = percentilesInferior.p95 + (percentilesSuperior.p95 - percentilesInferior.p95) * factor;

            if (imc < p5) return { percentil: "<5", diagnostico: "bajo-peso" };
            else if (imc < p85) return { percentil: "5-85", diagnostico: "peso-saludable" };
            else if (imc < p95) return { percentil: "85-95", diagnostico: "sobrepeso" };
            else return { percentil: "≥95", diagnostico: "obesidad" };
        }
    }

    // Función para mostrar orientaciones según el diagnóstico
    function mostrarOrientacionAdolescente(diagnostico) {
        const box = document.getElementById('orientacion-rangos');
        if (!box) return;
        const orientaciones = {
            "bajo-peso": `
                <h3>Orientación para Bajo Peso</h3>
                <p><strong>Percentil:</strong> Menor a 5</p>
                <ul>
                    <li>Consulta a un nutricionista para evaluar la ingesta calórica y nutricional.</li>
                    <li>Monitorea el crecimiento y desarrollo.</li>
                </ul>
            `,
            "peso-saludable": `
                <h3>Orientación para Peso Saludable</h3>
                <p><strong>Percentil:</strong> 5-85</p>
                <ul>
                    <li>Mantén una dieta equilibrada y actividad física regular.</li>
                    <li>Fomenta hábitos saludables.</li>
                </ul>
            `,
            "sobrepeso": `
                <h3>Orientación para Sobrepeso</h3>
                <p><strong>Percentil:</strong> 85-95</p>
                <ul>
                    <li>Reduce el consumo de azúcares y grasas saturadas.</li>
                    <li>Promueve la actividad física diaria.</li>
                </ul>
            `,
            "obesidad": `
                <h3>Orientación para Obesidad</h3>
                <p><strong>Percentil:</strong> ≥95</p>
                <ul>
                    <li>Consulta a un especialista para un plan de manejo integral.</li>
                    <li>Evita dietas restrictivas sin supervisión.</li>
                </ul>
            `
        };
        box.innerHTML = orientaciones[diagnostico] || '';
    }

    // Función para mostrar recomendaciones según el diagnóstico
    function mostrarRecomendacionesAdolescente(diagnostico) {
        const box = document.getElementById('recomendaciones');
        if (!box) return;
        const recomendaciones = {
            "bajo-peso": `
                <h3>Recomendaciones</h3>
                <ul>
                    <li>Incluye alimentos ricos en proteínas, carbohidratos complejos y grasas saludables.</li>
                    <li>Realiza seguimiento médico periódico.</li>
                </ul>
            `,
            "peso-saludable": `
                <h3>Recomendaciones</h3>
                <ul>
                    <li>Continúa con una dieta variada y ejercicio regular.</li>
                    <li>Evita el sedentarismo.</li>
                </ul>
            `,
            "sobrepeso": `
                <h3>Recomendaciones</h3>
                <ul>
                    <li>Elimina bebidas azucaradas (incluyendo jugos naturales diluidos).</li>
                    <li>Ofrece agua como única bebida después de los 6 meses.</li>
                </ul>
            `,
            "obesidad": `
                <h3>Recomendaciones</h3>
                <ul>
                    <li>Consulta con un endocrinólogo pediátrico para descartar causas médicas.</li>
                    <li>Enfócate en hábitos familiares saludables.</li>
                </ul>
            `
        };
        box.innerHTML = recomendaciones[diagnostico] || '';
    }

    // Función para resaltar el rango activo
    function resaltarRangoActivo(diagnostico) {
        const rangos = document.querySelectorAll('.rango');
        if (rangos) {
            rangos.forEach(rango => {
                rango.classList.remove('activo');
                rango.style.opacity = '0.5';
            });
            const rangoActivo = document.querySelector(`.rango.${diagnostico}`);
            if (rangoActivo) {
                rangoActivo.classList.add('activo');
                rangoActivo.style.opacity = '1';
            }
        }
    }

    // Función para mostrar resultados
    function mostrarResultado(nombres, apellidoPaterno, apellidoMaterno, edad, peso, talla, imc, sexo, cintura, percentil, diagnostico) {
        const resultadoDiv = document.getElementById('resultado');
        if (resultadoDiv) {
            const colorDiagnostico = diagnostico === 'peso-saludable' ? '#4caf50' :
                                     diagnostico === 'bajo-peso' ? '#4db8ff' : '#ff3300';

            resultadoDiv.innerHTML = `
                <strong>Paciente:</strong> ${nombres} ${apellidoPaterno} ${apellidoMaterno}<br>
                <strong>Edad:</strong> ${edad} años<br>
                <strong>Sexo:</strong> ${sexo === 'masculino' ? 'Masculino' : 'Femenino'}<br>
                <strong>Peso:</strong> ${peso} kg<br>
                <strong>Talla:</strong> ${(talla * 100).toFixed(1)} cm<br>
                <strong>IMC:</strong> <span class="imc-${diagnostico}" style="color: ${colorDiagnostico}; font-weight: bold;">${imc.toFixed(2)}</span><br>
                <strong>Percentil:</strong> ${percentil}<br>
                <strong>Diagnóstico:</strong> <span style="color: ${colorDiagnostico}; font-weight: bold;">${diagnostico.replace('-', ' ')}</span><br>
                ${cintura ? `<strong>Circunferencia Abdominal:</strong> ${cintura} cm — ${evaluarRiesgoCintura(cintura, sexo, edad)}<br>` : ''}
            `;
        }

        // Posicionar el marcador de percentil
        const marcador = document.getElementById('marcador-percentil');
        if (marcador) {
            let posicion = 0;
            if (percentil === "<5") posicion = 2.5;
            else if (percentil === "5-85") posicion = 45;
            else if (percentil === "85-95") posicion = 87.5;
            else posicion = 95;
            marcador.style.left = `calc(${posicion}%)`;
        }
    }

    // Función para calcular el IMC
    const btnCalcular = document.getElementById('btnCalcular');
    if (btnCalcular) {
        btnCalcular.addEventListener('click', function() {
            const nombres = capitalizarTexto(document.getElementById('nombres').value.trim());
            const apellidoPaterno = capitalizarTexto(document.getElementById('apellido-paterno').value.trim());
            const apellidoMaterno = capitalizarTexto(document.getElementById('apellido-materno').value.trim());
            const edad = parseInt(document.getElementById('edad').value);
            const peso = parseFloat(document.getElementById('peso').value);
            const talla = parseFloat(document.getElementById('talla').value) / 100;
            const sexo = document.getElementById('sexo').value;
            const cintura = document.getElementById('cintura').value;

            if (!nombres || !apellidoPaterno || !apellidoMaterno || !edad || isNaN(peso) || isNaN(talla) || peso <= 0 || talla <= 0) {
                alert('Por favor, completa todos los campos con valores válidos.');
                return;
            }

            if (edad < 5 || edad > 19) {
                alert('La edad debe estar entre 5 y 19 años para usar esta calculadora de IMC para niños y adolescentes.');
                return;
            }

            const imc = peso / (talla * talla);
            const { percentil, diagnostico } = calcularPercentilIMC(imc, edad, sexo);

            mostrarResultado(nombres, apellidoPaterno, apellidoMaterno, edad, peso, talla, imc, sexo, cintura, percentil, diagnostico);
            mostrarOrientacionAdolescente(diagnostico);
            mostrarRecomendacionesAdolescente(diagnostico);
            resaltarRangoActivo(diagnostico);

            const recomendacionesCintura = mostrarRecomendacionesCintura(cintura, sexo, edad);
            const recomendacionesDiv = document.getElementById('recomendaciones');
            if (recomendacionesDiv && recomendacionesCintura) {
                recomendacionesDiv.innerHTML += recomendacionesCintura;
            }


            // Guardar paciente en localStorage
const paciente = {
    tipo: "niños_adolescentes",
    nombre: nombres,
    apellidoPaterno: apellidoPaterno,
    apellidoMaterno: apellidoMaterno,
    sexo: sexo,
    edad: edad,
    peso: peso,
    talla: (talla * 100).toFixed(1),
    imc: imc.toFixed(2),
    percentilIMC: percentil,
    clasificacion: diagnostico.replace('-', ' '),
    circunferenciaAbdominal: cintura || null,
    fecha: new Date().toLocaleString()
};
    guardarPaciente(paciente);

            const modalToggle = document.getElementById('modal-toggle');
            if (modalToggle) modalToggle.checked = true;
        });
    }

    // Cerrar modal al hacer clic en la "X"
    const cerrarModal = document.getElementById('cerrar-modal');
    if (cerrarModal) {
        cerrarModal.addEventListener('click', function() {
            const modalToggle = document.getElementById('modal-toggle');
            if (modalToggle) {
                modalToggle.checked = false;
            }
        });
    }

    // Limpiar formulario
    const boton2 = document.querySelector('.boton2');
    if (boton2) {
        boton2.addEventListener('click', function() {
            const modalToggle = document.getElementById('modal-toggle');
            if (modalToggle) {
                modalToggle.checked = false;
            }
        });
    }
});
