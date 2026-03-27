// ============================================================
//  Let's Chat – Main Application Logic (Real Users Version)
// ============================================================

// ===== STATE =====
let allUsers = [];
let currentUser = null;
let friends = new Set(); // IDs of friends for the CURRENT user
let conversations = {}; // Message history for the CURRENT user
let activeConvUserId = null;
let currentProfileUserId = null;

// ===== INIT =====
window.addEventListener('DOMContentLoaded', () => {
    // 1. Load all registered users from localStorage
    allUsers = JSON.parse(localStorage.getItem('letschat_users') || '[]');

    // 2. Identify the currently logged-in user
    const currentId = sessionStorage.getItem('letschat_current_id');
    if (currentId) {
        currentUser = allUsers.find(u => String(u.id) === currentId);
    }

    if (!currentUser) {
        // If no user is logged in, redirect to signup
        window.location.href = 'index.html';
        return;
    }

    // 3. Load specific data for this user (friends, messages)
    // In a real app, these would be part of the user object or a separate table.
    // For this demo, we'll store them in localStorage keys tied to the user ID.
    loadUserData();

    initCurrentUser();
    renderStories();
    refreshDisplay();
    renderConversationList();
});

function loadUserData() {
    if (!currentUser) return;
    
    // Load friends
    const storedFriends = localStorage.getItem(`letschat_friends_${currentUser.id}`);
    if (storedFriends) {
        friends = new Set(JSON.parse(storedFriends));
    }

    // Load conversations
    const storedConvs = localStorage.getItem(`letschat_convs_${currentUser.id}`);
    if (storedConvs) {
        conversations = JSON.parse(storedConvs);
    }
}

function saveUserData() {
    if (!currentUser) return;
    localStorage.setItem(`letschat_friends_${currentUser.id}`, JSON.stringify(Array.from(friends)));
    localStorage.setItem(`letschat_convs_${currentUser.id}`, JSON.stringify(conversations));
}

function initCurrentUser() {
    const initials = currentUser.initials;
    const name = currentUser.firstName + (currentUser.lastName ? ' ' + currentUser.lastName : '');

    document.getElementById('sidebar-user-name').textContent = name;
    document.getElementById('sidebar-avatar').textContent = initials;
    document.getElementById('sidebar-avatar').style.background = currentUser.avatarColor;
    document.getElementById('topbar-avatar').textContent = initials;
    document.getElementById('topbar-avatar').style.background = currentUser.avatarColor;
    
    updateFriendsBadge();
}

function refreshDisplay() {
    // Only show OTHER users in the discovery/home feed
    const otherUsers = allUsers.filter(u => u.id !== currentUser.id);
    
    renderPeopleGrid('people-grid', otherUsers);
    renderPeopleGrid('discover-grid', [...otherUsers].sort(() => Math.random() - 0.5));
}

// ===== NAVIGATION =====
function showView(viewName) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    
    const view = document.getElementById('view-' + viewName);
    if (view) view.classList.add('active');

    const navItem = document.getElementById('nav-' + viewName);
    if (navItem) navItem.classList.add('active');

    if (viewName === 'home' || viewName === 'discover') refreshDisplay();
    if (viewName === 'friends') renderFriendsGrid();
    if (viewName === 'messages') renderConversationList();
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

// ===== STORIES =====
function renderStories() {
    const row = document.getElementById('story-row');
    row.innerHTML = '';
    const otherUsers = allUsers.filter(u => u.id !== currentUser.id);
    
    if (otherUsers.length === 0) {
        row.innerHTML = '<p style="color:var(--text-muted); font-size:0.8rem; padding-left:10px;">Aucune story disponible pour le moment.</p>';
        return;
    }

    otherUsers.slice(0, 10).forEach(user => {
        const div = document.createElement('div');
        div.className = 'story-card';
        div.onclick = () => openProfile(user.id);
        div.innerHTML = `
            <div class="story-ring">
                <div class="story-avatar" style="background:${user.avatarColor};">
                    ${user.initials}
                </div>
            </div>
            <span class="story-name">${user.firstName}</span>
        `;
        row.appendChild(div);
    });
}

