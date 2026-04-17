import { getBotState } from '../../helper.js';
import { logError } from '../../log.js';
import { compareObj } from '../../helper.js';

// Middleware para comprar req bot y el bot state en la app
export const checkStateMiddleware = (req, res, next) => {
    if (!req.body.bot) {
        return next();
    }
   
    try {
        const state = getBotState(req.body.bot.table_bot_name);
        const areEqual = compareObj(state, req.body.bot);
        //return areEqual ? res.json(state) : next();
        if (!areEqual) {
            req.body.botState = state;
            return next();
        }
        return res.json(state);
    } catch (err) {
        logError('checkStateMiddleware', err)
    }

};