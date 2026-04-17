import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { logError } from './log.js';
import net from 'net';
import assert from 'assert';
import { exec } from 'child_process';
import 'dotenv/config'


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// delay random en segundos
function randomDelay(max_delay) {
    const ms = Math.floor(Math.random() * ((max_delay * 1000)))
    return new Promise(resolve => setTimeout(resolve, ms));
}

function delay(s) {
    return new Promise(resolve => setTimeout(resolve, s*1000));
}

function editOrCreateFile(filePath, content) {
    try {
        const absolutePath = path.resolve(filePath);
      
        const dirPath = path.dirname(absolutePath);
      
        if (!fs.existsSync(dirPath)) {
          fs.mkdirSync(dirPath, { recursive: true });
        }
      
        fs.writeFileSync(absolutePath, String(content), 'utf8');
    } catch(error) {
        logError('helper@editOrCreateFile', error)
    }
}

/* function savePrompt(name, prompt) {
    const promptsDir = path.join(__dirname, 'prompts');
    const filePath = path.join(promptsDir, `${name}.json`);

    try {
        if (!fs.existsSync(promptsDir)) {
            fs.mkdirSync(promptsDir, { recursive: true });
        }

        const data = {
            prompt: prompt
        };

        const jsonString = JSON.stringify(data, null, 2);

        fs.writeFileSync(filePath, jsonString);

        console.log(`Prompt for ${name} has been saved.`);
    } catch (err) {
        console.error('helper@savePrompt', err);
    }
} */

/* function getPromptByName(name) {
    const promptsDir = path.join(__dirname, 'prompts');
    const filePath = path.join(promptsDir, `${name}.json`);

    try {
        const fileContent = fs.readFileSync(filePath, 'utf8');
        const data = JSON.parse(fileContent);

        return data.prompt;
    } catch (err) {
        if (err.code === 'ENOENT') {
            console.log(`Prompt for ${name} does not exist.`);
            return null;
        } else {
            console.error('helper@getPromptByName->Error reading or parsing JSON:', err);
            return null;
        }
    }
} */
function getBotState(name) {
    const filePath = path.join(__dirname, `/bots/${name}`, `state.json`);

    try {
        const fileContent = fs.readFileSync(filePath, 'utf8');
        const bot = JSON.parse(fileContent);
        
        return bot;
    } catch (err) {
        if (err.code === 'ENOENT') {
            logError(`helper@getBotState: El bot ${name} no tiene estado whatsapp-mindara`, err);
            return null;
        } else {
            logError('helper@getBotState', err);
            throw err;
        }
    }
}
/* function updateBotProperty(botName, propertyName, propertyValue) {
    const filePath = path.join(__dirname, 'bots',`${botName}`, `state.json`);

    try {
        const fileContent = fs.readFileSync(filePath, 'utf8');
        const bot = JSON.parse(fileContent);

        bot[propertyName] = propertyValue;

        fs.writeFileSync(filePath, JSON.stringify(bot, null, 2));

        return bot;
    } catch (err) {
        if (err.code === 'ENOENT') {
            logError(`helper@updateBotProperty: El bot ${botName} no tiene estado whatsapp-mindara`, err);
            return null;
        } else {
            logError('helper@updateBotProperty', err);
            throw err;
        }
    }
} */

function cleanBotState(botName) {
    const filePath = path.join(__dirname, 'bots', `${botName}`, 'state.json');

    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    } catch (err) {
        logError(err)
        throw err;
    }
}

// Función para verificar si un puerto está libre
function isPortInUse(port) {
    return new Promise((resolve, reject) => {
        const server = net.createServer();

        server.once('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                resolve(true); // El puerto está en uso
            } else {
                reject(err); // Otro error
            }
        });

        server.once('listening', () => {
            server.close();
            resolve(false); // El puerto no está en uso
        });

        server.listen(port);
    });
}

// Uso el metodo deepStrictEqual nativo, cuando los objetos son distintos genera error
function compareObj (ob1, ob2) {
    try {
        assert.deepStrictEqual(ob1, ob2);
        return true;
    } catch (error) {
        return false;
    }
}

/* async function saveBotActivation(name, isActive) {
    const dirPath = path.join(__dirname, 'bot_activate');
    const filePath = path.join(dirPath, `${name}.json`);

    try {
        await fs.mkdir(dirPath, { recursive: true });

        const data = {
            bot_activate: isActive
        };

        const jsonString = JSON.stringify(data, null, 2);

        await fs.writeFile(filePath, jsonString);

    } catch (err) {
        logError('helper@saveBotActivation', err);
    }
} */

/* function getBotActivation(name) {
    const filePath = path.join(__dirname, 'bot_activate', `${name}.json`);

    try {
        const fileContent = fs.readFileSync(filePath, 'utf8');
        const data = JSON.parse(fileContent);

        return data.bot_activate;
    } catch (err) {
        if (err.code === 'ENOENT') {
            logError(`helper@getBotActivation: El bot ${name} no tiene estado whatsapp-mindara`, err);
            return null;
        } else {
            logError('helper@getBotActivation', err);
            throw err;
        }
    }
} */

async function cleanPort(port) {
    const execPromise = (command) => {
        return new Promise((resolve, reject) => {
            exec(command, (err, stdout, stderr) => {
                if (err) {
                    reject(`Error al ejecutar el comando: ${err}`);
                    logError('helper@cleanPort', err);
                } else {
                    resolve(stdout);
                }
            });
        });
    };

    try {
        //   const port = 3090;
        const getPIDCommand = `sudo ss -ltnp | grep :${port}`;

        const resultado = await execPromise(getPIDCommand);
        console.log(`Resultado: ${resultado}`);

        let pidMatch = resultado.match(/pid=(\d+)/);
        let PID;

        if (pidMatch) {
            PID = pidMatch[1];

            const killProcessCommand = `sudo kill -9 ${PID}`;

            const killResult = await execPromise(killProcessCommand);
            console.log(`Resultado kill: ${killResult}`);
        } else {
            throw new Error("No se encontró el PID.")
        }
    } catch (err) {
        logError('helper@cleanPort', err);
        console.error(err);
    }
}

async function botLogout(port) {
    try {
        const requestOptions = {
            method: "POST",
            redirect: "follow"
        };
        await fetch(`${process.env.API_URL}:${port}/v1/register`, requestOptions);
        /* const reqJSON = await request.json();
        console.log(reqJSON) */
    } catch (err) {
        logError('helper@botLogout', err);
    }
}


/* (async () => {
    let test = await botLogout(10012);
    console.log("test helper.js", test)
})(); */

export {
    randomDelay,
    delay,
    // savePrompt,
    // getPromptByName,
    // saveBotActivation,
    // getBotActivation,
    // updateBotProperty,
    getBotState,
    editOrCreateFile,
    cleanBotState,
    isPortInUse,
    compareObj,
    cleanPort,
    botLogout
}