// ===== PEOPLE GRID =====
function renderPeopleGrid(containerId, users) {
    const grid = document.getElementById(containerId);
    if (!grid) return;
    grid.innerHTML = '';

    if (users.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1; padding: 40px 0;">
                <i class='bx bx-search'></i>
                <p>Aucun autre utilisateur trouvé pour le moment.</p>
            </div>
        `;
        return;
    }

    users.forEach(user => {
        const isFriend = friends.has(user.id);
        const card = document.createElement('div');
        card.className = 'person-card';
        card.id = `card-user-${user.id}`;

        card.innerHTML = `
            <div class="card-cover" style="background:${user.coverColor}">
                <div class="card-avatar" style="background:${user.avatarColor};">${user.initials}</div>
            </div>
            <div class="card-body">
                <div class="card-name">${user.firstName} ${user.lastName}</div>
                <div class="card-username">${user.username}</div>
                <div class="card-bio">${user.bio || 'Aucune biographie.'}</div>
                <div class="card-stats">
                    <div class="card-stat"><div class="card-stat-value">${user.friends || 0}</div><div class="card-stat-label">Amis</div></div>
                    <div class="card-stat"><div class="card-stat-value">${user.posts || 0}</div><div class="card-stat-label">Posts</div></div>
                    <div class="card-stat"><div class="card-stat-value">${user.following || 0}</div><div class="card-stat-label">Abonnés</div></div>
                </div>
                <div class="card-actions">
                    <button class="btn-primary ${isFriend ? 'added' : ''}" id="add-btn-${user.id}" onclick="event.stopPropagation(); toggleFriend(${user.id})">
                        <i class='bx ${isFriend ? 'bx-check' : 'bx-user-plus'}'></i> ${isFriend ? 'Ami(e)' : 'Ajouter'}
                    </button>
                    <button class="btn-secondary" onclick="event.stopPropagation(); startChat(${user.id})">
                        <i class='bx bx-message-rounded'></i> Message
                    </button>
                </div>
            </div>
        `;
        card.addEventListener('click', () => openProfile(user.id));
        grid.appendChild(card);
    });
}

function filterUsers(query) {
    const q = query.toLowerCase().trim();
    const otherUsers = allUsers.filter(u => u.id !== currentUser.id);
    const filtered = q ? otherUsers.filter(u =>
        (u.firstName + ' ' + u.lastName).toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q)
    ) : otherUsers;
    renderPeopleGrid('people-grid', filtered);
    renderPeopleGrid('discover-grid', filtered);
}

// ===== FRIENDS =====
function toggleFriend(userId) {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;

    if (friends.has(userId)) {
        friends.delete(userId);
        showToast(`${user.firstName} retiré(e) de vos amis`);
    } else {
        friends.add(userId);
        showToast(`${user.firstName} ajouté(e) à vos amis ! 🎉`);
    }

    saveUserData();
    updateFriendsBadge();
    updateAllAddButtons(userId);

    // Update profile page button if open
    const profileAddBtn = document.getElementById('profile-add-btn');
    if (profileAddBtn && currentProfileUserId === userId) {
        const isFriend = friends.has(userId);
        profileAddBtn.className = `profile-btn primary ${isFriend ? 'added' : ''}`;
        profileAddBtn.innerHTML = `<i class='bx ${isFriend ? 'bx-check' : 'bx-user-plus'}'></i> ${isFriend ? 'Ami(e)' : 'Ajouter'}`;
    }
}

function updateAllAddButtons(userId) {
    const isFriend = friends.has(userId);
    document.querySelectorAll(`#add-btn-${userId}`).forEach(btn => {
        btn.className = `btn-primary ${isFriend ? 'added' : ''}`;
        btn.innerHTML = `<i class='bx ${isFriend ? 'bx-check' : 'bx-user-plus'}'></i> ${isFriend ? 'Ami(e)' : 'Ajouter'}`;
    });
}

