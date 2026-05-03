import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import { createServer } from 'node:http';
import dotenv from 'dotenv';
import { setupLiveSockets } from './modules/live.ws.js';
import { validateSocketToken } from './modules/auth.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
    }
});

io.use(async (socket, next) => {
    const token = socket.handshake.auth.token;
    try {
        const user = await validateSocketToken(token);
        socket.user = user;
        next();
    } catch (err) {
        next(new Error('Authentication error: ' + err.message));
    }
});

setupLiveSockets(io);

app.get('/', (req, res) => {
    res.send('Lively Backend is running!');
});

server.listen(5000, async () => {
    console.log('Server running at http://localhost:5000');
});
