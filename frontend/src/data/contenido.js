// Contenido fijo de la página de inicio (platos destacados, carrusel y pasos).
// La carta completa con precios se administra en el backend: GET /platos (data/platos.json).
// Los datos del negocio (reservas, mesas, usuarios) vienen del backend.
export const PLATOS = [
  { id: 'ceviche', nombre: 'Ceviche clásico', desc: 'Pescado fresco, limón, ají limo y camote glaseado.', img: 'ceviche.jpeg', categoria: 'entradas', precio: 42, etiquetas: ['Recomendado'] },
  { id: 'lomo', nombre: 'Lomo saltado', desc: 'Wok a fuego alto con cebolla, tomate y papas fritas.', img: 'Lomo-Saltado.jpeg', categoria: 'fondos', precio: 48, etiquetas: ['Más pedido'] },
  { id: 'anticuchos', nombre: 'Anticuchos', desc: 'Corazón macerado a la parrilla con papa dorada.', img: 'anticuchos.jpeg', categoria: 'entradas', precio: 32, etiquetas: ['Parrilla'] },
  { id: 'causa', nombre: 'Causa limeña', desc: 'Papa amarilla en capas, pollo, palta y huevo.', img: 'causa-limena.jpeg', categoria: 'entradas', precio: 28, etiquetas: ['Vegetariano opcional'] },
  { id: 'cuy', nombre: 'Cuy chactado', desc: 'Crocante por fuera, jugoso por dentro, con ají.', img: 'cuy.jpeg', categoria: 'fondos', precio: 65, etiquetas: ['Andino'] },
  { id: 'pachamanca', nombre: 'Pachamanca', desc: 'Carnes y tubérculos cocidos bajo tierra.', img: 'pachamanca.png', categoria: 'fondos', precio: 58, etiquetas: ['Para compartir'] },
  { id: 'juane', nombre: 'Juane amazónico', desc: 'Arroz, pollo y huevo envueltos en hoja de bijao.', img: 'Juane.jpeg', categoria: 'fondos', precio: 39, etiquetas: ['Amazónico'] },
  { id: 'rocoto', nombre: 'Rocoto relleno', desc: 'Rocoto arequipeño con carne, queso y pasas.', img: 'rocoto_relleno.jpeg', categoria: 'fondos', precio: 44, etiquetas: ['Picante'] },
  // Mejora de la prueba de usabilidad (P2: "más platos de comida"): la carta se amplía con postres y bebidas
  { id: 'suspiro', nombre: 'Suspiro limeño', desc: 'Manjar blanco con merengue al oporto y canela.', img: 'suspiro-limeno.jpeg', categoria: 'postres', precio: 18, etiquetas: ['Clásico'] },
  { id: 'picarones', nombre: 'Picarones', desc: 'Buñuelos de zapallo y camote con miel de chancaca.', img: 'picarones.jpeg', categoria: 'postres', precio: 16, etiquetas: ['Para compartir'] },
  { id: 'chicha', nombre: 'Chicha morada', desc: 'Maíz morado, piña, canela y clavo. Jarra de 1 litro.', img: 'chicha-morada.jpeg', categoria: 'bebidas', precio: 20, etiquetas: ['Sin alcohol'] },
  { id: 'pisco', nombre: 'Pisco sour', desc: 'Pisco quebranta, limón, jarabe y amargo de angostura.', img: 'pisco-sour.jpeg', categoria: 'bebidas', precio: 26, etiquetas: ['Bandera'] },
];

export const CATEGORIAS = [
  { id: 'todos', nombre: 'Todo' },
  { id: 'entradas', nombre: 'Entradas' },
  { id: 'fondos', nombre: 'Platos de fondo' },
  { id: 'postres', nombre: 'Postres' },
  { id: 'bebidas', nombre: 'Bebidas' },
];

export const SLIDES = [
  { img: 'ceviche.jpeg', titulo: 'Ceviche de la casa' },
  { img: 'Lomo-Saltado.jpeg', titulo: 'Lomo saltado' },
  { img: 'anticuchos.jpeg', titulo: 'Anticuchos al carbón' },
  { img: 'pachamanca.png', titulo: 'Pachamanca' },
  { img: 'cuy.jpeg', titulo: 'Cuy chactado' },
];

export const BENEFICIOS = [
  { t: 'Disponibilidad real', d: 'Solo ves horarios libres', img: 'real.jpg' },
  { t: 'Confirmación inmediata', d: 'Código de reserva al instante', img: 'reserva.jpg' },
  { t: 'Cancela fácil', d: 'Desde Mis reservas', img: 'pago.webp' },
];

export const PASOS = [
  { n: 1, t: 'Elige fecha y personas', d: 'Hasta 8 comensales por reserva.', to: '/reservar/fecha' },
  { n: 2, t: 'Escoge tu horario', d: 'Almuerzo o cena, solo horarios libres.', to: '/reservar/horarios' },
  { n: 3, t: 'Confirma tus datos', d: 'Recibes tu código al instante.', to: '/reservar/datos' },
];
