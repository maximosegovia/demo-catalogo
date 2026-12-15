window.NEGOCIO = {
  nombre: 'Hostel Mareas', modo: 'camas', frente: 'resumen', planos: false, semilla: 15, llenado: .62, primera: 710, sena: 25, maxPers: 8, palabra: ['cama o habitación', 'camas y habitaciones'],
  titular: 'Reservas online', texto: 'Habitaciones compartidas y privadas a tres cuadras de la playa. Consulte la disponibilidad y reserve con una seña.', epigrafe: '', tituloLista: 'Habitaciones', quien: 'el hostel',
  politica: 'La seña se reintegra si la cancelación se realiza con 48 horas de anticipación.', ingreso: 'Check-in a partir de las 14 h. Check-out hasta las 11 h.',
  temporadas: [{ n: 'Fiestas', desde: '12-22', hasta: '01-03', x: 1.7, min: 3 }, { n: 'Enero', desde: '01-04', hasta: '01-31', x: 1.6, min: 2 }, { n: 'Febrero', desde: '02-01', hasta: '02-28', x: 1.4, min: 1 }, { n: 'Marzo y abril', desde: '03-01', hasta: '04-30', x: 1.1, min: 1 }],
  tipos: [
    { id: 'mixto8', n: 'Compartida mixta de 8', por: 'persona', cant: 8, cap: 8, precio: 24000, desc: 'Cada cama cuenta con enchufe, luz de lectura y locker.', tiene: ['baño compartido', 'locker', 'desayuno'], plano: { camas: ['cucheta', 'cucheta', 'cucheta', 'cucheta'], bano: false } },
    { id: 'fem6', n: 'Compartida femenina de 6', por: 'persona', cant: 6, cap: 6, precio: 27000, desc: 'Exclusiva para mujeres, con baño privado.', tiene: ['baño propio', 'locker', 'desayuno'], plano: { camas: ['cucheta', 'cucheta', 'cucheta'] } },
    { id: 'mixto4', n: 'Compartida de 4', por: 'persona', cant: 4, cap: 4, precio: 31000, desc: 'Habitación de cuatro camas, alejada de los espacios comunes.', tiene: ['baño propio', 'locker', 'desayuno'], plano: { camas: ['cucheta', 'cucheta'], mesa: true } },
    { id: 'priv', n: 'Privada doble', por: 'habitacion', cant: 3, cap: 2, precio: 72000, desc: 'Habitación privada con cama matrimonial.', tiene: ['baño propio', 'desayuno'], plano: { camas: ['doble'], mesa: true } },
  ],
  secciones: [['Cocina compartida', 'Equipada con anafes, horno y heladera, disponible para todos los huéspedes.'], ['Alquiler de bicicletas', 'Disponible en recepción, con tarifa por hora.'], ['Horario de descanso', 'Los espacios comunes cierran a la 1 h.']],
  datos: ['Calle Olavarría 2700', 'Recepción de 8 a 24 h'],
};
