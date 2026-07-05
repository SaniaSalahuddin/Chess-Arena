import express from 'express';
import { Chess } from 'chess.js';
import { Server } from 'socket.io';
import http from 'http';

const app = express();
const server = http.createServer(app);
const io = new Server(server);

let rooms = [];
let roomCounter = 1;

function createRoom() {
    const room = {
        id: `room-${roomCounter++}`,
        players: { white: null, black: null },
        names: { white: '', black: '' },
        chess: new Chess(),
        currentPlayer: 'w',
    };
    rooms.push(room);
    return room;
}

function findMatchRoom() {
    const waitingRoom = rooms.find(
        (room) =>
            (room.players.white && !room.players.black) ||
            (!room.players.white && room.players.black)
    );
    if (waitingRoom) return waitingRoom;

    const emptyRoom = rooms.find(
        (room) => !room.players.white && !room.players.black
    );
    if (emptyRoom) return emptyRoom;

    return null;
}

function assignColor(room, preferredColor) {
    const whiteFree = !room.players.white;
    const blackFree = !room.players.black;

    if (!whiteFree && !blackFree) return null;

    if (preferredColor === 'white') {
        if (whiteFree) return 'w';
        if (blackFree) return 'b';
    } else if (preferredColor === 'black') {
        if (blackFree) return 'b';
        if (whiteFree) return 'w';
    } else {
        if (whiteFree) return 'w';
        if (blackFree) return 'b';
    }

    return null;
}

function getPlayerNames(room) {
    return {
        white: room.names.white || 'Waiting...',
        black: room.names.black || 'Waiting...',
    };
}

function startGameIfReady(room) {
    if (room.players.white && room.players.black) {
        room.chess.reset();
        io.to(room.id).emit('gameStart');
        io.to(room.id).emit('updateBoard', room.chess.fen());
        return true;
    }
    return false;
}

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.get('/', (req, res) => {
    res.render('index', { title: 'Chess Game' });
});

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('joinGame', (player) => {
        const { name, color } = player;

        if (socket.room) {
            socket.leave(socket.room.id);
        }

        let room = findMatchRoom();
        if (!room) {
            room = createRoom();
        }

        const role = assignColor(room, color);
        if (!role) {
            room = createRoom();
            const retryRole = assignColor(room, color);
            if (!retryRole) {
                socket.emit('error', 'Could not join a game. Please try again.');
                return;
            }
            assignPlayerToRoom(socket, room, retryRole, name);
            return;
        }

        assignPlayerToRoom(socket, room, role, name);
    });

    function assignPlayerToRoom(socket, room, role, name) {
        socket.join(room.id);
        socket.room = room;

        if (role === 'w') {
            room.players.white = socket.id;
            room.names.white = name;
        } else {
            room.players.black = socket.id;
            room.names.black = name;
        }

        console.log(`${socket.id} joined ${room.id} as ${role === 'w' ? 'white' : 'black'}`);

        socket.emit('playerRole', role);
        io.to(room.id).emit('players', getPlayerNames(room));

        if (!startGameIfReady(room)) {
            socket.emit('waiting');
        }
    }

    socket.on('move', (move) => {
        const room = socket.room;
        if (!room) return;

        try {
            if (room.chess.turn() === 'w' && socket.id !== room.players.white) return;
            if (room.chess.turn() === 'b' && socket.id !== room.players.black) return;

            const result = room.chess.move(move);

            if (result) {
                room.currentPlayer = room.chess.turn();
                io.to(room.id).emit('move', move);
                io.to(room.id).emit('updateBoard', room.chess.fen());

                if (room.chess.isCheckmate()) {
                    const winnerName =
                        room.chess.turn() === 'w'
                            ? room.names.black
                            : room.names.white;
                    io.to(room.id).emit('gameOver', winnerName || 'Winner');
                } else if (room.chess.isDraw()) {
                    io.to(room.id).emit('gameOver', 'Draw');
                }
            } else {
                socket.emit('invalidMove');
            }
        } catch (err) {
            console.log('Error processing move:', err);
            socket.emit('error', 'An error occurred while processing your move.');
        }
    });

    socket.on('disconnect', () => {
        console.log('A user disconnected:', socket.id);

        const room = socket.room;
        if (!room) return;

        if (room.players.white === socket.id) {
            room.players.white = null;
            room.names.white = '';
            if (room.players.black) {
                io.to(room.players.black).emit('opponentLeft');
            }
        } else if (room.players.black === socket.id) {
            room.players.black = null;
            room.names.black = '';
            if (room.players.white) {
                io.to(room.players.white).emit('opponentLeft');
            }
        }

        io.to(room.id).emit('players', getPlayerNames(room));
        room.chess.reset();
        io.to(room.id).emit('updateBoard', room.chess.fen());

        socket.room = null;

        if (!room.players.white && !room.players.black) {
            rooms = rooms.filter((r) => r.id !== room.id);
        }
    });
});

server.listen(3000, () => {
    console.log('Server is listening on port 3000');
});
