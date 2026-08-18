import http from 'http';
import { createBot } from './bot.js';

const bot = createBot();

bot.launch().then(() => {
	console.log('Bot muvaffaqiyatli ishga tushdi');
});

const PORT = process.env.PORT || 3000;
const server = http.createServer((req, res) => {
	res.writeHead(200, { 'Content-Type': 'text/plain' });
	res.end('Bot is running...');
});

server.listen(PORT, () => {
	console.log(`Server ${PORT}-portda tinglanmoqda`);
});

const gracefulShutdown = (signal: NodeJS.Signals) => {
	console.log(`${signal} signali olindi. Bot to‘xtatilmoqda...`);
	bot.stop(signal);
	server.close(() => {
		process.exit(0);
	});
};

process.once('SIGINT', () => gracefulShutdown('SIGINT'));
process.once('SIGTERM', () => gracefulShutdown('SIGTERM'));