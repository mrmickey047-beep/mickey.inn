const socket = io();

const joinOverlay = document.getElementById('join-overlay');
const joinForm = document.getElementById('join-form');
const usernameInput = document.getElementById('username-input');
const chatContainer = document.getElementById('chat-container');
const displayName = document.getElementById('display-name');
const chatForm = document.getElementById('chat-form');
const messageInput = document.getElementById('message-input');
const messagesList = document.getElementById('messages');

let myId = null;

// Handle joining the chat
joinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = usernameInput.value.trim();
    if (username) {
        socket.emit('join', username);
    }
});

// Handle successful join
socket.on('joined', (user) => {
    myId = user.id;
    joinOverlay.classList.add('hidden');
    
    // Slight delay to allow hidden class to apply and then remove overlay from flow
    setTimeout(() => {
        joinOverlay.style.display = 'none';
        chatContainer.classList.remove('hidden');
    }, 400);

    displayName.textContent = user.name;
    messageInput.focus();
});

// Handle sending a message
chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (messageInput.value) {
        socket.emit('chat message', messageInput.value);
        messageInput.value = '';
    }
});

// Handle receiving a message
socket.on('chat message', (data) => {
    const isMe = data.userId === myId;
    const li = document.createElement('li');
    li.classList.add('message');
    // Add data attribute so we can find and remove this user's messages later
    li.dataset.userId = data.userId;

    if (isMe) {
        li.classList.add('me');
    }

    const senderDiv = document.createElement('div');
    senderDiv.classList.add('message-sender');
    senderDiv.textContent = data.name;

    const contentDiv = document.createElement('div');
    contentDiv.classList.add('message-content');
    contentDiv.textContent = data.text;

    li.appendChild(senderDiv);
    li.appendChild(contentDiv);
    
    messagesList.appendChild(li);
    scrollToBottom();
});

// Handle incoming system messages (joins, leaves)
socket.on('system message', (msg) => {
    const li = document.createElement('li');
    li.classList.add('message', 'system');
    
    const contentDiv = document.createElement('div');
    contentDiv.classList.add('message-content');
    contentDiv.textContent = msg;

    li.appendChild(contentDiv);
    messagesList.appendChild(li);
    scrollToBottom();
});

// Handle a user disconnecting -> automatically disappear all their messages
socket.on('user disconnected', (disconnectedUserId) => {
    // Find all message items in the list with this user's ID
    const userMessages = document.querySelectorAll(`li[data-user-id="${disconnectedUserId}"]`);
    
    // Add a fade out animation to each before removing
    userMessages.forEach(msg => {
        msg.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        msg.style.opacity = '0';
        msg.style.transform = 'scale(0.9)';
        
        setTimeout(() => {
            msg.remove();
        }, 300);
    });
});

function scrollToBottom() {
    messagesList.scrollTop = messagesList.scrollHeight;
}
