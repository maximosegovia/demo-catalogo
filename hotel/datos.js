window.NEGOCIO = {
  nombre: 'Hotel Anémona', frente: 'resumen', planos: false, semilla: 5, llenado: .78, primera: 3021, sena: 30, maxPers: 5, palabra: ['habitación', 'habitaciones'],
  titular: 'Reservas online', texto: 'Consulte la disponibilidad, vea la tarifa final y reserve directamente con el hotel.',
  epigrafe: '', tituloLista: 'Habitaciones', quien: 'el hotel',
  politica: 'La seña se devuelve completa si cancelás hasta 7 días antes. La reserva queda firme cuando el hotel la confirma.', ingreso: 'Check-in a partir de las 13 h. Check-out hasta las 10 h.',
  temporadas: [{ n: 'Fiestas', desde: '12-22', hasta: '01-03', x: 1.7, min: 3 }, { n: 'Enero', desde: '01-04', hasta: '01-31', x: 1.6, min: 2 }, { n: 'Febrero', desde: '02-01', hasta: '02-28', x: 1.4, min: 2 }, { n: 'Marzo y abril', desde: '03-01', hasta: '04-30', x: 1.1, min: 1 }],
  tipos: [
    { id: 'single', n: 'Individual', desc: 'Habitación individual con escritorio.', cant: 4, cap: 1, precio: 90000, tiene: ['baño privado', 'wifi', 'desayuno', 'cochera'], plano: { camas: ['simple'], mesa: true } },
    { id: 'doble', n: 'Doble', desc: 'Cama matrimonial o dos camas individuales.', cant: 8, cap: 2, precio: 130000, tiene: ['baño privado', 'wifi', 'desayuno', 'cochera'], plano: { camas: ['doble'], sillon: true } },
    { id: 'triple', n: 'Triple', desc: 'Cama matrimonial y una individual, con balcón.', cant: 6, cap: 3, precio: 165000, tiene: ['balcón', 'baño privado', 'desayuno', 'cochera'], plano: { camas: ['doble', 'simple'], balcon: true } },
    { id: 'familiar', n: 'Familiar', desc: 'Dos ambientes para hasta cinco personas, con heladera.', cant: 4, cap: 5, precio: 230000, tiene: ['heladera', 'balcón', 'desayuno', 'cochera'], plano: { camas: ['doble', 'simple', 'simple'], balcon: true, cocina: true } },
  ],
  secciones: [['Desayuno', 'Desayuno incluido en la tarifa, de 7 a 11 h en el salón de planta baja.'], ['Ubicación', 'A cuatro cuadras del mar y a dos de la zona comercial.'], ['Cochera', 'Cochera incluida en la tarifa, a 50 metros del hotel.'], ['Formas de pago', 'La estadía puede abonarse en 2 cuotas con tarjeta de crédito.']],
  datos: ['Av. Colón 900', 'Recepción las 24 horas'],
};
