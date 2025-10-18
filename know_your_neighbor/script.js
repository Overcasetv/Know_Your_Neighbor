// Global variable to hold ALL data
let communityData = {};

document.addEventListener('DOMContentLoaded', () => {
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            communityData = data; 
            
            renderNeighborDirectory(communityData.users);
            renderCommunityPosts(communityData.posts, communityData.users);
            renderTopicSelectors(communityData.topics); 
            renderTrendingTopics(communityData.posts, communityData.topics); 
            
            document.querySelector('header h1').textContent = communityData.communityName + ' Hub';
        })
        .catch(error => console.error('Error loading community data:', error));
});


// --- NEW: TOPIC AND MESSAGING LOGIC ---

function renderTopicSelectors(topics) {
    const postSelect = document.getElementById('post-topic-select');
    // Clear any existing options (beyond the default)
    if (postSelect.options.length > 1) {
        postSelect.options.length = 1;
    }
    
    topics.forEach(topic => {
        const option = document.createElement('option');
        option.value = topic;
        option.textContent = topic;
        postSelect.appendChild(option);
    });
}

function renderTrendingTopics(posts, availableTopics) {
    const topicCounts = {};
    posts.forEach(post => {
        if (post.topics) {
            post.topics.forEach(topic => {
                topicCounts[topic] = (topicCounts[topic] || 0) + 1;
            });
        }
    });

    const sortedTopics = Object.entries(topicCounts)
        .sort(([, countA], [, countB]) => countB - countA)
        .slice(0, 5); // Top 5 trending topics

    const trendingContainer = document.getElementById('trending-topics');
    trendingContainer.innerHTML = '<h3>🔥 Trending Topics</h3>'; // Reset header

    sortedTopics.forEach(([topic, count]) => {
        const tag = document.createElement('span');
        tag.className = 'topic-tag';
        tag.textContent = `${topic} (${count})`;
        tag.onclick = () => {
            document.getElementById('post-search').value = topic;
            filterPosts();
        };
        trendingContainer.appendChild(tag);
    });
}


/**
 * MOCK: Shows the DM modal with a mock conversation.
 */
function showMessages(recipientId = 3) { // Default to Emily R. (ID 3)
    const recipient = communityData.users.find(u => u.id === recipientId);
    const modal = document.getElementById('dm-modal');
    const content = document.getElementById('dm-content');
    
    if (!recipient) return;

    document.getElementById('dm-recipient-name').textContent = `Chat with ${recipient.name}`;
    content.innerHTML = ''; 

    // Filter chat history for the mock conversation between Sarah (ID 1) and Emily (ID 3)
    const chatLog = communityData.mockChat.filter(msg => 
        (msg.senderId === 1 && msg.recipientId === 3) || (msg.senderId === 3 && msg.recipientId === 1)
    );

    chatLog.forEach(msg => {
        const isSent = msg.senderId === 1; // Sarah J. (Mock current user)
        const msgDiv = document.createElement('div');
        msgDiv.className = `dm-message ${isSent ? 'sent' : 'received'}`;
        msgDiv.textContent = msg.message;
        content.appendChild(msgDiv);
    });

    content.scrollTop = content.scrollHeight; // Scroll to bottom
    modal.style.display = 'flex'; // Show modal
}

function mockSendMessage() {
    const input = document.getElementById('dm-input');
    const message = input.value.trim();
    if (message === '') return;

    // MOCK: Add new message to the chat log
    const newMessage = {
        senderId: 1, // Mock current user (Sarah J.)
        recipientId: 3, // Mock recipient (Emily R.)
        message: message,
        time: new Date().toISOString()
    };
    communityData.mockChat.push(newMessage);
    
    input.value = '';
    showMessages(3); // Re-render the modal
}


// --- EXISTING CORE FUNCTIONS (UPDATED FOR TOPICS) ---

function renderNeighborDirectory(users) {
    const listContainer = document.getElementById('neighbor-list');
    listContainer.innerHTML = ''; 

    users.forEach(user => {
        const card = document.createElement('div');
        card.className = 'neighbor-card';
        
        // 1. Verification Badge
        const verifiedBadge = user.isVerified 
            ? '<span class="badge-icon badge-verified" title="Identity Verified">✓ Verified</span>' 
            : '';
        
        // 2. DM Status Badge
        let dmBadgeClass;
        let dmStatusText;
        switch (user.dmStatus) {
            case 'Available':
                dmBadgeClass = 'dm-available';
                dmStatusText = 'Available';
                break;
            case 'Do Not Disturb':
                dmBadgeClass = 'dm-dnd';
                dmStatusText = 'DND';
                break;
            default:
                dmBadgeClass = 'dm-offline';
                dmStatusText = 'Offline';
        }
        // Clicking the badge opens the DM modal
        const dmBadgeElement = `<span class="badge-icon ${dmBadgeClass}" title="Direct Message Status" onclick="showMessages(${user.id})">${dmStatusText}</span>`;


        // 3. Help Status Box
        let helpStatusHtml = '';
        if (user.helpOffer && user.helpOffer.trim() !== '') {
            const isOffering = user.helpOffer.includes('Offering Help');
            const helpStatusClass = isOffering ? 'help-status-offering' : 'help-status-needing';
            const statusContent = user.helpOffer;

            helpStatusHtml = `
                <div class="help-status-box ${helpStatusClass}">
                    ${isOffering ? '🤝 Offering' : '🚨 Needing'}
                    <span>${statusContent.split(': ')[1] || statusContent}</span>
                </div>
            `;
        }


        const interestsList = user.interests.map(interest => 
            `<span class="post-category">${interest}</span>`
        ).join(' ');

        card.innerHTML = `
            <h4>
                ${user.name} 
                ${verifiedBadge}
                ${dmBadgeElement}
            </h4>
            <p>House: <strong>#${user.houseNumber}</strong></p>
            <p>Interests: ${interestsList}</p>
            ${helpStatusHtml}
        `;
        listContainer.appendChild(card);
    });
}

