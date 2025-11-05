let chart;
const ctx = document.getElementById("grafica").getContext("2d");

const tipoFormula = document.getElementById("tipoFormula");
const normalFormula = document.getElementById("normalFormula");
const generalFormula = document.getElementById("generalFormula");
const eventosContainer = document.getElementById("eventosContainer");
const tipoGrafica = document.getElementById("tipoGrafica");
const resultado = document.getElementById("resultado");

let contadorEventos = 0;

// Alternar entre tipos de fórmula
tipoFormula.addEventListener("change", () => {
  if (tipoFormula.value === "normal") {
    normalFormula.classList.remove("hidden");
    generalFormula.classList.add("hidden");
  } else {
    normalFormula.classList.add("hidden");
    generalFormula.classList.remove("hidden");
  }
});

// Agregar evento dinámico
document.getElementById("agregarEvento").addEventListener("click", () => {
  contadorEventos++;
  const div = document.createElement("div");
  div.classList.add("evento");
  div.innerHTML = `
    <h4>Evento A${contadorEventos}</h4>
    <label>P(A${contadorEventos}):</label>
    <input type="number" id="pA${contadorEventos}" step="0.01" min="0" max="1">
    <label>P(B|A${contadorEventos}):</label>
    <input type="number" id="pBgA${contadorEventos}" step="0.01" min="0" max="1">
  `;
  eventosContainer.appendChild(div);
});

// Eliminar evento
document.getElementById("eliminarEvento").addEventListener("click", () => {
  if (contadorEventos > 0) {
    eventosContainer.lastChild.remove();
    contadorEventos--;
  }
});

// Fórmula normal
document.getElementById("calcularNormal").addEventListener("click", () => {
  const pA = parseFloat(document.getElementById("pA").value);
  const pB = parseFloat(document.getElementById("pB").value);
  const pBgA = parseFloat(document.getElementById("pBgA").value);

  if (isNaN(pA) || isNaN(pB) || isNaN(pBgA)) {
    alert("Completa todos los campos.");
    return;
  }

  const pAgB = (pBgA * pA) / pB;
  resultado.textContent = `P(A|B) = ${(pAgB).toFixed(4)}`;
  dibujarGrafica(["A|B"], [pAgB]);
});

// Fórmula generalizada
document.getElementById("calcularGeneral").addEventListener("click", () => {
  let eventos = [];
  let denominador = 0;

  for (let i = 1; i <= contadorEventos; i++) {
    const pA = parseFloat(document.getElementById(`pA${i}`).value);
    const pBgA = parseFloat(document.getElementById(`pBgA${i}`).value);

    if (!isNaN(pA) && !isNaN(pBgA)) {
      eventos.push({ nombre: `A${i}`, pA, pBgA });
      denominador += pBgA * pA;
    }
  }

  if (eventos.length === 0) {
    alert("Agrega al menos un evento válido.");
    return;
  }

  const resultados = eventos.map(e => ({
    nombre: e.nombre,
    valor: (e.pBgA * e.pA) / denominador
  }));

  // Mostrar resultados en texto
  resultado.textContent = resultados.map(r => 
    `${r.nombre}: ${r.valor.toFixed(4)}`
  ).join("\n");

  // Dibujar gráfica
  const labels = resultados.map(r => r.nombre);
  const valores = resultados.map(r => r.valor);
  dibujarGrafica(labels, valores);
});

// Dibujar gráfica con Chart.js
function dibujarGrafica(labels, valores) {
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: tipoGrafica.value,
    data: {
      labels,
      datasets: [{
        label: "P(Aᵢ|B)",
        data: valores,
        backgroundColor: [
          "#007bff", "#28a745", "#ffc107", "#dc3545", "#17a2b8",
          "#6610f2", "#e83e8c", "#fd7e14", "#20c997", "#6f42c1"
        ],
        borderColor: "#fff",
        borderWidth: 2,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { color: "#fff" } },
        tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${ctx.formattedValue}` } }
      },
      scales: tipoGrafica.value !== "pie" ? {
        x: { ticks: { color: "#fff" } },
        y: { ticks: { color: "#fff" }, beginAtZero: true }
      } : {}
    }
  });
}