function updateFriendsBadge() {
    const badge = document.getElementById('friends-badge');
    badge.textContent = friends.size;
}

function renderFriendsGrid() {
    const grid = document.getElementById('friends-grid');
    const empty = document.getElementById('friends-empty');
    const friendList = allUsers.filter(u => friends.has(u.id));

    if (friendList.length === 0) {
        grid.style.display = 'none';
        empty.style.display = 'flex';
    } else {
        grid.style.display = 'grid';
        empty.style.display = 'none';
        renderPeopleGrid('friends-grid', friendList);
    }
}

// ===== CHAT / MESSAGES =====
function startChat(userId) {
    showView('messages');
    activeConvUserId = userId;
    renderConversationList();
    openConversation(userId);
}

function renderConversationList() {
    const container = document.getElementById('conv-list-items');
    container.innerHTML = '';

    // Users with whom the CURRENT user has conversations
    const userIdsWithConvs = Object.keys(conversations).map(id => Number(id));
    
    if (userIdsWithConvs.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:20px; font-size:0.85rem;">Aucune conversation pour le moment.</p>';
        return;
    }

    userIdsWithConvs.forEach(userId => {
        const user = allUsers.find(u => u.id === userId);
        if (!user) return;

        const msgs = conversations[userId] || [];
        const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
        const isActive = activeConvUserId === user.id;

        const div = document.createElement('div');
        div.className = `conv-item ${isActive ? 'active' : ''}`;
        div.id = `conv-item-${user.id}`;
        div.onclick = () => openConversation(user.id);

        div.innerHTML = `
            <div class="conv-avatar" style="background:${user.avatarColor};">
                ${user.initials}
                ${user.online ? "<div class='conv-online-dot'></div>" : ''}
            </div>
            <div class="conv-info">
                <div class="conv-name">${user.firstName} ${user.lastName}</div>
                <div class="conv-last">${lastMsg ? (lastMsg.from === 'me' ? 'Vous: ' : '') + lastMsg.text : 'Démarrer une conversation'}</div>
            </div>
            <div class="conv-time">${lastMsg ? lastMsg.time : ''}</div>
        `;
        container.appendChild(div);
    });
}

function openConversation(userId) {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    activeConvUserId = userId;

    if (!conversations[userId]) {
        conversations[userId] = [];
    }

    // Update active state in conv list
    document.querySelectorAll('.conv-item').forEach(el => el.classList.remove('active'));
    const convItem = document.getElementById(`conv-item-${userId}`);
    if (convItem) convItem.classList.add('active');

    // Build chat area
    const chatArea = document.getElementById('chat-area');
    chatArea.innerHTML = `
        <div class="chat-header">
            <div class="chat-header-avatar" style="background:${user.avatarColor};">${user.initials}</div>
            <div class="chat-header-info">
                <div class="chat-header-name">${user.firstName} ${user.lastName}</div>
                <div class="chat-header-status">${user.online ? '● En ligne' : '○ Hors ligne'}</div>
            </div>
            <div class="chat-header-actions">
                <button class="icon-btn" onclick="openProfile(${userId})"><i class='bx bx-user'></i></button>
            </div>
        </div>
        <div class="messages-area" id="messages-area"></div>
        <div class="chat-input-bar">
            <button class="icon-btn"><i class='bx bx-smile'></i></button>
            <input type="text" id="chat-input" placeholder="Écrire un message..." onkeydown="handleChatKeydown(event, ${userId})">
            <button class="send-btn" onclick="sendMessage(${userId})"><i class='bx bx-send'></i></button>
        </div>
    `;

    renderMessages(userId);
    document.getElementById('chat-input').focus();
}

