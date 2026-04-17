import { isPortInUse, botLogout } from '../../helper.js';
import { logError } from '../../log.js';
import { builderBotWS, saveState } from '../../src/builderBot.js';
// import { exec } from 'child_process';
// import path from 'path';
// import { fileURLToPath } from 'url';
// import { spawn } from 'child_process';

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

class MindaraController {
    constructor() {

    }
    
    async init(req, res) {
        const { bot } = req.body;
        const port = bot.id + 10000;
        const botName = bot.table_bot_name;
        try {
            await saveState(bot)
            const portInUse = await isPortInUse(port);
            if (!portInUse) {
                await builderBotWS(botName, true, port);
                return res.json(req.body);
            }
            return res.status(400).json({ error: `El puerto ${port} está en uso.` });
        } catch(err) {
            logError('MindaraController@init', err);
            return res.json(err);
        }
    }

    async update(req, res) {
        const { bot } = req.body;
        try {
            await saveState(bot)
            return res.json(req.body);
        } catch(err) {
            logError('MindaraController@update', err);
            return res.json(err);
        }
    }
    
    async remove(req, res) {
        const { bot } = req.body;
        const port = bot.id + 10000;
        const botName = bot.table_bot_name;
        try {
            const portInUse = await isPortInUse(port);
            if (portInUse) {
                await botLogout(port)
                return res.json(req.body);
            }
            return res.status(400).json({ error: `El puerto ${port} para el bot ${botName} no está en uso.` });
        } catch(err) {
            logError('MindaraController@remove', err);
            return res.json(err);
        }
    }
}

export default new MindaraController();
