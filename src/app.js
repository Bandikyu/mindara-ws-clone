import { createBot, createProvider, createFlow, addKeyword, utils, EVENTS } from '@builderbot/bot'
import { MemoryDB as Database } from '@builderbot/bot'
import { BaileysProvider as Provider } from '../BaileysProviderMindara.cjs'
import { logError, notify } from '../log.js'
import flowiseBot from './flowiseBot.js'
import { getConnectedBots, subscribeToSupabaseChanges, getInitPrompts, saveChat } from '../supa.js'
import { randomDelay, getBotState } from '../helper.js'
import dotenv from 'dotenv'
dotenv.config();

let botPORT = 10000;
const IS_CONNECTED = process.env.IS_CONNECTED;

const main = async (botName, qrActive = false) => {

    try{
        const adapterDB = new Database();
        const adapterFlow = createFlow([flowMindara]);

        const adapterProvider = createProvider(Provider, {
            name: botName, 
            start: qrActive, 
            port: botPORT
        })

        await initBot(adapterFlow, adapterProvider, adapterDB)

    } catch(error) {
        logError('app@main', error)
    }
}
    

/* FLOWS */

const flowMindara = addKeyword(EVENTS.WELCOME)
    .addAction(async (ctx, ctxFn) => {
        try {
            const botName = ctxFn?.provider?.globalVendorArgs?.name || 'prueba';
            const botState = getBotState(botName);
            // const prompt = getPromptByName(bot) || notify([bot], 'No tiene prompt');
            // let botIsActive = getBotActivation(bot); //probar con const en tiempo de ejecucion en base a esto cambiamos promp o botstate

            const flowiseJSON = await flowiseBot(ctx.body, ctx.from, botState);
            const result = await JSON.parse(flowiseJSON);
            const content = result.text;
            const saveChatPromise = saveChat(botState.table_bot_name, ctx.body, content, ctx.from, "whatsapp")
            await randomDelay(3);
            await saveChatPromise;
            await ctxFn.flowDynamic(`${content}`); //esta es la respuesta hacia whatsapp

        } catch (error) {
            // await ctxFn.flowDynamic('ocurrio un error, intente mas tarde')
            logError('app@flowMindara' , error);
        }
    });


main('b33ehooidrbivvnyw0dlj24ume0uilqw', true)


async function initBot(adapterFlow, adapterProvider, adapterDB) { //leer sobre esto despues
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

        httpServer(+botPORT)
        botPORT++
    } catch(error) {
        logError('app@initBot', error)
        botPORT++
    }

}