function renderMessages(userId) {
    const area = document.getElementById('messages-area');
    if (!area) return;
    area.innerHTML = '';
    const msgs = conversations[userId] || [];

    if (msgs.length === 0) {
        area.innerHTML = `<div style="text-align:center; color:var(--text-muted); font-size:0.85rem; margin-top:40px;">Commencez la conversation avec ${allUsers.find(u=>u.id===userId)?.firstName} 👋</div>`;
        return;
    }

    msgs.forEach(msg => {
        const div = document.createElement('div');
        div.className = `msg-bubble ${msg.from === 'me' ? 'sent' : 'received'}`;
        div.innerHTML = `${msg.text}<div class="msg-time">${msg.time}</div>`;
        area.appendChild(div);
    });

    area.scrollTop = area.scrollHeight;
}

function handleChatKeydown(event, userId) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage(userId);
    }
}

function sendMessage(userId) {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text) return;

    const now = new Date();
    const time = now.getHours().toString().padStart(2,'0') + ':' + now.getMinutes().toString().padStart(2,'0');

    if (!conversations[userId]) conversations[userId] = [];
    conversations[userId].push({ from: 'me', text, time });
    input.value = '';

    saveUserData();
    renderMessages(userId);
    renderConversationList();
}

// ===== PROFILE VIEW =====
function openProfile(userId) {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    currentProfileUserId = userId;

    const isFriend = friends.has(userId);
    
    // In this real version, we don't have global posts yet, but we could add them to localStorage too.
    const posts = [
        { text: `${user.firstName} n'a pas encore posté de contenu public.`, time: '' }
    ];

    const container = document.getElementById('profile-page');
    container.innerHTML = `
        <div class="profile-cover-container">
            <div class="profile-cover" style="background:${user.coverColor}; height:250px;"></div>
            <div class="profile-cover-overlay"></div>
            <button class="profile-back-btn" onclick="goBack()">
                <i class='bx bx-arrow-back'></i> Retour
            </button>
        </div>
        <div class="profile-info-card">
            <div class="profile-top-row">
                <div>
                    <div class="profile-avatar-wrap">
                        <div class="profile-avatar" style="background:${user.avatarColor};">${user.initials}</div>
                        ${user.online ? "<div class='online-dot'></div>" : ''}
                    </div>
                    <div style="margin-top: 14px;">
                        <div class="profile-name">${user.firstName} ${user.lastName}</div>
                        <div class="profile-username">${user.username}</div>
                        <div class="profile-bio">${user.bio || 'Nouvel utilisateur Let\'s Chat!'}</div>
                        <div style="margin-top:10px; font-size:0.82rem; color:var(--text-muted);">
                            <i class='bx bx-map-pin'></i> ${user.location || 'Non renseigné'}
                            &nbsp;·&nbsp;
                            <i class='bx bx-${user.online ? "wifi" : "wifi-off"}'></i> ${user.online ? 'En ligne' : 'Hors ligne'}
                        </div>
                    </div>
                </div>
                <div class="profile-buttons">
                    <button class="profile-btn primary ${isFriend ? 'added' : ''}" id="profile-add-btn" onclick="toggleFriend(${userId})">
                        <i class='bx ${isFriend ? 'bx-check' : 'bx-user-plus'}'></i> ${isFriend ? 'Ami(e)' : 'Ajouter'}
                    </button>
                    <button class="profile-btn secondary" onclick="startChat(${userId})">
                        <i class='bx bx-message-rounded'></i> Message
                    </button>
                </div>
            </div>

            <div class="profile-stats-row">
                <div class="profile-stat"><div class="profile-stat-val">${user.friends || 0}</div><div class="profile-stat-lbl">Amis</div></div>
                <div class="profile-stat"><div class="profile-stat-val">${user.posts || 0}</div><div class="profile-stat-lbl">Publications</div></div>
                <div class="profile-stat"><div class="profile-stat-val">${user.following || 0}</div><div class="profile-stat-lbl">Abonnés</div></div>
            </div>

            <div class="profile-tabs">
                <button class="profile-tab active" id="tab-posts" onclick="profileTab('posts', ${userId})">Publications</button>
                <button class="profile-tab" id="tab-friends" onclick="profileTab('friends', ${userId})">Amis</button>
                <button class="profile-tab" id="tab-about" onclick="profileTab('about', ${userId})">À propos</button>
            </div>

            <div id="profile-tab-content">
                <div class="profile-posts">
                    ${posts.map(p => `
                        <div class="profile-post">
                            <div class="profile-post-text">${p.text}</div>
                            ${p.time ? `<div class="profile-post-meta">${p.time}</div>` : ''}
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;

    showView('profile');
}

