// Main Application
const app = {
    socket: null,
    localStream: null,
    remoteStream: null,
    peerConnection: null,
    currentRoom: null,
    partnerId: null,
    isMuted: false,
    isCameraOff: false,
    isRandomChat: false,

    // ICE servers configuration
    iceServers: {
        iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
            { urls: 'stun:stun2.l.google.com:19302' }
        ]
    },

    // Initialize application
    init() {
        this.setupSocketConnection();
        this.setupEventListeners();
        console.log('Application initialized');
    },

    // Setup Socket.io connection
    setupSocketConnection() {
        this.socket = io();

        this.socket.on('connect', () => {
            console.log('Connected to server');
            this.showNotification('Connected', 'Connected to server successfully');
        });

        this.socket.on('disconnect', () => {
            console.log('Disconnected from server');
            this.showNotification('Disconnected', 'Connection lost');
        });

        // Room updates
        this.socket.on('rooms-update', (rooms) => {
            this.updateRoomsList(rooms);
        });

        // Random match events
        this.socket.on('waiting-for-match', () => {
            this.updateStatus('Searching for a partner...', 'waiting');
        });

        this.socket.on('match-found', async (data) => {
            console.log('Match found:', data);
            this.currentRoom = data.roomId;
            this.partnerId = data.partnerId;
            this.updateStatus('Match found! Connecting...', 'waiting');
            
            // Create peer connection and send offer
            await this.createPeerConnection();
            await this.createOffer();
        });

        this.socket.on('partner-left', () => {
            this.showNotification('Partner Left', 'Your partner has left the chat');
            this.closeConnection();
            this.updateStatus('Partner disconnected', 'disconnected');
            
            if (this.isRandomChat) {
                setTimeout(() => {
                    this.showNotification('Finding new partner...', 'Searching...');
                    this.socket.emit('find-random-match');
                }, 2000);
            }
        });

        // Room events
        this.socket.on('room-joined', (data) => {
            console.log('Joined room:', data);
            this.currentRoom = data.roomId;
            this.updateStatus(`Connected to ${data.roomName}`, 'connected');
        });

        this.socket.on('user-joined', (data) => {
            console.log('User joined room:', data);
            this.showNotification('New User', 'Someone joined the room');
        });

        this.socket.on('user-left', (data) => {
            console.log('User left room:', data);
        });

        this.socket.on('room-users', async (users) => {
            console.log('Users in room:', users);
            // In a multi-user room, establish connections with all users
            // For simplicity, we'll connect to the first user
            if (users.length > 0) {
                this.partnerId = users[0].socketId;
                await this.createPeerConnection();
                await this.createOffer();
            }
        });

        // WebRTC signaling
        this.socket.on('webrtc-offer', async (data) => {
            console.log('Received offer from:', data.from);
            this.partnerId = data.from;
            await this.createPeerConnection();
            await this.handleOffer(data.offer);
        });

        this.socket.on('webrtc-answer', async (data) => {
            console.log('Received answer from:', data.from);
            await this.handleAnswer(data.answer);
        });

        this.socket.on('webrtc-ice-candidate', async (data) => {
            console.log('Received ICE candidate from:', data.from);
            await this.handleIceCandidate(data.candidate);
        });

        // Chat messages
        this.socket.on('chat-message', (data) => {
            const sender = data.socketId === this.socket.id ? 'You' : 'Partner';
            this.addMessage(sender, data.message);
        });

        // Private room
        this.socket.on('private-room-created', (data) => {
            this.currentRoom = data.roomId;
            const url = `${window.location.origin}?room=${data.roomId}`;
            this.showNotification('Room Created!', `Share this link: ${url}`);
            this.updateStatus('Waiting for others to join...', 'waiting');
        });

        this.socket.on('finding-next', () => {
            this.updateStatus('Finding next person...', 'waiting');
        });
    },

    // WebRTC Peer Connection
    async createPeerConnection() {
        try {
            this.peerConnection = new RTCPeerConnection(this.iceServers);

            // Add local tracks to peer connection
            if (this.localStream) {
                this.localStream.getTracks().forEach(track => {
                    this.peerConnection.addTrack(track, this.localStream);
                });
            }

            // Handle incoming tracks
            this.peerConnection.ontrack = (event) => {
                console.log('Received remote track');
                if (event.streams && event.streams[0]) {
                    document.getElementById('remote-video').srcObject = event.streams[0];
                    this.remoteStream = event.streams[0];
                    this.updateStatus('Connected', 'connected');
                }
            };

            // Handle ICE candidates
            this.peerConnection.onicecandidate = (event) => {
                if (event.candidate) {
                    console.log('Sending ICE candidate');
                    this.socket.emit('webrtc-ice-candidate', {
                        candidate: event.candidate,
                        to: this.partnerId
                    });
                }
            };

            // Connection state changes
            this.peerConnection.onconnectionstatechange = () => {
                console.log('Connection state:', this.peerConnection.connectionState);
                if (this.peerConnection.connectionState === 'connected') {
                    this.updateStatus('Connected', 'connected');
                } else if (this.peerConnection.connectionState === 'disconnected') {
                    this.updateStatus('Disconnected', 'disconnected');
                } else if (this.peerConnection.connectionState === 'failed') {
                    this.updateStatus('Connection failed', 'disconnected');
                    this.closeConnection();
                }
            };

            console.log('Peer connection created');
        } catch (error) {
            console.error('Error creating peer connection:', error);
            this.showNotification('Error', 'Failed to create connection');
        }
    },

    async createOffer() {
        try {
            const offer = await this.peerConnection.createOffer();
            await this.peerConnection.setLocalDescription(offer);
            
            this.socket.emit('webrtc-offer', {
                offer: offer,
                to: this.partnerId
            });
            
            console.log('Offer sent');
        } catch (error) {
            console.error('Error creating offer:', error);
        }
    },

    async handleOffer(offer) {
        try {
            await this.peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
            const answer = await this.peerConnection.createAnswer();
            await this.peerConnection.setLocalDescription(answer);
            
            this.socket.emit('webrtc-answer', {
                answer: answer,
                to: this.partnerId
            });
            
            console.log('Answer sent');
        } catch (error) {
            console.error('Error handling offer:', error);
        }
    },

    async handleAnswer(answer) {
        try {
            await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
            console.log('Answer handled');
        } catch (error) {
            console.error('Error handling answer:', error);
        }
    },

    async handleIceCandidate(candidate) {
        try {
            await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
            console.log('ICE candidate added');
        } catch (error) {
            console.error('Error adding ICE candidate:', error);
        }
    },

    // Media handling
    async startLocalStream() {
        try {
            this.localStream = await navigator.mediaDevices.getUserMedia({
                video: { width: 1280, height: 720 },
                audio: true
            });

            document.getElementById('local-video').srcObject = this.localStream;
            console.log('Local stream started');
            return true;
        } catch (error) {
            console.error('Error accessing media devices:', error);
            this.showNotification('Error', 'Could not access camera/microphone');
            return false;
        }
    },

    stopLocalStream() {
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => track.stop());
            this.localStream = null;
        }
        document.getElementById('local-video').srcObject = null;
        document.getElementById('remote-video').srcObject = null;
    },

    closeConnection() {
        if (this.peerConnection) {
            this.peerConnection.close();
            this.peerConnection = null;
        }
        if (this.remoteStream) {
            this.remoteStream.getTracks().forEach(track => track.stop());
            this.remoteStream = null;
        }
        document.getElementById('remote-video').srcObject = null;
    },

    // UI Navigation
    showHome() {
        this.leaveCall();
        document.getElementById('home').style.display = 'grid';
        document.getElementById('rooms-list').classList.add('hidden');
        document.getElementById('video-interface').classList.remove('active');
        document.getElementById('stats-display').classList.add('hidden');
        this.isRandomChat = false;
    },

    showRooms() {
        document.getElementById('home').style.display = 'none';
        document.getElementById('rooms-list').classList.remove('hidden');
        document.getElementById('video-interface').classList.remove('active');
        document.getElementById('stats-display').classList.add('hidden');
    },

    showVideoInterface() {
        document.getElementById('home').style.display = 'none';
        document.getElementById('rooms-list').classList.add('hidden');
        document.getElementById('video-interface').classList.add('active');
        document.getElementById('stats-display').classList.add('hidden');
    },

    async showStats() {
        try {
            const response = await fetch('/api/stats');
            const stats = await response.json();
            
            document.getElementById('stat-active').textContent = stats.activeConnections;
            document.getElementById('stat-waiting').textContent = stats.waitingUsers;
            document.getElementById('stat-rooms').textContent = stats.totalRooms;
            document.getElementById('stat-clients').textContent = stats.connectedClients;
            
            document.getElementById('home').style.display = 'none';
            document.getElementById('rooms-list').classList.add('hidden');
            document.getElementById('video-interface').classList.remove('active');
            document.getElementById('stats-display').classList.remove('hidden');
        } catch (error) {
            console.error('Error fetching stats:', error);
            this.showNotification('Error', 'Could not fetch statistics');
        }
    },

    // Chat functionality
    async startRandomChat() {
        this.isRandomChat = true;
        const started = await this.startLocalStream();
        if (started) {
            this.showVideoInterface();
            this.updateStatus('Searching for a partner...', 'waiting');
            this.socket.emit('find-random-match');
            
            // Show next button for random chat
            document.getElementById('next-btn').style.display = 'flex';
        }
    },

    async joinRoom(roomId) {
        const started = await this.startLocalStream();
        if (started) {
            this.showVideoInterface();
            this.socket.emit('join-room', roomId);
            
            // Hide next button for room chat
            document.getElementById('next-btn').style.display = 'none';
        }
    },

    async createPrivateRoom() {
        const roomName = prompt('Enter room name (optional):') || 'Private Room';
        const started = await this.startLocalStream();
        if (started) {
            this.showVideoInterface();
            this.socket.emit('create-private-room', roomName);
            
            // Hide next button for private room
            document.getElementById('next-btn').style.display = 'none';
        }
    },

    leaveCall() {
        this.closeConnection();
        this.stopLocalStream();
        
        if (this.currentRoom) {
            this.socket.emit('leave-room');
            this.currentRoom = null;
        }
        
        this.partnerId = null;
        this.isRandomChat = false;
        this.showHome();
    },

    nextPerson() {
        if (!this.isRandomChat) return;
        
        this.closeConnection();
        document.getElementById('remote-video').srcObject = null;
        this.socket.emit('next-person');
    },

    // Controls
    toggleMic() {
        if (!this.localStream) return;
        
        const audioTrack = this.localStream.getAudioTracks()[0];
        if (audioTrack) {
            audioTrack.enabled = !audioTrack.enabled;
            this.isMuted = !audioTrack.enabled;
            document.getElementById('mic-btn').classList.toggle('muted', this.isMuted);
            document.getElementById('mic-btn').textContent = this.isMuted ? '🔇' : '🎤';
        }
    },

    toggleCamera() {
        if (!this.localStream) return;
        
        const videoTrack = this.localStream.getVideoTracks()[0];
        if (videoTrack) {
            videoTrack.enabled = !videoTrack.enabled;
            this.isCameraOff = !videoTrack.enabled;
            document.getElementById('camera-btn').classList.toggle('muted', this.isCameraOff);
            document.getElementById('camera-btn').textContent = this.isCameraOff ? '📹❌' : '📹';
        }
    },

    // Chat
    toggleChat() {
        document.getElementById('chat-sidebar').classList.toggle('active');
    },

    sendMessage() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        
        if (message && this.currentRoom) {
            this.socket.emit('chat-message', {
                roomId: this.currentRoom,
                message: message
            });
            input.value = '';
        }
    },

    handleChatKeypress(event) {
        if (event.key === 'Enter') {
            this.sendMessage();
        }
    },

    addMessage(sender, text) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message';
        messageDiv.innerHTML = `
            <div class="message-sender">${this.escapeHtml(sender)}</div>
            <div class="message-text">${this.escapeHtml(text)}</div>
        `;
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    // UI Updates
    updateStatus(text, state) {
        const statusText = document.getElementById('status-text');
        const statusDot = document.querySelector('.status-dot');
        
        statusText.textContent = text;
        statusDot.className = 'status-dot ' + state;
    },

    updateRoomsList(rooms) {
        const container = document.getElementById('rooms-container');
        if (!container) return;
        
        container.innerHTML = rooms.map(room => `
            <div class="room-card" onclick="app.joinRoom('${room.id}')">
                <div class="room-info">
                    <div class="room-name">${room.name}</div>
                    <div class="room-count">
                        👥 ${room.userCount}
                    </div>
                </div>
                <div class="room-description">${room.description}</div>
            </div>
        `).join('');
    },

    showNotification(title, text) {
        const notification = document.getElementById('notification');
        document.querySelector('.notification-title').textContent = title;
        document.getElementById('notification-text').textContent = text;
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 4000);
    },

    setupEventListeners() {
        // Handle URL parameters for direct room join
        const urlParams = new URLSearchParams(window.location.search);
        const roomId = urlParams.get('room');
        if (roomId) {
            setTimeout(() => {
                this.joinRoom(roomId);
            }, 1000);
        }
    }
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});

// Prevent accidental page refresh during call
window.addEventListener('beforeunload', (e) => {
    if (app.currentRoom) {
        e.preventDefault();
        e.returnValue = '';
    }
});
