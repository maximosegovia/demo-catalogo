window.NEGOCIO = {
  tipo: 'taller', nombre: 'Taller El Cigüeñal', semilla: 3, primero: 1400, paso: 30, desde: true, orden: ['turno', 'info'],
  titular: 'Turnos online', texto: 'Seleccione el servicio y reserve día y horario. Le avisamos cuando el vehículo esté listo.',
  consulta: 'Hola, Taller El Cigüeñal. Quería hacer una consulta por mi auto: ', antes: 'Dejalo a la hora del turno. Si se te complica, avisanos por acá.', retiro: 'Podés pasar hasta las 18.',
  horario: { 1: [[480, 750], [840, 1080]], 2: [[480, 750], [840, 1080]], 3: [[480, 750], [840, 1080]], 4: [[480, 750], [840, 1080]], 5: [[480, 750], [840, 1080]], 6: [[510, 750]] },
  recursos: [{ id: 'f1', n: 'Fosa' }, { id: 'e1', n: 'Elevador 1' }, { id: 'e2', n: 'Elevador 2' }],
  servicios: [
    { id: 'aceite', n: 'Cambio de aceite y filtros', desc: 'Aceite y filtros. Duración aproximada: una hora.', min: 60, precio: 38000, rec: ['f1', 'e1'] }, { id: 'frenos', n: 'Frenos', desc: 'Revisión de pastillas, discos y líquido.', min: 120, precio: 45000, rec: ['e1', 'e2'] },
    { id: 'distri', n: 'Distribución', desc: 'Correa, tensor y bomba de agua.', min: 240, precio: 165000, rec: ['e2'] }, { id: 'vtv', n: 'Revisión antes de la VTV', desc: 'Luces, gases, frenos y tren delantero.', min: 60, precio: 28000 },
    { id: 'diag', n: 'Diagnóstico por escáner', desc: 'Escaneo y diagnóstico.', min: 60, precio: 32000 }, { id: 'viaje', n: 'Revisión para la ruta', desc: 'Control general antes de un viaje.', min: 90, precio: 36000 },
  ],
  info: [['Qué traer', 'Cédula del vehículo y, si la tiene, la constancia del último service. Le pedimos retirar objetos de valor.'], ['Repuestos', 'Presupuestamos repuestos originales y alternativos. Las piezas reemplazadas quedan a su disposición.'], ['Horario', 'Lunes a viernes de 8 a 12.30 y de 14 a 18. Sábados de 8.30 a 12.30.']],
  gente: [{ n: 'Mariano Q.', auto: 'Hatch 1.6, 2016', pat: 'AA118KD', km: 96000 }, { n: 'Teresa V.', auto: 'Sedán 1.8, 2012', pat: 'LKP402', km: 143000 }, { n: 'Reparto Don Beto', auto: 'Utilitario 1.4, 2019', pat: 'AD772MS', km: 188000 }, { n: 'Ezequiel R.', auto: 'Pick-up 2.8, 2021', pat: 'AE905TR', km: 74000 }, { n: 'Claudia N.', auto: 'Hatch 1.0, 2020', pat: 'AE210PL', km: 41000 }],
  proximos: [{ n: 'Claudia N.', auto: 'Hatch 1.0', pat: 'AE210PL', km: 41000, hace: 372, porMes: 500 }, { n: 'Reparto Don Beto', auto: 'Utilitario 1.4', pat: 'AD772MS', km: 188000, hace: 88, porMes: 3300 }, { n: 'Mariano Q.', auto: 'Hatch 1.6', pat: 'AA118KD', km: 96000, hace: 210, porMes: 1150 }, { n: 'Ezequiel R.', auto: 'Pick-up 2.8', pat: 'AE905TR', km: 74000, hace: 120, porMes: 1900 }, { n: 'Teresa V.', auto: 'Sedán 1.8', pat: 'LKP402', km: 143000, hace: 350, porMes: 420 }, { n: 'Lisandro P.', auto: 'SUV 2.0', pat: 'AF334BC', km: 22000, hace: 60, porMes: 1300 }],
  datos: ['Gascón 1870', 'Estacionamiento frente al taller'],
};
