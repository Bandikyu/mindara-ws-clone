import fs from 'fs-extra';
import { logError, notify } from '../log.js'
import { builderBotWS } from './builderBot.js'
import dotenv from 'dotenv'
dotenv.config();

(async () => {
	try {
		// process.argv[2] serian los parametros cuando ejecutamos este archivo 
		// en este caso seria/necesita una ruta<string> al ./bots/<bot>/state.json
		const filePath = process.argv[2];

        const data = await fs.readFile(filePath, 'utf8');

        const bot = JSON.parse(data);

		await builderBotWS(bot.table_bot_name, true, bot.id + 10000)

	} catch (err) {
		// logError('src/upBotsScript')
	}

	return null;
})();
