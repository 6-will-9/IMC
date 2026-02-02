// Espera a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
   
    // Verificar que todos los elementos necesarios existan
    const elementosNecesarios = [
        'nombres', 'apellido-paterno', 'apellido-materno',
        'edad', 'meses', 'peso', 'talla', 'sexo',
        'btnCalcular', 'modal-toggle', 'cerrar-modal',
        'cabeza', 'cintura', 'resultado'
    ];

    elementosNecesarios.forEach(id => {
        if (!document.getElementById(id)) {
            console.error(`Elemento con ID ${id} no encontrado`);
        }
    });

    // Función para capitalizar texto
    function capitalizarTexto(texto) {
        if (!texto) return "";
        return texto.toLowerCase().split(' ').map(palabra =>
            palabra.charAt(0).toUpperCase() + palabra.slice(1)
        ).join(' ');
    }

    // Validar inputs de texto (solo letras)
    ['nombres', 'apellido-paterno', 'apellido-materno'].forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', function() {
                this.value = capitalizarTexto(this.value.replace(/[^a-zA-ZáéíóúüñÁÉÍÓÚÜÑ\s]/g, ''));
            });
        }
    });

    // Validar inputs numéricos
    ['peso', 'talla', 'cintura', 'cabeza'].forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', function() {
                this.value = this.value.replace(/[^0-9.]/g, '');
            });
        }
    });

    // Validar input de años (0-1)
    const edadInput = document.getElementById('edad');
    if (edadInput) {
        edadInput.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9]/g, '');
            const edad = parseInt(this.value);
            if (edad > 1) {
                alert('La edad en años no puede ser mayor a 1.');
                this.value = '1';
            }
        });
    }

    // Validar input de meses (0-11)
    const mesesInput = document.getElementById('meses');
    if (mesesInput) {
        mesesInput.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9]/g, '');
            const meses = parseInt(this.value);
            if (meses > 11) {
                alert('Los meses no pueden ser mayores a 11.');
                this.value = '11';
            }
        });
    }

    // Validar valores máximos para talla, peso, circunferencia abdominal y cefálica
    function validarRango(inputId, maxValue, defaultValue, message) {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('blur', function() {
                const value = parseFloat(this.value);
                if (isNaN(value) || value > maxValue) {
                    alert(message);
                    this.value = defaultValue;
                }
            });
        }
    }

    validarRango('talla', 110, 80, 'La talla no puede ser mayor a 110 cm para este rango de edad.');
    validarRango('peso', 25, 12, 'El peso no puede ser mayor a 25 kg para este rango de edad.');
    validarRango('cintura', 80, 50, 'La circunferencia abdominal no puede ser mayor a 80 cm para este rango de edad.');
    validarRango('cabeza', 60, 45, 'La circunferencia cefálica no puede ser mayor a 60 cm para este rango de edad.');

    // Cambiar color según sexo
    const sexoInput = document.getElementById('sexo');
    if (sexoInput) {
        sexoInput.addEventListener('change', function() {
            const sexo = this.value;
            document.body.className = sexo;
            const modal = document.querySelector('.modal-color-sexo');
            if (modal) modal.className = 'modal-color-sexo ' + sexo;
        });
    }

    // --- Tablas de percentiles ---
    // IMC (OMS)
    const percentilesIMC = {
        masculino: {
            0: { p3: 11.0, p15: 13.0, p85: 17.5, p97: 19.0 },
            12: { p3: 11.8, p15: 13.8, p85: 18.0, p97: 19.5 },
            24: { p3: 12.5, p15: 14.5, p85: 18.2, p97: 20.0 },
            36: { p3: 13.0, p15: 15.0, p85: 18.3, p97: 20.2 },
            48: { p3: 13.3, p15: 15.2, p85: 18.5, p97: 20.5 },
            60: { p3: 13.5, p15: 15.5, p85: 18.8, p97: 21.0 }
        },
        femenino: {
            0: { p3: 10.8, p15: 12.8, p85: 17.3, p97: 18.8 },
            12: { p3: 11.5, p15: 13.5, p85: 17.8, p97: 19.3 },
            24: { p3: 12.0, p15: 14.0, p85: 18.0, p97: 19.5 },
            36: { p3: 12.4, p15: 14.3, p85: 18.2, p97: 19.8 },
            48: { p3: 12.7, p15: 14.5, p85: 18.5, p97: 20.0 },
            60: { p3: 13.0, p15: 14.8, p85: 18.8, p97: 20.5 }
        }
    };

    // Circunferencia cefálica (OMS)
    const percentilesCefalicos = {
        masculino: {
            0: { p3: 31.5, p15: 33.0, p85: 36.0, p97: 37.5 },
            12: { p3: 42.0, p15: 43.5, p85: 46.0, p97: 47.5 },
            24: { p3: 45.5, p15: 47.0, p85: 49.0, p97: 50.5 },
            36: { p3: 47.0, p15: 48.5, p85: 50.5, p97: 52.0 },
            48: { p3: 48.0, p15: 49.5, p85: 51.5, p97: 53.0 },
            60: { p3: 48.5, p15: 50.0, p85: 52.0, p97: 53.5 }
        },
        femenino: {
            0: { p3: 30.5, p15: 32.0, p85: 35.0, p97: 36.5 },
            12: { p3: 41.0, p15: 42.5, p85: 45.0, p97: 46.5 },
            24: { p3: 44.5, p15: 46.0, p85: 48.0, p97: 49.5 },
            36: { p3: 46.0, p15: 47.5, p85: 49.5, p97: 51.0 },
            48: { p3: 47.0, p15: 48.5, p85: 50.5, p97: 52.0 },
            60: { p3: 47.5, p15: 49.0, p85: 51.0, p97: 52.5 }
        }
    };

    // Circunferencia abdominal (referencia aproximada)
    const percentilesAbdominales = {
        masculino: {
            0: { p90: 40.0 },
            12: { p90: 45.0 },
            24: { p90: 50.0 },
            36: { p90: 53.0 },
            48: { p90: 56.0 },
            60: { p90: 59.0 }
        },
        femenino: {
            0: { p90: 39.0 },
            12: { p90: 44.0 },
            24: { p90: 49.0 },
            36: { p90: 52.0 },
            48: { p90: 55.0 },
            60: { p90: 58.0 }
        }
    };

    // --- Funciones para calcular percentiles ---
    function obtenerPercentilPorEdad(percentiles, edadMeses) {
        const edades = Object.keys(percentiles).map(Number);
        let edadCercana = edades[0];
        let diferenciaMinima = Math.abs(edades[0] - edadMeses);

        edades.forEach(edad => {
            const diferencia = Math.abs(edad - edadMeses);
            if (diferencia < diferenciaMinima) {
                diferenciaMinima = diferencia;
                edadCercana = edad;
            }
        });

        return percentiles[edadCercana];
    }

    function calcularPercentilIMC(imc, edadMeses, sexo) {
        const percentiles = percentilesIMC[sexo];
        const percentilesEdad = obtenerPercentilPorEdad(percentiles, edadMeses);

        if (imc < percentilesEdad.p3) return { percentil: "<3", diagnostico: "bajo-peso" };
        else if (imc < percentilesEdad.p15) return { percentil: "3-15", diagnostico: "peso-adecuado" };
        else if (imc < percentilesEdad.p85) return { percentil: "15-85", diagnostico: "peso-adecuado" };
        else if (imc < percentilesEdad.p97) return { percentil: "85-97", diagnostico: "sobrepeso" };
        else return { percentil: "≥97", diagnostico: "obesidad" };
    }

    function calcularPercentilCefalico(cabeza, edadMeses, sexo) {
        const percentiles = percentilesCefalicos[sexo];
        const percentilesEdad = obtenerPercentilPorEdad(percentiles, edadMeses);

        if (cabeza < percentilesEdad.p3) return { percentil: "<3", diagnostico: "microcefalia", color: "#ff3300" };
        else if (cabeza < percentilesEdad.p15) return { percentil: "3-15", diagnostico: "normal", color: "#4caf50" };
        else if (cabeza < percentilesEdad.p85) return { percentil: "15-85", diagnostico: "normal", color: "#4caf50" };
        else if (cabeza < percentilesEdad.p97) return { percentil: "85-97", diagnostico: "macrocefalia-leve", color: "#ff9800" };
        else return { percentil: "≥97", diagnostico: "macrocefalia", color: "#ff3300" };
    }

    function calcularPercentilAbdominal(cintura, edadMeses, sexo) {
        const percentiles = percentilesAbdominales[sexo];
        const percentilesEdad = obtenerPercentilPorEdad(percentiles, edadMeses);

        if (cintura > percentilesEdad.p90) return { percentil: ">90", diagnostico: "riesgo-elevado", color: "#ff3300" };
        else return { percentil: "≤90", diagnostico: "normal", color: "#4caf50" };
    }

    // --- Funciones para mostrar resultados ---
    function mostrarOrientacionIMC(diagnostico) {
        const orientaciones = {
            "bajo-peso": `
                <h3>Orientación para Bajo Peso</h3>
                <p><strong>Percentil IMC:</strong> <3</p>
                <ul>
                    <li>Consulta con un <strong>pediatra o nutricionista</strong> para evaluar causas.</li>
                    <li>Verifica la <strong>curva de crecimiento</strong> en el carnet de salud.</li>
                    <li>Evalúa la <strong>técnica de alimentación</strong> y densidad nutricional de los alimentos.</li>
                </ul>
            `,
            "peso-adecuado": `
                <h3>Orientación para Peso Adecuado</h3>
                <p><strong>Percentil IMC:</strong> 3-85</p>
                <ul>
                    <li>Mantén una <strong>alimentación equilibrada</strong> según la edad.</li>
                    <li>Fomenta <strong>hábitos saludables</strong> en familia.</li>
                    <li>Realiza <strong>controles periódicos</strong> con el pediatra.</li>
                </ul>
            `,
            "sobrepeso": `
                <h3>Orientación para Sobrepeso</h3>
                <p><strong>Percentil IMC:</strong> 85-97</p>
                <ul>
                    <li>Reduce el consumo de <strong>azúcares añadidos</strong> y grasas saturadas.</li>
                    <li>Promueve <strong>actividad física diaria</strong> (juegos activos).</li>
                    <li>Evita usar alimentos como <strong>premio o castigo</strong>.</li>
                </ul>
            `,
            "obesidad": `
                <h3>Orientación para Obesidad</h3>
                <p><strong>Percentil IMC:</strong> ≥97</p>
                <ul>
                    <li>Consulta con un <strong>endocrinólogo pediátrico</strong> para descartar causas médicas.</li>
                    <li>Evita <strong>restricciones alimentarias estrictas</strong> (pueden afectar el crecimiento).</li>
                    <li>Enfócate en <strong>hábitos familiares saludables</strong>:
                        <ul>
                            <li>Comidas en familia sin distracciones.</li>
                            <li>Horarios regulares para comidas y sueño.</li>
                        </ul>
                    </li>
                </ul>
            `
        };

        const orientacionRangos = document.getElementById('orientacion-rangos');
        if (orientacionRangos) {
            orientacionRangos.innerHTML = orientaciones[diagnostico] || '';
        }
    }

    function mostrarOrientacionCefalica(diagnostico, color) {
        const orientaciones = {
            "microcefalia": `
                <h3 style="color: ${color}">Orientación para Microcefalia</h3>
                <p><strong>Percentil:</strong> <3</p>
                <ul>
                    <li>Requiere <strong>evaluación inmediata por neurología pediátrica</strong>.</li>
                    <li>Realizar <strong>ecografía transfontanelar o RMN cerebral</strong> para descartar malformaciones.</li>
                    <li>Evaluar <strong>desarrollo psicomotor</strong> y posibles causas genéticas/infecciosas.</li>
                </ul>
            `,
            "normal": `
                <h3 style="color: ${color}">Orientación para Circunferencia Cefálica Normal</h3>
                <p><strong>Percentil:</strong> 3-97</p>
                <ul>
                    <li>Continuar con <strong>controles periódicos</strong> según calendario de salud.</li>
                    <li>Monitorear <strong>curva de crecimiento cefálico</strong> en cada consulta.</li>
                </ul>
            `,
            "macrocefalia-leve": `
                <h3 style="color: ${color}">Orientación para Macrocefalia Leve</h3>
                <p><strong>Percentil:</strong> 85-97</p>
                <ul>
                    <li>Evaluar <strong>antecedentes familiares</strong> de macrocefalia.</li>
                    <li>Realizar <strong>ecografía transfontanelar</strong> para descartar hidrocefalia.</li>
                    <li>Monitorear <strong>desarrollo psicomotor</strong> y crecimiento cefálico.</li>
                </ul>
            `,
            "macrocefalia": `
                <h3 style="color: ${color}">Orientación para Macrocefalia</h3>
                <p><strong>Percentil:</strong> ≥97</p>
                <ul>
                    <li>Derivar a <strong>neurocirugía o neurología pediátrica</strong> para evaluación.</li>
                    <li>Realizar <strong>TAC/RMN cerebral</strong> para descartar hidrocefalia o tumores.</li>
                    <li>Evaluar <strong>signos de hipertensión intracraneal</strong> (fontanela tensa, vómitos).</li>
                </ul>
            `
        };

        let orientacionCefalica = document.getElementById('orientacion-cefalica');
        if (!orientacionCefalica) {
            console.warn('Elemento orientacion-cefalica no encontrado, creando dinámicamente...');
            orientacionCefalica = document.createElement('div');
            orientacionCefalica.id = 'orientacion-cefalica';
            document.body.appendChild(orientacionCefalica);
        }
        orientacionCefalica.innerHTML = orientaciones[diagnostico] || '';
    }

    function mostrarOrientacionAbdominal(diagnostico, color) {
        const orientaciones = {
            "normal": `
                <h3 style="color: ${color}">Orientación para Circunferencia Abdominal Normal</h3>
                <p><strong>Percentil:</strong> ≤90</p>
                <ul>
                    <li>Mantener <strong>hábitos alimenticios saludables</strong>.</li>
                    <li>Fomentar <strong>actividad física diaria</strong>.</li>
                </ul>
            `,
            "riesgo-elevado": `
                <h3 style="color: ${color}">Orientación para Circunferencia Abdominal Elevada</h3>
                <p><strong>Percentil:</strong> >90</p>
                <ul>
                    <li>Evaluar <strong>riesgo metabólico</strong> (glucosa, lípidos).</li>
                    <li>Promover <strong>dieta baja en azúcares y grasas saturadas</strong>.</li>
                    <li>Consultar con <strong>nutricionista</strong> para plan personalizado.</li>
                </ul>
            `
        };

        let orientacionAbdominal = document.getElementById('orientacion-abdominal');
        if (!orientacionAbdominal) {
            console.warn('Elemento orientacion-abdominal no encontrado, creando dinámicamente...');
            orientacionAbdominal = document.createElement('div');
            orientacionAbdominal.id = 'orientacion-abdominal';
            document.body.appendChild(orientacionAbdominal);
        }
        orientacionAbdominal.innerHTML = orientaciones[diagnostico] || '';
    }

    function mostrarRecomendacionesIMC(diagnostico, edad) {
        const recomendaciones = {
            "bajo-peso": `
                <h3>Recomendaciones Nutricionales</h3>
                <ul>
                    <li>Ofrece alimentos <strong>densos en nutrientes</strong>:
                        <ul>
                            <li>Aguacate, aceite de oliva, frutos secos molidos.</li>
                            <li>Yogur natural entero, queso fresco.</li>
                        </ul>
                    </li>
                    <li>Aumenta la <strong>frecuencia de comidas</strong> (5-6 veces al día).</li>
                    <li>Suplementa con <strong>vitamina D</strong> si es necesario (consultar con pediatra).</li>
                </ul>
            `,
            "peso-adecuado": `
                <h3>Recomendaciones para Mantener Peso Saludable</h3>
                <ul>
                    <li>Mantén una dieta <strong>variada y equilibrada</strong>:
                        <ul>
                            <li>Incluye todos los grupos alimenticios.</li>
                            <li>Prioriza alimentos frescos y minimiza procesados.</li>
                        </ul>
                    </li>
                    <li>Fomenta <strong>horarios regulares</strong> para comidas y sueño.</li>
                    <li>Limita el tiempo de pantalla a <strong>menos de 1 hora/día</strong> (OMS).</li>
                </ul>
            `,
            "sobrepeso": `
                <h3>Recomendaciones para Manejo de Sobrepeso</h3>
                <ul>
                    <li>Elimina <strong>bebidas azucaradas</strong> (incluyendo jugos naturales diluidos).</li>
                    <li>Ofrece <strong>agua</strong> como única bebida después de los 6 meses.</li>
                    <li>Promueve <strong>juego activo</strong>:
                        <ul>
                            <li>Gateo en espacios seguros.</li>
                            <li>Caminatas con apoyo (según edad).</li>
                        </ul>
                    </li>
                </ul>
            `,
            "obesidad": `
                <h3>Recomendaciones para Manejo de Obesidad</h3>
                <ul>
                    <li>Consulta con un <strong>endocrinólogo pediátrico</strong> para descartar causas médicas.</li>
                    <li>Evita <strong>restricciones alimentarias estrictas</strong> (pueden afectar el crecimiento).</li>
                    <li>Enfócate en <strong>hábitos familiares saludables</strong>:
                        <ul>
                            <li>Comidas en familia sin distracciones.</li>
                            <li>Horarios regulares para comidas y sueño.</li>
                        </ul>
                    </li>
                </ul>
            `
        };

        const recomendacionesDiv = document.getElementById('recomendaciones');
        if (recomendacionesDiv) {
            recomendacionesDiv.innerHTML = recomendaciones[diagnostico] || '';
        }
    }

    function resaltarRangoActivo(diagnostico) {
        const rangos = document.querySelectorAll('#grafico-menor .rango');
        if (rangos) {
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
                rangoActivo.style.boxShadow = '0 0 10px rgba(255, 255, 255, 0.8)';
            }
        }
    }

    function mostrarResultado(
        nombres, apellidos, edad, peso, talla, imc, sexo,
        cinturaAbdominal, cabezacabeza,
        percentilIMC, diagnosticoIMC,
        percentilCefalico, diagnosticoCefalico, colorCefalico,
        percentilAbdominal, diagnosticoAbdominal, colorAbdominal
    ) {
        const resultadoDiv = document.getElementById('resultado');
        if (resultadoDiv) {
            const edadAños = Math.floor(edad / 12);
            const edadMeses = edad % 12;

            resultadoDiv.innerHTML = `
                <strong>Paciente:</strong> ${nombres} ${apellidos}<br>
                <strong>Edad:</strong> ${edadAños} años y ${edadMeses} meses<br>
                <strong>Sexo:</strong> ${sexo === 'masculino' ? 'Niño' : 'Niña'}<br>
                <strong>Peso:</strong> ${peso} kg<br>
                <strong>Talla:</strong> ${talla} cm<br>
                <strong>IMC:</strong> <span class="imc-${diagnosticoIMC}" style="color: ${diagnosticoIMC === 'peso-adecuado' ? '#4caf50' : '#ff3300'}">${imc.toFixed(2)}</span><br>
                <strong>Percentil IMC:</strong> <span style="color: ${diagnosticoIMC === 'peso-adecuado' ? '#4caf50' : '#ff3300'}">${percentilIMC}</span><br>
                <strong>Diagnóstico IMC:</strong> <span style="color: ${diagnosticoIMC === 'peso-adecuado' ? '#4caf50' : '#ff3300'}">${diagnosticoIMC.replace('-', ' ')}</span><br>
                ${cinturaAbdominal ? `<strong>Circunferencia Abdominal:</strong> <span style="color: ${colorAbdominal}; font-size: 1.3rem;">${cinturaAbdominal} cm (Percentil: ${percentilAbdominal}, ${diagnosticoAbdominal.replace('-', ' ')})</span><br>` : ''}
                ${cabezacabeza ? `<strong>Circunferencia Cefálica:</strong> <span style="color: ${colorCefalico}; font-size: 1.3rem;">${cabezacabeza} cm (Percentil: ${percentilCefalico}, ${diagnosticoCefalico.replace('-', ' ')})</span><br>` : ''}
            `;
        }
    }

    // --- Lógica principal ---
    const btnCalcular = document.getElementById('btnCalcular');
    if (btnCalcular) {
        btnCalcular.addEventListener('click', function() {
            console.log("Botón calcular presionado");

            // Obtener valores de los inputs
            const nombres = capitalizarTexto(document.getElementById('nombres').value.trim());
            const apellidoPaterno = capitalizarTexto(document.getElementById('apellido-paterno').value.trim());
            const apellidoMaterno = capitalizarTexto(document.getElementById('apellido-materno').value.trim());
            const edadAños = parseInt(document.getElementById('edad').value) || 0;
            const edadMeses = parseInt(document.getElementById('meses').value) || 0;
            const edadTotalMeses = (edadAños * 12) + edadMeses;
            const peso = parseFloat(document.getElementById('peso').value);
            const talla = parseFloat(document.getElementById('talla').value);
            const sexo = document.getElementById('sexo').value;
            const cinturaAbdominal = parseFloat(document.getElementById('cintura').value);
            const cabezacabeza = parseFloat(document.getElementById('cabeza').value);

            // Validar campos obligatorios
            if (!nombres || !apellidoPaterno || !apellidoMaterno || isNaN(edadTotalMeses) || isNaN(peso) || isNaN(talla) ||
                edadTotalMeses < 0 || edadTotalMeses > 60 || peso <= 0 || talla <= 0) {
                alert('Por favor, completa todos los campos con valores válidos (edad máxima: 1 años).');
                return;
            }

            // Cálculos
            const tallaMetros = talla / 100;
            const imc = peso / (tallaMetros * tallaMetros);
            const { percentil: percentilIMC, diagnostico: diagnosticoIMC } = calcularPercentilIMC(imc, edadTotalMeses, sexo);
            const { percentil: percentilCefalico, diagnostico: diagnosticoCefalico, color: colorCefalico } = calcularPercentilCefalico(cabezacabeza, edadTotalMeses, sexo);
            const { percentil: percentilAbdominal, diagnostico: diagnosticoAbdominal, color: colorAbdominal } = calcularPercentilAbdominal(cinturaAbdominal, edadTotalMeses, sexo);

            // Mostrar resultados
            mostrarResultado(
                nombres, `${apellidoPaterno} ${apellidoMaterno}`, edadTotalMeses,
                peso, talla, imc, sexo, cinturaAbdominal, cabezacabeza,
                percentilIMC, diagnosticoIMC,
                percentilCefalico, diagnosticoCefalico, colorCefalico,
                percentilAbdominal, diagnosticoAbdominal, colorAbdominal
            );

            // Mostrar orientaciones
            mostrarOrientacionIMC(diagnosticoIMC);
            mostrarOrientacionCefalica(diagnosticoCefalico, colorCefalico);
            mostrarOrientacionAbdominal(diagnosticoAbdominal, colorAbdominal);
            mostrarRecomendacionesIMC(diagnosticoIMC, edadTotalMeses);
            resaltarRangoActivo(diagnosticoIMC);


              // Guardar paciente en localStorage
      const paciente = {
        tipo: "lactantes",
        nombre: nombres,
        apellidoPaterno: apellidoPaterno,
        apellidoMaterno: apellidoMaterno,
        sexo: sexo,
        edad: edadTotalMeses, // Asegúrate de que edadTotalMeses esté definido
        peso: peso,
        talla: talla,
        imc: imc.toFixed(2),
        percentilIMC: percentilIMC,
        clasificacion: diagnosticoIMC.replace('-', ' '),
        circunferenciaCefalica: cabezacabeza || null,
        circunferenciaAbdominal: cinturaAbdominal || null,
        fecha: new Date().toLocaleString()
    };
    guardarPaciente(paciente);

            // Abrir modal
            document.getElementById('modal-toggle').checked = true;
        });
    }

    // Cerrar modal
    const cerrarModal = document.getElementById('cerrar-modal');
    if (cerrarModal) {
        cerrarModal.addEventListener('click', function() {
            document.getElementById('modal-toggle').checked = false;
        });
    }
});
