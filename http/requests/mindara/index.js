import { body, validationResult } from 'express-validator';

const activateRequest = [
    body('bot').notEmpty().withMessage('La propiedad "bot" es requerida'),
    body('isActivate')
        .isBoolean().withMessage('Debe ser un booleano')
        .notEmpty().withMessage('Requerido'),
        
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    }
];

const promptRequest = [
    body('bot').notEmpty().withMessage('La propiedad "bot" es requerida'),
    body('prompt').notEmpty().withMessage('La propiedad "prompt" es requerida'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    }
];

const initRequest = [
    body('bot').notEmpty().withMessage('La propiedad "bot" es requerida'),
    // body('prompt').notEmpty().withMessage('La propiedad "prompt" es requerida'),
    /* body('isActivate')
    .isBoolean().withMessage('Debe ser un booleano')
    .notEmpty().withMessage('Requerido'), */
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    }
];

export {
    activateRequest,
    promptRequest,
    initRequest
};