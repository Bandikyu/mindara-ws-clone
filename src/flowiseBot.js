import { logError } from '../log.js';
import dotenv from 'dotenv';
dotenv.config();
const url = process.env.URL_API_MINDARA;

export default async function flowiseBot(question, session, bot) {

    const defaultResponsePrompt = "I want you to act as a document that I am having a conversation with. Your name is 'AI Assistant'. Using the provided context, answer the user's question to the best of your ability using the resources provided.\nIf there is nothing in the context relevant to the question at hand, just say 'Hmm, I'm not sure' and stop after that. Refuse to answer any question not about the info. Never break character.\n------------\n{context}\n------------\nREMEMBER: If there is no relevant information within the context, just say 'Hmm, I'm not sure'. Don't try to make up an answer. Never break character."
    const defaultRephrasePrompt = "Given the following conversation and a follow up question, rephrase the follow up question to be a standalone question.\n\nChat History:\n{chat_history}\nFollow Up Input: {question}\nStandalone Question:"

    const myHeaders = {
        "Content-Type": "application/json"
    };

    const raw = JSON.stringify({
        "question": question,
        "overrideConfig": {
            "responsePrompt": `${bot.prompt}\n{context}` || defaultResponsePrompt,
            "rephrasePrompt": '',
            // "rephrasePrompt": `${rephrasePrompt}\n{chat_history}\n{question}` || defaultRephrasePrompt,
            "tableName": `bot_${bot.table_bot_name}_training_table`,
            "queryName": `${bot.table_bot_name}_match_documents`,
            "sessionId": `whatsapp:${session}` //es el numero de telefono del cliente
        }
    });

    const requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: raw,
        redirect: "follow"
    };

    try {
        const response = await fetch(`${url}prediction/1e3435d8-5228-43af-9fba-1013fff6c7f5`, requestOptions);
        if (!response.ok) {
            throw new Error(`flowiseApi: ${await response.text()}`);
        }
        const result = await response.json();

        return JSON.stringify(result);
    } catch (error) {
        logError('flowiseBot', error);
        // return JSON.stringify(error);
    }
}

/* (async () => {
    const test = await flowiseBot("buenas", "sesionadad", "prueba", "sos un bot super amistoso");
    console.log("test flowiseBot.js", test)
})(); */