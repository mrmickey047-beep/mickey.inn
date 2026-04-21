const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
    let currentUser = null;

    socket.on('join', (username) => {
        currentUser = {
            id: socket.id,
            name: username
        };
        // We can broadcast that a user joined if we want
        socket.broadcast.emit('system message', `${username} joined the chat`);
        
        // Let the client know they successfully joined
        socket.emit('joined', currentUser);
    });

    socket.on('chat message', (msg) => {
        if (!currentUser) return;
        
        io.emit('chat message', {
            userId: socket.id,
            name: currentUser.name,
            text: msg
        });
    });

    socket.on('disconnect', () => {
        if (currentUser) {
            // Broadcast that the user left
            socket.broadcast.emit('system message', `${currentUser.name} left the chat`);
            
            // Broadcast event to trigger deletion of their messages on all clients
            io.emit('user disconnected', socket.id);
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});
