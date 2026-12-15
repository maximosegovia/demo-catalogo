window.NEGOCIO = {
  nombre: 'Hostería Tres Gaviotas', frente: 'resumen', planos: false, semilla: 28, llenado: .6, primera: 118, sena: 40, maxPers: 4, palabra: ['habitación', 'habitaciones'],
  titular: 'Reservas online', texto: 'Consulte la disponibilidad de nuestras habitaciones, vea la tarifa final y reserve con una seña.', epigrafe: '', tituloLista: 'Nuestras habitaciones', quien: 'la hostería',
  politica: 'En caso de cancelación, la seña puede utilizarse para otra fecha dentro de los doce meses.', ingreso: 'Check-in a partir de las 12 h. Check-out hasta las 10 h.',
  temporadas: [{ n: 'Fiestas', desde: '12-22', hasta: '01-03', x: 1.7, min: 4 }, { n: 'Enero', desde: '01-04', hasta: '01-31', x: 1.6, min: 3 }, { n: 'Febrero', desde: '02-01', hasta: '02-28', x: 1.4, min: 2 }, { n: 'Marzo y abril', desde: '03-01', hasta: '04-30', x: 1.1, min: 1 }],
  tipos: [
    { id: 'mar', n: 'Frente al mar', cant: 2, cap: 2, precio: 92000, desc: 'Habitación doble con vista al mar y balcón.', tiene: ['balcón', 'baño privado', 'desayuno'], plano: { camas: ['doble'], balcon: true } },
    { id: 'jardin', n: 'Al jardín', cant: 2, cap: 3, precio: 74000, desc: 'Habitación para hasta tres personas, con salida al jardín.', tiene: ['baño privado', 'desayuno', 'admite mascotas'], plano: { camas: ['doble', 'simple'] } },
    { id: 'altillo', n: 'Familiar', cant: 1, cap: 4, precio: 118000, desc: 'Habitación en planta alta para hasta cuatro personas, con kitchenette.', tiene: ['kitchenette', 'baño privado', 'desayuno'], plano: { camas: ['doble', 'simple', 'simple'], cocina: true } },
  ],
  secciones: [['Desayuno', 'Incluido en todas las tarifas, de 8 a 10.30 h.'], ['Ubicación', 'Frente a la costa, a cinco cuadras del centro comercial.'], ['Servicios', 'Wifi en todo el establecimiento, ropa de cama y toallas. Se admiten mascotas en las habitaciones al jardín.']],
  datos: ['Av. Costanera 1200', 'Abierto todo el año'],
};
