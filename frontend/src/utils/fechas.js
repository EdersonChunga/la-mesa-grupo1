// Utilidades de fechas en formato ISO local (AAAA-MM-DD), sin librerías externas

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const DIAS_LARGOS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export const aISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const desdeISO = (iso) => {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d, 12);
};

export const hoyISO = () => aISO(new Date());

export const sumarDias = (iso, n) => {
  const d = desdeISO(iso);
  d.setDate(d.getDate() + n);
  return aISO(d);
};

export const mesDe = (iso) => iso.slice(0, 7);

export const sumarMeses = (mes, n) => {
  const [a, m] = mes.split('-').map(Number);
  const d = new Date(a, m - 1 + n, 1, 12);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

/** "Sáb 5 dic" */
export const fechaCorta = (iso) => {
  const d = desdeISO(iso);
  return `${DIAS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`;
};

/** "Sábado 5 de diciembre" */
export const fechaLarga = (iso) => {
  const d = desdeISO(iso);
  return `${DIAS_LARGOS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
};

export const nombreMes = (mes) => {
  const [a, m] = mes.split('-').map(Number);
  const t = MESES[m - 1];
  return `${t[0].toUpperCase()}${t.slice(1)} ${a}`;
};

/** Semanas del mes (lunes primero). Cada celda es una fecha ISO o null. */
export function semanasDelMes(mes) {
  const [a, m] = mes.split('-').map(Number);
  const primero = new Date(a, m - 1, 1, 12);
  const total = new Date(a, m, 0).getDate();
  const huecos = (primero.getDay() + 6) % 7;
  const celdas = [...Array(huecos).fill(null)];
  for (let d = 1; d <= total; d++) celdas.push(`${mes}-${String(d).padStart(2, '0')}`);
  while (celdas.length % 7) celdas.push(null);
  const semanas = [];
  for (let i = 0; i < celdas.length; i += 7) semanas.push(celdas.slice(i, i + 7));
  return semanas;
}

export const minutosAhora = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};
