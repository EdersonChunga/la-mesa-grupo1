// Marca el momento de la última acción hecha desde ESTA pestaña,
// para no mostrar el aviso "nueva reserva" de algo que hizo el mismo usuario.
let ultima = 0;
export const marcarAccionLocal = () => { ultima = Date.now(); };
export const fueAccionLocal = (ms = 4000) => Date.now() - ultima < ms;
