// Espera a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    // Datos JSON incrustados directamente en el código
    const imcData = {
        "schema_version": "1.0",
        "unit_notes": "IMC en kg/m^2",
        "categories": [
            { "name": "Bajo peso", "upper_exclusive": 18.5 },
            { "name": "Normopeso", "lower_inclusive": 18.5, "upper_exclusive": 25.0 },
            { "name": "Sobrepeso", "lower_inclusive": 25.0, "upper_exclusive": 30.0 },
            { "name": "Obesidad I", "lower_inclusive": 30.0, "upper_exclusive": 35.0 },
            { "name": "Obesidad II", "lower_inclusive": 35.0, "upper_exclusive": 40.0 },
            { "name": "Obesidad III", "lower_inclusive": 40.0 }
        ],
        "source_hint": "OMS (use guías locales si difieren).",
        "locale": "es-BO"
    };
    const waistData = {
        "schema_version": "1.0",
        "unit_notes": "cintura en cm",
        "sex_categories": {
            "mujer": { "elevado": 80, "muy_elevado": 88 },
            "hombre": { "elevado": 94, "muy_elevado": 102 }
        },
        "source_hint": "OMS/IDF (pueden existir ajustes por etnia/guías locales).",
        "locale": "es-BO"
    };
    // Asignar los datos a las variables globales
    let imcCategories = imcData.categories;
    let waistCategories = waistData.sex_categories;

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
        } else {
            console.error(`No se encontró el input con ID: ${id}`);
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
            if (talla > 300) {
                alert('La talla no puede ser mayor a 300 cm.');
                this.value = '170';
            }
        });
    }

    const pesoInput = document.getElementById('peso');
    if (pesoInput) {
        pesoInput.addEventListener('blur', function() {
            const peso = parseFloat(this.value);
            if (peso > 300) {
                alert('El peso no puede ser mayor a 300 kg.');
                this.value = '70';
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
                modalColorSexo.className = `modal-color-sexo ${sexo}`;
            }
        });
    }

    // Función para evaluar riesgo cardiometabólico
    function evaluarRiesgoCintura(cintura, sexo) {
        if (!cintura || !waistCategories) return "No registrado";
        const sexoKey = sexo === 'masculino' ? 'hombre' : 'mujer';
        const umbralElevado = waistCategories[sexoKey].elevado;
        const umbralMuyElevado = waistCategories[sexoKey].muy_elevado;
        const valorCintura = parseFloat(cintura);
        if (valorCintura >= umbralMuyElevado) {
            return `<span style="color: #ff0000; font-weight: bold; font-size: 1.3rem;">Riesgo MUY ELEVADO (umbral: ≥ ${umbralMuyElevado} cm)</span>`;
        } else if (valorCintura >= umbralElevado) {
            return `<span style="color: #ff9900; font-weight: bold; font-size: 1.3rem;">Riesgo ELEVADO (umbral: ≥ ${umbralElevado} cm)</span>`;
        } else {
            return `<span style="color: #4caf50; font-weight: bold; font-size: 1.3rem;">Riesgo bajo (umbral: < ${umbralElevado} cm)</span>`;
        }
    }

    // Función para mostrar recomendaciones de cintura
    function mostrarRecomendacionesCintura(cintura, sexo) {
        if (!cintura || !waistCategories) return "";
        const sexoKey = sexo === 'masculino' ? 'hombre' : 'mujer';
        const umbralElevado = waistCategories[sexoKey].elevado;
        const valorCintura = parseFloat(cintura);
        if (valorCintura >= waistCategories[sexoKey].muy_elevado) {
            return `
                <h3 style="color: #ff0000;">Recomendaciones para riesgo MUY ELEVADO de circunferencia abdominal</h3>
                <ul>
                    <li><strong>Alimentación:</strong>
                        <ul>
                            <li>Reduce drásticamente azúcares refinados y grasas trans.</li>
                            <li>Consulta a un nutricionista para un plan de alimentación estricto.</li>
                        </ul>
                    </li>
                    <li><strong>Ejercicio:</strong>
                        <ul>
                            <li>Realiza al menos 60 minutos de ejercicio cardiovascular al día.</li>
                        </ul>
                    </li>
                    <li><strong>Salud:</strong>
                        <ul>
                            <li>Consulta a un médico para evaluar riesgos asociados.</li>
                        </ul>
                    </li>
                </ul>
            `;
        } else if (valorCintura >= umbralElevado) {
            return `
                <h3 style="color: #ff9900;">Recomendaciones para riesgo ELEVADO de circunferencia abdominal</h3>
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

    // Función para mostrar orientaciones según el IMC
    function mostrarOrientacionAdulto(imc) {
        const box = document.getElementById('orientacion-rangos');
        if (!box || !imcCategories) return;

        let categoria;
        if (imc < imcCategories[0].upper_exclusive) categoria = imcCategories[0].name;
        else if (imc < imcCategories[1].upper_exclusive) categoria = imcCategories[1].name;
        else if (imc < imcCategories[2].upper_exclusive) categoria = imcCategories[2].name;
        else if (imc < imcCategories[3].upper_exclusive) categoria = imcCategories[3].name;
        else if (imc < imcCategories[4].upper_exclusive) categoria = imcCategories[4].name;
        else categoria = imcCategories[5].name;

        const orientaciones = {
            "Bajo peso": `
                <h3>Orientación para Bajo Peso</h3>
                <p><strong>IMC:</strong> Menor a ${imcCategories[0].upper_exclusive}</p>
                <ul>
                    <li><strong>Alimentación:</strong> Aumentar la ingesta calórica con alimentos nutritivos como frutos secos, aguacate, carnes magras, huevos y lácteos.</li>
                    <li><strong>Ejercicios:</strong> Ejercicios de fuerza (3-4 veces por semana) para aumentar masa muscular.</li>
                    <li><strong>Suplementos:</strong> Considerar suplementos nutricionales bajo supervisión médica.</li>
                    <li><strong>Control médico:</strong> Realizar chequeos médicos para descartar problemas de salud.</li>
                </ul>
            `,
            "Normopeso": `
                <h3>Orientación para Peso Normal</h3>
                <p><strong>IMC:</strong> Entre ${imcCategories[1].lower_inclusive} y ${imcCategories[1].upper_exclusive}</p>
                <ul>
                    <li><strong>Alimentación:</strong> Mantener una dieta equilibrada con frutas, verduras, proteínas magras y granos enteros.</li>
                    <li><strong>Ejercicios:</strong> Realizar al menos 150 minutos (2:30 horas) de actividad física moderada o 75 minutos (1:15 horas) de actividad intensa por semana.</li>
                    <li><strong>Hidratación:</strong> Beber al menos 2 litros de agua al día.</li>
                    <li><strong>Control médico:</strong> Realizar chequeos médicos anuales.</li>
                </ul>
            `,
            "Sobrepeso": `
                <h3>Orientación para Sobrepeso</h3>
                <p><strong>IMC:</strong> Entre ${imcCategories[2].lower_inclusive} y ${imcCategories[2].upper_exclusive}</p>
                <ul>
                    <li><strong>Alimentación:</strong> Reducir el consumo de azúcares, grasas saturadas y alimentos procesados. Aumentar el consumo de fibra.</li>
                    <li><strong>Ejercicios:</strong> Realizar 150-300 minutos (2:30 a 5 horas) de actividad física moderada o 75-150 minutos (1:15 a 2:30 horas) de actividad intensa por semana.</li>
                    <li><strong>Hidratación:</strong> Beber al menos 2 litros de agua al día.</li>
                    <li><strong>Control médico:</strong> Realizar chequeos médicos para controlar presión arterial y niveles de glucosa.</li>
                </ul>
            `,
            "Obesidad I": `
                <h3>Orientación para Obesidad Grado I</h3>
                <p><strong>IMC:</strong> Entre ${imcCategories[3].lower_inclusive} y ${imcCategories[3].upper_exclusive}</p>
                <ul>
                    <li><strong>Alimentación:</strong> Seguir un plan de alimentación bajo en calorías, supervisado por un nutricionista. Evitar azúcares y grasas saturadas.</li>
                    <li><strong>Ejercicios:</strong> Realizar 300 minutos (5 horas) de actividad física moderada o 150 minutos (2.30 horas) de actividad intensa por semana. Incluir ejercicios de fuerza 2-3 veces por semana.</li>
                    <li><strong>Hidratación:</strong> Beber al menos 2 litros de agua al día.</li>
                    <li><strong>Control médico:</strong> Realizar chequeos médicos regulares para controlar presión arterial, niveles de glucosa y colesterol.</li>
                </ul>
            `,
            "Obesidad II": `
                <h3>Orientación para Obesidad Grado II</h3>
                <p><strong>IMC:</strong> Entre ${imcCategories[4].lower_inclusive} y ${imcCategories[4].upper_exclusive}</p>
                <ul>
                    <li><strong>Alimentación:</strong> Plan de alimentación estricto y supervisado por un especialista. Evitar completamente azúcares y grasas saturadas.</li>
                    <li><strong>Ejercicios:</strong> Realizar actividad física diaria, combinando ejercicios cardiovasculares y de fuerza. Iniciar con ejercicios de bajo impacto.</li>
                    <li><strong>Hidratación:</strong> Beber al menos 2.5 litros de agua al día.</li>
                    <li><strong>Control médico:</strong> Seguimiento médico constante para controlar presión arterial, niveles de glucosa, colesterol y posibles complicaciones.</li>
                </ul>
            `,
            "Obesidad III": `
                <h3>Orientación para Obesidad Grado III</h3>
                <p><strong>IMC:</strong> Mayor a ${imcCategories[5].lower_inclusive}</p>
                <ul>
                    <li><strong>Alimentación:</strong> Plan de alimentación muy restrictivo, supervisado por un equipo multidisciplinario (nutricionista, endocrinólogo, psicólogo).</li>
                    <li><strong>Ejercicios:</strong> Iniciar con ejercicios supervisados y de bajo impacto. Aumentar gradualmente la intensidad.</li>
                    <li><strong>Hidratación:</strong> Beber al menos 2.5 litros de agua al día.</li>
                    <li><strong>Control médico:</strong> Seguimiento médico constante y consideración de opciones quirúrgicas si es necesario.</li>
                </ul>
            `
        };
        box.innerHTML = orientaciones[categoria] || '';
    }

    // Función para mostrar recomendaciones según el IMC
    function mostrarRecomendaciones(imc) {
        const box = document.getElementById('recomendaciones');
        if (!box || !imcCategories) return;

        let recomendacion;
        if (imc < imcCategories[0].upper_exclusive) recomendacion =
        `<h3>Recomendaciones para Bajo Peso</h3><ul><li>Aumenta ingesta de alimentos nutritivos.</li></ul>`;
        else if (imc < imcCategories[1].upper_exclusive) recomendacion =
        `<h3>Recomendaciones para Peso Normal</h3><ul><li>Mantén dieta equilibrada.</li></ul>`;
        else if (imc < imcCategories[2].upper_exclusive) recomendacion =
        `<h3>Recomendaciones para Sobrepeso</h3><ul><li>Reduce calorías gradualmente.</li></ul>`;
        else if (imc < imcCategories[3].upper_exclusive) recomendacion =
        `<h3>Recomendaciones para Obesidad I</h3><ul><li>Plan hipocalórico con nutricionista.</li></ul>`;
        else if (imc < imcCategories[4].upper_exclusive) recomendacion =
        `<h3>Recomendaciones para Obesidad II</h3><ul><li>Actividad física diaria.</li></ul>`;
        else recomendacion =
        `<h3>Recomendaciones para Obesidad III</h3><ul><li>Dieta restrictiva con supervisión.</li></ul>`;
        box.innerHTML = recomendacion;
    }

    // Función para obtener el nombre del rango
    function obtenerNombreRango(rango) {
        const nombres = {
            bajo: 'Bajo peso',
            normal: 'Normopeso',
            sobrepeso: 'Sobrepeso',
            obesidad1: 'Obesidad I',
            obesidad2: 'Obesidad II',
            obesidad3: 'Obesidad III'
        };
        return nombres[rango];
    }

    // Función para resaltar el rango activo
    function resaltarRangoActivo(rangoActual) {
        const rangos = document.querySelectorAll('.rango');
        if (rangos) {
            rangos.forEach(rango => {
                rango.classList.remove('activo');
                rango.style.opacity = '0.5';
            });
            const rangoActivo = document.querySelector(`.rango.${rangoActual}`);
            if (rangoActivo) {
                rangoActivo.classList.add('activo');
                rangoActivo.style.opacity = '1';
            }
        }
    }

    // Función para mostrar resultados
    function mostrarResultado(nombres, apellidoPaterno, apellidoMaterno, edad, peso, talla, imc, rangoActual, sexo, cintura) {
        const resultadoDiv = document.getElementById('resultado');
        if (resultadoDiv) {
            const colorDiagnostico = rangoActual === 'normal' ? '#4caf50' : '#ff3300';
            resultadoDiv.innerHTML = `
                <strong>Paciente:</strong> ${nombres} ${apellidoPaterno} ${apellidoMaterno}<br>
                <strong>Edad:</strong> ${edad} años<br>
                <strong>Sexo:</strong> ${sexo === 'masculino' ? 'Masculino' : 'Femenino'}<br>
                <strong>Peso:</strong> ${peso} kg<br>
                <strong>Talla:</strong> ${(talla * 100).toFixed(1)} cm<br>
                <strong>IMC:</strong> <span class="imc-${rangoActual}" style="color: ${colorDiagnostico}; font-weight: bold;">${imc}</span><br>
                ${cintura ? `<strong>Circunferencia Abdominal:</strong> <span style="font-size: 1.3rem;">${cintura} cm</span> — ${evaluarRiesgoCintura(cintura, sexo)}<br>` : ''}
            `;
        }
    }

    // Función para calcular el IMC
    const btnCalcular = document.getElementById('btnCalcular');
    if (btnCalcular) {
        btnCalcular.addEventListener('click', function() {
            const nombres = capitalizarTexto(document.getElementById('nombres').value.trim());
            const apellidoPaterno = capitalizarTexto(document.getElementById('apellido-paterno').value.trim());
            const apellidoMaterno = capitalizarTexto(document.getElementById('apellido-materno').value.trim());
            const edad = document.getElementById('edad').value;
            const peso = parseFloat(document.getElementById('peso').value);
            const talla = parseFloat(document.getElementById('talla').value) / 100;
            const sexo = document.getElementById('sexo').value;
            const cintura = document.getElementById('cintura').value;

            if (!nombres || !apellidoPaterno || !apellidoMaterno || !edad || isNaN(peso) || isNaN(talla) || peso <= 0 || talla <= 0) {
                alert('Por favor, completa todos los campos con valores válidos.');
                return;
            }

            if (edad < 20 || edad > 130) {
                alert('La edad debe estar entre 20 y 130 años para usar esta calculadora de IMC para adultos.');
                return;
            }

            const imc = peso / (talla * talla);
            let rangoActual;
            if (imc < imcCategories[0].upper_exclusive) rangoActual = "bajo";
            else if (imc < imcCategories[1].upper_exclusive) rangoActual = "normal";
            else if (imc < imcCategories[2].upper_exclusive) rangoActual = "sobrepeso";
            else if (imc < imcCategories[3].upper_exclusive) rangoActual = "obesidad1";
            else if (imc < imcCategories[4].upper_exclusive) rangoActual = "obesidad2";
            else rangoActual = "obesidad3";

            mostrarResultado(nombres, apellidoPaterno, apellidoMaterno, edad, peso, talla, imc.toFixed(2), rangoActual, sexo, cintura);
            mostrarOrientacionAdulto(imc);
            mostrarRecomendaciones(imc);

            if (cintura) {
                const recomendacionesDiv = document.getElementById('recomendaciones');
                if (recomendacionesDiv) {
                    recomendacionesDiv.innerHTML += mostrarRecomendacionesCintura(cintura, sexo);
                }
            }

            resaltarRangoActivo(rangoActual);


                    // Guardar paciente en localStorage
        const paciente = {
            tipo: "adulto",
            nombre: nombres,
            apellidoPaterno: apellidoPaterno,
            apellidoMaterno: apellidoMaterno,
            sexo: sexo,
            edad: edad,
            peso: peso,
            talla: (talla * 100).toFixed(1),
            imc: imc.toFixed(2),
            clasificacion: obtenerNombreRango(rangoActual),
            circunferenciaAbdominal: cintura || null,
            fecha: new Date().toLocaleString()
        };
        guardarPaciente(paciente);

            // Activar el modal
            const modalToggle = document.getElementById('modal-toggle');
            if (modalToggle) {
                modalToggle.checked = true;
            }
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
