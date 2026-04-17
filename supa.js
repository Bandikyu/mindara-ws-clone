import { createClient } from '@supabase/supabase-js';
// const { logError } = require('./log');
import { logErrorToFile } from './errorHandler.js';

import dotenv from 'dotenv';
dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;
const IS_CONNECTED = process.env.IS_CONNECTED;
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

//Tengo que cambiar todo esto y usar los servicios de mindara

async function updateQR(botName, qr) {
    try {
        if(qr === null || qr === IS_CONNECTED) {
            const query = await supabase
                .from('socials')
                .update({
                    'access_token': qr,
                    'page_token': null,
                })
                .eq('bot', botName)
                .eq('provider', 'WhatsApp');
            return query.data;
        }
        const query = await supabase
            .from('socials')
            .update({
                'page_token': qr,
            })
            .eq('bot', botName)
            .eq('provider', 'WhatsApp');
        return query.data;
    } catch (error) {
        logErrorToFile('supa@updateQR', error);
        return ['Error al consultar la tabla:', error.message]
    }
}

async function getConnectedBots() {
    try {
        const query = await supabase
            .from('bots')
            .select(`table_bot_name , qr_active, bot_activate`)
            .eq('qr', IS_CONNECTED)
        return query.data;

    } catch (error) {
        logErrorToFile('supa@getConnectedBots', error);
        return ['Error al consultar la tabla:', error.message]
    }
}

function subscribeToSupabaseChanges(event, channelName, schema, table, filter, callback) {
    try {
        supabase.channel(channelName).on('postgres_changes', {
            event: event, // Listen events (INSERT, UPDATE, DELETE)
            schema: schema, // Listen schemas
            table: table, // Listen specify table
            filter: filter // Optional filter
        }, (payload) => {
            callback(payload);
        }).subscribe();
    } catch (error) {
        logErrorToFile('supa@subscribeToSupabaseChanges', error);
        return ['Error al consultar la tabla:', error.message]
    }
}

async function getInitPrompts() {
    try {
        const query = await supabase
            .from('bots')
            .select(`table_bot_name , prompt`)
            .neq('prompt', null)
        return query.data;

    } catch (error) {
        logErrorToFile('supa@getInitPrompts', error);
        return ['Error al consultar la tabla:', error.message]
    }
}

async function saveChat(bot, question, response, session, channel) {
    try {
        const query = await supabase
            .from(`bot_${bot}_record_table`)
            .insert({
                "question": question,
                "response": response,
                "session": session,
                "channel": channel
            })
        return query.data;

    } catch (error) {
        logErrorToFile('supa@saveChat', error);
        return ['Error al consultar la tabla:', error.message]
    }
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
        logErrorToFile('supa@insertLogs', error);
        return ['Error al consultar la tabla:', error.message]
    }
}
/* (async () => {
    const test = await updateQR("mindara", IS_CONNECTED);
    console.log("test supa.js", test)
})(); */

export {
    updateQR,
    getConnectedBots,
    subscribeToSupabaseChanges,
    getInitPrompts,
    saveChat,
    insertLogs
};