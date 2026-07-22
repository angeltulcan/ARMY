// Cargar la base de datos de tripulantes guardada en el navegador o iniciar una vacía
let escuadron = JSON.parse(localStorage.getItem("escuadronMilitar")) || [];

// Elementos de la interfaz de usuario (DOM)
const formTripulante = document.getElementById("formTripulante");
const tablaTripulantesBody = document.querySelector("#tablaTripulantes tbody");
const totalAptosLabel = document.getElementById("totalAptos");
const totalNoAptosLabel = document.getElementById("totalNoAptos");

// Ejecutar la renderización automática al cargar el archivo
document.addEventListener("DOMContentLoaded", () => {
    renderizarEscuadron();
});

// Capturar el evento de envío del formulario militar
formTripulante.addEventListener("submit", (e) => {
    e.preventDefault();

    // Crear la estructura del objeto tripulante
    const tripulante = {
        id: Date.now(),
        grado: document.getElementById("grado").value,
        nombre: document.getElementById("nombre").value,
        horas: parseInt(document.getElementById("horas").value),
        vencimientoMedica: document.getElementById("vencimientoMedica").value,
        estadoEntrenamiento: document.getElementById("estadoEntrenamiento").value
    };

    // Agregar a la base de datos y actualizar almacenamiento
    escuadron.push(tripulante);
    localStorage.setItem("escuadronMilitar", JSON.stringify(escuadron));
    
    // Recargar tabla y limpiar inputs
    renderizarEscuadron();
    formTripulante.reset();
});

// Función central: Procesa la lógica de semáforo de Recursos Humanos e Instrucción
function renderizarEscuadron() {
    tablaTripulantesBody.innerHTML = "";
    let aptos = 0;
    let noAptos = 0;
    
    // Obtener la fecha del día de hoy a las 00:00 para comparar de forma justa
    const hoy = new Date();
    hoy.setHours(0,0,0,0);

    // Mensaje preventivo si la tabla está vacía
    if (escuadron.length === 0) {
        tablaTripulantesBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#64748b;">No hay tripulantes registrados en la unidad.</td></tr>`;
        totalAptosLabel.textContent = "0";
        totalNoAptosLabel.textContent = "0";
        return;
    }

    // Recorrer cada militar registrado
    escuadron.forEach(t => {
        // Validación Automatizada de Ficha Médica
        const fechaMedica = new Date(t.vencimientoMedica + "T00:00:00"); // Forzar zona horaria local
        let medicaVigente = true;
        
        // Si la fecha límite ya pasó con respecto a hoy, pierde vigencia médica
        if (fechaMedica < hoy) {
            medicaVigente = false;
        }

        // LÓGICA DEL SEMÁFORO MILITAR (Criterio de Aptitud Operativa)
        let estadoFinalBadge = "";
        
        if (medicaVigente && t.estadoEntrenamiento === "Autónomo") {
            // Caso 1: Tiene el médico vigente y operacionalmente es autónomo
            estadoFinalBadge = `<span class="badge badge-apto">Listo (Apto)</span>`;
            aptos++;
        } else if (!medicaVigente) {
            // Caso 2: El examen médico venció (Prioridad crítica de baja temporal)
            estadoFinalBadge = `<span class="badge badge-no-apto">Baja Médica</span>`;
            noAptos++;
        } else {
            // Caso 3: Tiene médico vigente pero requiere reentrenamiento o instrucción
            estadoFinalBadge = `<span class="badge badge-alerta">No Autónomo</span>`;
            noAptos++;
        }

        // Formatear visualmente la fecha para que se lea mejor en la tabla
        const opcionesFecha = { year: 'numeric', month: 'short', day: 'numeric' };
        const fechaFormateada = fechaMedica.toLocaleDateString('es-ES', opcionesFecha);

        // Construir la nueva fila
        tablaTripulantesBody.innerHTML += `
            <tr>
                <td><strong>${t.grado}</strong> - ${t.nombre}</td>
                <td>${t.horas} Hrs</td>
                <td>${fechaFormateada}</td>
                <td>${t.estadoEntrenamiento}</td>
                <td>${estadoFinalBadge}</td>
            </tr>
        `;
    });

    // Actualizar los paneles numéricos inferiores de RR.HH.
    totalAptosLabel.textContent = aptos;
    totalNoAptosLabel.textContent = noAptos;
}