function profileTab(tab, userId) {
    document.querySelectorAll('.profile-tab').forEach(t => t.classList.remove('active'));
    document.getElementById('tab-' + tab)?.classList.add('active');

    const content = document.getElementById('profile-tab-content');
    const user = allUsers.find(u => u.id === userId);

    if (tab === 'posts') {
        content.innerHTML = `<div class="profile-posts"><div class="profile-post"><div class="profile-post-text">${user?.firstName} n'a pas encore posté.</div></div></div>`;
    } else if (tab === 'friends') {
        content.innerHTML = `<div style="padding:20px; color:var(--text-muted); text-align:center;">Liste d'amis privée.</div>`;
    } else if (tab === 'about') {
        content.innerHTML = `
            <div style="margin-top:20px; display:flex; flex-direction:column; gap:14px;">
                <div style="background:var(--bg-2); border:1px solid var(--border); border-radius:14px; padding:20px;">
                    <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:6px;">BIO</div>
                    <div style="font-size:0.95rem;line-height:1.7;">${user?.bio || 'Aucune biographie.'}</div>
                </div>
                <div style="background:var(--bg-2); border:1px solid var(--border); border-radius:14px; padding:20px;">
                    <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:6px;">LOCALISATION</div>
                    <div style="font-size:0.95rem;"><i class='bx bx-map-pin'></i> ${user?.location || 'Non renseigné'}</div>
                </div>
            </div>
        `;
    }
}

function showMyProfile() {
    const initials = currentUser.initials;
    const name = currentUser.firstName + (currentUser.lastName ? ' ' + currentUser.lastName : '');

    const container = document.getElementById('my-profile-page');
    container.innerHTML = `
        <div class="profile-cover-container">
            <div class="profile-cover" style="background:${currentUser.coverColor};height:250px;"></div>
            <div class="profile-cover-overlay"></div>
            <button class="profile-back-btn" onclick="goBack()">
                <i class='bx bx-arrow-back'></i> Retour
            </button>
        </div>
        <div class="profile-info-card">
            <div class="profile-avatar-wrap">
                <div class="profile-avatar" style="background:${currentUser.avatarColor};">${initials}</div>
                <div class="online-dot"></div>
            </div>
            <div style="margin-top:14px;">
                <div class="profile-name">${name}</div>
                <div class="profile-username">${currentUser.username}</div>
                <div class="profile-bio">${currentUser.bio || 'Votre profil Let\'s Chat!'}</div>
                <div style="margin-top:10px;font-size:0.82rem;color:var(--text-muted);">
                    <i class='bx bx-envelope'></i> ${currentUser.email}
                </div>
            </div>
            <div class="profile-stats-row">
                <div class="profile-stat"><div class="profile-stat-val">${friends.size}</div><div class="profile-stat-lbl">Amis</div></div>
                <div class="profile-stat"><div class="profile-stat-val">0</div><div class="profile-stat-lbl">Publications</div></div>
                <div class="profile-stat"><div class="profile-stat-val">0</div><div class="profile-stat-lbl">Abonnés</div></div>
            </div>
            <div style="margin-top:16px;background:var(--bg-2);border:1px solid var(--border);border-radius:14px;padding:20px;color:var(--text-muted);font-size:0.92rem;">
                Ceci est votre profil personnel. Vous pouvez voir ici vos statistiques.
            </div>
        </div>
    `;
    showView('my-profile');
}

function goBack() {
    showView('home');
}

// ===== TOAST =====
function showToast(message, duration = 2800) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), duration);
}

// ===== LOGOUT =====
function logout() {
    sessionStorage.removeItem('letschat_current_id');
    window.location.href = 'index.html';
}
