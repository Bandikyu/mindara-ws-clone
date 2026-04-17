import fs from 'fs';

function logErrorToFile(location = '', error) {
  const errorData = JSON.stringify(error?.response?.data, null, 2)
  const errorAll = JSON.stringify(error, null, 2)
  const logMessage = `${new Date().toISOString()} - ${location}\nError message:\n${error?.message}\nError data${errorData || errorAll}\n`;
  fs.appendFile('error.log', logMessage, (err) => {
    if (err) {
      console.error('Error escribiendo en el archivo de log', err);
    }
  });
}

export {
  logErrorToFile
};