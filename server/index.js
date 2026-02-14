const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(helmet({
    contentSecurityPolicy: false,
}));
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Data structures for managing connections
const waitingUsers = new Map(); // Users waiting for random match
const activeConnections = new Map(); // Active peer connections
const chatRooms = new Map(); // Chat rooms
const userSockets = new Map(); // User ID to socket mapping

// Initialize default chat rooms
const defaultRooms = [
    { id: 'gaming-hub', name: 'Gaming Hub', description: 'Talk about your favorite games', users: [] },
    { id: 'music-lovers', name: 'Music Lovers', description: 'Share and discover music', users: [] },
    { id: 'tech-talk', name: 'Tech Talk', description: 'Discuss latest technology', users: [] },
    { id: 'study-group', name: 'Study Group', description: 'Learn together', users: [] },
    { id: 'sports-fans', name: 'Sports Fans', description: 'All things sports', users: [] },
    { id: 'art-design', name: 'Art & Design', description: 'Creative community', users: [] },
    { id: 'movie-night', name: 'Movie Night', description: 'Cinema enthusiasts', users: [] },
    { id: 'chill-lounge', name: 'Chill Lounge', description: 'Casual conversations', users: [] }
];

defaultRooms.forEach(room => {
    chatRooms.set(room.id, room);
});

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);
    
    socket.userId = uuidv4();
    userSockets.set(socket.userId, socket);

    // Send initial room data
    socket.emit('rooms-update', getRoomsData());

    // Handle random chat matching
    socket.on('find-random-match', () => {
        console.log('User looking for random match:', socket.id);
        
        // Check if there's a waiting user
        if (waitingUsers.size > 0) {
            // Get first waiting user
            const [waitingUserId, waitingSocket] = waitingUsers.entries().next().value;
            waitingUsers.delete(waitingUserId);
            
            // Create connection between users
            const roomId = `random-${uuidv4()}`;
            
            socket.join(roomId);
            waitingSocket.join(roomId);
            
            activeConnections.set(socket.userId, { partnerId: waitingUserId, roomId });
            activeConnections.set(waitingUserId, { partnerId: socket.userId, roomId });
            
            // Notify both users
            socket.emit('match-found', { roomId, partnerId: waitingUserId });
            waitingSocket.emit('match-found', { roomId, partnerId: socket.userId });
            
            console.log(`Match created: ${socket.id} <-> ${waitingSocket.id}`);
        } else {
            // Add to waiting list
            waitingUsers.set(socket.userId, socket);
            socket.emit('waiting-for-match');
            console.log('User added to waiting list:', socket.id);
        }
    });

    // Handle joining a chat room
    socket.on('join-room', (roomId) => {
        console.log(`User ${socket.id} joining room: ${roomId}`);
        
        const room = chatRooms.get(roomId);
        if (room) {
            socket.join(roomId);
            room.users.push({ socketId: socket.id, userId: socket.userId });
            socket.currentRoom = roomId;
            
            socket.emit('room-joined', { roomId, roomName: room.name });
            io.emit('rooms-update', getRoomsData());
            
            // Notify others in room
            socket.to(roomId).emit('user-joined', { userId: socket.userId });
            
            // Send list of users in room
            const usersInRoom = room.users.filter(u => u.socketId !== socket.id);
            socket.emit('room-users', usersInRoom);
        }
    });

    // Handle creating private room
    socket.on('create-private-room', (roomName) => {
        const roomId = `private-${uuidv4()}`;
        const newRoom = {
            id: roomId,
            name: roomName || 'Private Room',
            description: 'Private room',
            users: [{ socketId: socket.id, userId: socket.userId }],
            private: true
        };
        
        chatRooms.set(roomId, newRoom);
        socket.join(roomId);
        socket.currentRoom = roomId;
        
        socket.emit('private-room-created', { roomId, roomName: newRoom.name });
        console.log('Private room created:', roomId);
    });

    // WebRTC signaling
    socket.on('webrtc-offer', (data) => {
        console.log('Relaying offer from', socket.id, 'to', data.to);
        socket.to(data.to).emit('webrtc-offer', {
            offer: data.offer,
            from: socket.id
        });
    });

    socket.on('webrtc-answer', (data) => {
        console.log('Relaying answer from', socket.id, 'to', data.to);
        socket.to(data.to).emit('webrtc-answer', {
            answer: data.answer,
            from: socket.id
        });
    });

    socket.on('webrtc-ice-candidate', (data) => {
        console.log('Relaying ICE candidate from', socket.id, 'to', data.to);
        socket.to(data.to).emit('webrtc-ice-candidate', {
            candidate: data.candidate,
            from: socket.id
        });
    });

    // Chat messages
    socket.on('chat-message', (data) => {
        const { roomId, message } = data;
        console.log(`Message in ${roomId} from ${socket.id}:`, message);
        
        // Broadcast to room
        io.to(roomId).emit('chat-message', {
            userId: socket.userId,
            socketId: socket.id,
            message,
            timestamp: Date.now()
        });
    });

    // Handle next person in random chat
    socket.on('next-person', () => {
        const connection = activeConnections.get(socket.userId);
        if (connection) {
            const { partnerId, roomId } = connection;
            const partnerSocket = userSockets.get(partnerId);
            
            // Notify partner
            if (partnerSocket) {
                partnerSocket.emit('partner-left');
                partnerSocket.leave(roomId);
                activeConnections.delete(partnerId);
            }
            
            // Clean up current user
            socket.leave(roomId);
            activeConnections.delete(socket.userId);
        }
        
        // Find new match
        socket.emit('finding-next');
        setTimeout(() => {
            socket.emit('find-random-match');
        }, 500);
    });

    // Handle leaving room
    socket.on('leave-room', () => {
        handleUserLeave(socket);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
        handleUserLeave(socket);
        userSockets.delete(socket.userId);
    });
});

