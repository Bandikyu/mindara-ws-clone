const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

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


async function insertLogs(message, context, level, levelName) {
    try {
        const currentDateTime = new Date().toISOString();

        const query = await supabase
            .from('logs')
            .insert([
                {
                    message: message,
                    context: context,
                    level: level,
                    level_name: levelName,
                    record_datetime: currentDateTime,
                    channel: 'whatsapp',
                    extra: [],
                    formatted: 'test',
                    remote_addr: 'test',
                    user_agent: 'test',
                    created_at: currentDateTime
                }
            ]);

        return query.data;

    } catch (error) {
        logErrorToFile('locCom@insertLogs', error);
        return ['Error al consultar la tabla:', error.message]
    }
}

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
      logErrorToFile('locCom@insertLogs', err);
    });
}

// Exportar la función logError
module.exports = {
    logError
};
