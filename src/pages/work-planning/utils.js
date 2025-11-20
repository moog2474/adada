// var Query = require('devextreme/data/query');
import query from 'devextreme/data/query';

export default function findAllAppointmentsForDay(selectedAppointment, dataSource) {
  if (!dataSource) {
    return [];
  }

  var appointments = dataSource.items();
  if (appointments.length === 0 || !selectedAppointment) {
    return [];
  }

  return query(appointments)
    .filter(function(appointment) {
      return appointment.startDate.getDate() === selectedAppointment.startDate.getDate() &&
             appointment.startDate.getMonth() === selectedAppointment.startDate.getMonth();
    })
    .toArray();
}

// module.exports = {
//   findAllAppointmentsForDay: findAllAppointmentsForDay
// };