// Helper function to handle user leaving
function handleUserLeave(socket) {
    // Remove from waiting list
    waitingUsers.delete(socket.userId);
    
    // Handle active connection
    const connection = activeConnections.get(socket.userId);
    if (connection) {
        const { partnerId, roomId } = connection;
        const partnerSocket = userSockets.get(partnerId);
        
        if (partnerSocket) {
            partnerSocket.emit('partner-left');
            partnerSocket.leave(roomId);
            activeConnections.delete(partnerId);
        }
        
        socket.leave(roomId);
        activeConnections.delete(socket.userId);
    }
    
    // Handle room
    if (socket.currentRoom) {
        const room = chatRooms.get(socket.currentRoom);
        if (room) {
            room.users = room.users.filter(u => u.socketId !== socket.id);
            socket.to(socket.currentRoom).emit('user-left', { userId: socket.userId });
            io.emit('rooms-update', getRoomsData());
            
            // Delete private rooms when empty
            if (room.private && room.users.length === 0) {
                chatRooms.delete(socket.currentRoom);
            }
        }
        socket.leave(socket.currentRoom);
    }
}

// Helper function to get rooms data
function getRoomsData() {
    const rooms = [];
    chatRooms.forEach(room => {
        if (!room.private) {
            rooms.push({
                id: room.id,
                name: room.name,
                description: room.description,
                userCount: room.users.length
            });
        }
    });
    return rooms;
}

// API Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: Date.now() });
});

app.get('/api/stats', (req, res) => {
    res.json({
        activeConnections: activeConnections.size,
        waitingUsers: waitingUsers.size,
        totalRooms: chatRooms.size,
        connectedClients: io.engine.clientsCount
    });
});

// Serve frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════╗
║   ConnectLive Video Chat Server          ║
║   Server running on port ${PORT}           ║
║   http://localhost:${PORT}                 ║
╚═══════════════════════════════════════════╝
    `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, closing server...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});
