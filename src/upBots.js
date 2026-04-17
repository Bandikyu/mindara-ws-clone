import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { logError, notify } from '../log.js'
import { getBotState } from '../helper.js'
import { builderBotWS } from '../src/builderBot.js'
import dotenv from 'dotenv'
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

(async () => {
	try {
		const botsDir = path.resolve(__dirname, '../bots');
		const reposWithCreds = [];
		const reposWithoutCreds = [];

		if (!fs.existsSync(botsDir)) {
			console.error('El directorio ./bots no existe.');
			return reposWithCreds;
		}

		const repos = fs.readdirSync(botsDir, { withFileTypes: true }).filter(dirent => dirent.isDirectory());

		repos.forEach(repo => {
			const credsPath = path.join(botsDir, repo.name, 'sessions', 'creds.json');

			// Verifica si creds.json existe en la ruta especificada
			if (fs.existsSync(credsPath)) {
				reposWithCreds.push(repo.name);
			} else {
				reposWithoutCreds.push(repo.name);
			}
		});

		for (let repo of reposWithCreds) {
			const { table_bot_name, id } = getBotState(repo);
			await builderBotWS(table_bot_name, true, id + 10000)
		}

		console.log(`app up for: ${reposWithCreds}`)
	} catch (err) {
		logError('src/upBots')
	}

	return null;
})();