/**
 * Filter and search the posts, then render the results.
 */
function filterPosts() {
    if (!communityData.posts) return;

    const searchTerm = document.getElementById('post-search').value.toLowerCase();
    const categoryFilter = document.getElementById('category-filter').value;
    
    // 1. Filter by Category
    let filteredPosts = communityData.posts.filter(post => {
        if (categoryFilter !== 'all' && post.category !== categoryFilter) {
            return false;
        }
        return true;
    });

    // 2. Filter by Search Term (now includes topics)
    filteredPosts = filteredPosts.filter(post => 
        post.content.toLowerCase().includes(searchTerm) || 
        (post.topics && post.topics.join(' ').toLowerCase().includes(searchTerm))
    );

    renderCommunityPosts(filteredPosts, communityData.users);
}


/**
 * Renders the Community Board posts.
 */
function renderCommunityPosts(posts, users) {
    const postsContainer = document.getElementById('community-posts');
    postsContainer.innerHTML = ''; 

    const sortedPosts = posts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    if (sortedPosts.length === 0) {
        postsContainer.innerHTML = '<p class="card" style="text-align: center; color: #666;">No posts found matching your criteria.</p>';
        return;
    }

    sortedPosts.forEach(post => {
        const postElement = document.createElement('div');
        postElement.className = 'card post';

        const user = users.find(u => u.id === post.userId);
        const userName = user ? user.name : 'Unknown Neighbor';

        const timestamp = new Date(post.timestamp).toLocaleString();
        
        // NEW: Topic tags rendering
        const topicTagsHtml = post.topics 
            ? post.topics.map(topic => 
                // Clicking the tag updates the search bar and filters posts
                `<span class="topic-tag" onclick="document.getElementById('post-search').value='${topic}'; filterPosts(); event.stopPropagation();">${topic}</span>`
              ).join('')
            : '';

        postElement.innerHTML = `
            <div class="post-meta">
                Posted by <strong>${userName}</strong> on ${timestamp} 
                <span class="post-category">${post.category}</span>
            </div>
            <p>${post.content}</p>
            <div style="margin-top: 10px;">${topicTagsHtml}</div>
        `;
        postsContainer.appendChild(postElement);
    });
}


/**
 * Function to simulate submitting a new post. (Now includes topics)
 */
function submitPost() {
    const postInput = document.getElementById('post-input');
    const content = postInput.value.trim();
    const selectedTopic = document.getElementById('post-topic-select').value;
    const topicsArray = selectedTopic ? [selectedTopic] : [];


    if (content === "") {
        alert("Please write something before posting!");
        return;
    }

    const newPost = {
        id: Date.now(), 
        userId: 1, 
        timestamp: new Date().toISOString(),
        content: content,
        category: 'General',
        topics: topicsArray 
    };

    communityData.posts.unshift(newPost);
    filterPosts(); // Re-render
    renderTrendingTopics(communityData.posts, communityData.topics); // Update trending list
    
    postInput.value = '';
    document.getElementById('post-topic-select').value = '';

    alert("Post submitted! (Note: This is only visible locally. A real chat site needs a server.)");
}


/**
 * MOCK: Updates the user's "Need Help / Offering Help" status.
 */
function updateHelpStatus() {
    const type = document.getElementById('help-type-select').value;
    const details = document.getElementById('help-details-input').value.trim();
    
    const mockUserId = 1; 
    const user = communityData.users.find(u => u.id === mockUserId);

    if (type === 'none' && details === '') {
        user.helpOffer = '';
        alert("Help status cleared.");
    } else if (type !== 'none' && details !== '') {
        user.helpOffer = `${type} Help: ${details}`;
        alert(`Status updated to: ${user.helpOffer}`);
    } else {
        alert("Please select a status type AND provide details.");
        return;
    }

    renderNeighborDirectory(communityData.users);
    document.getElementById('help-type-select').value = 'none';
    document.getElementById('help-details-input').value = '';
}