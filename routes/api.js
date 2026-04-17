import MindaraController from '../http/controllers/MindaraController.js';
// import { checkStateMiddleware } from '../http/middleware/checkStateMiddleware.js'
import { initRequest } from '../http/requests/mindara/index.js';
import express from 'express';
const whatsapp = express.Router();
const welcome = express.Router();
const app = express();
const port = 3002;

// Middleware para analizar solicitudes JSON
app.use(express.json());

// Middleware para analizar solicitudes de formularios (application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true }));

// app.use(checkStateMiddleware);

app.use('/whatsapp', whatsapp);
	whatsapp.post('/init', initRequest, MindaraController.init);
	whatsapp.put('/update', initRequest, MindaraController.update);
	whatsapp.delete('/remove', initRequest, MindaraController.remove);

app.use('/welcome', welcome);
	welcome.get('/', (req, res) => {
		res.json({saludo:'Buenas'})
	});

app.listen(port, () => {
	console.log(`Whatsapp-api escuchando en http://localhost:${port}`);
});