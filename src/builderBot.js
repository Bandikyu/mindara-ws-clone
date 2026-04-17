import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { createBot, createProvider, createFlow, addKeyword, utils, EVENTS } from '@builderbot/bot'
import { MemoryDB as Database } from '@builderbot/bot'
import { BaileysProvider as Provider } from '../BaileysProviderMindara.cjs'
import { logError, notify } from '../log.js'
import flowiseBot from './flowiseBot.js'
import { saveChat } from '../supa.js'
import { randomDelay, getBotState } from '../helper.js'
import dotenv from 'dotenv'
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const builderBotWS = async (botName, qrActive = false, botPORT) => {

    try{
        const adapterDB = new Database();
        const adapterFlow = createFlow([flowMindara]);

        const adapterProvider = createProvider(Provider, {
            name: botName, 
            start: qrActive, 
            port: botPORT
        })

        await initBot(adapterFlow, adapterProvider, adapterDB, botPORT)


    } catch(error) {
        logError('src/builderBot@builderBotWS', error)
    }
}

export const saveState = async (bot) => {

    const promptsDir = path.resolve(__dirname, `../bots/${bot.table_bot_name}`);
    const filePath = path.join(promptsDir, `state.json`);

    try {
        if (!fs.existsSync(promptsDir)) {
            fs.mkdirSync(promptsDir, { recursive: true });
        }

        const jsonString = JSON.stringify(bot, null, 2);

        fs.writeFileSync(filePath, jsonString);

    } catch (error) {
        logError('src/builderBot@saveState', error)
    }
}
    
/* FLOWS */

const flowMindara = addKeyword(EVENTS.WELCOME)
    .addAction(async (ctx, ctxFn) => {
        try {
            const botName = ctxFn?.provider?.globalVendorArgs?.name || 'prueba';
            const botState = getBotState(botName);
            if(botState.bot_activate && !botState.is_exceeded) {
                const flowiseJSON = await flowiseBot(ctx.body, ctx.from, botState);
                const result = await JSON.parse(flowiseJSON);
                const content = result.text;
                const saveChatPromise = saveChat(botState.table_bot_name, ctx.body, content, ctx.from, "whatsapp")
                await randomDelay(3);
                await saveChatPromise;
                await ctxFn.flowDynamic(`${content}`); //esta es la respuesta hacia whatsapp
            }
        } catch (error) {
            // await ctxFn.flowDynamic('ocurrio un error, intente mas tarde')
            logError('src/builderBot@flowMindara' , error);
        }
    });


const initBot = async (adapterFlow, adapterProvider, adapterDB, port) => { //leer sobre esto despues
    try{
        const { handleCtx, httpServer } = await createBot({
            flow: adapterFlow,
            provider: adapterProvider,
            database: adapterDB,
        })

        adapterProvider.server.post(
            '/v1/messages',
            handleCtx(async (bot, req, res) => {
                const { number, message, urlMedia } = req.body
                await bot.sendMessage(number, message, { media: urlMedia ?? null })
                return res.end('sended')
            })
        )

        adapterProvider.server.post(
            '/v1/register',
            handleCtx(async (bot, req, res) => {
                const { number, name } = req.body
                await adapterProvider.logout();
                await bot.dispatch('REGISTER_FLOW', { from: number, name })
                return res.end('trigger')
            })
        )

        adapterProvider.server.post(
            '/v1/samples',
            handleCtx(async (bot, req, res) => {
                const { number, name } = req.body
                await bot.dispatch('SAMPLES', { from: number, name })
                return res.end('trigger')
            })
        )

        adapterProvider.server.post(
            '/v1/blacklist',
            handleCtx(async (bot, req, res) => {
                const { number, intent } = req.body
                if (intent === 'remove') bot.blacklist.remove(number)
                if (intent === 'add') bot.blacklist.add(number)

                res.writeHead(200, { 'Content-Type': 'application/json' })
                return res.end(JSON.stringify({ status: 'ok', number, intent }))
            })
        )

        httpServer(+port)
    } catch(error) {
        logError('src/builderBot@initBot', error)
    }

}