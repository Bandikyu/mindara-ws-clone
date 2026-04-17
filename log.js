import { insertLogs } from './supa.js';
import { logErrorToFile } from './errorHandler.js';


// Función para registrar el error en un archivo
function logError(location = '', error) {
  logErrorToFile(location, error);
  insertLogs(
    location, 
    `Error message:\n${error?.message}\nError data${JSON.stringify(error?.response?.data, null, 2) || JSON.stringify(error, null, 2)}\n`,
    500,
    'ERROR'
  )
  .then(() => {
    return;
  })
  .catch((err) => {
    console.error('Error al insertar logs', err);
    logErrorToFile('log@insertLogs', err);
  });
}

function notify(parameters = [], message = "text") {
  insertLogs(
    parameters.join(' - '),
    message,
    '-',
    'NOTIFY'
  );
  return null;
}

export {
    logError,
    notify
};