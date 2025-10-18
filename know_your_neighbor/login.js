// --- MOCK CREDENTIALS ---
const MOCK_ADMIN_USER = { username: 'admin', password: '1234', role: 'admin' };
const MOCK_REGULAR_USER = { username: 'user', password: '1234', role: 'user' };

/**
 * Handles the login attempt, verifies mock credentials, and redirects.
 */
function handleLogin() {
    const usernameInput = document.getElementById('username').value.trim();
    const passwordInput = document.getElementById('password').value.trim();
    const messageElement = document.getElementById('login-message');

    messageElement.textContent = ''; // Clear previous messages

    if (usernameInput === MOCK_ADMIN_USER.username && passwordInput === MOCK_ADMIN_USER.password) {
        // --- ADMIN LOGIN SUCCESS ---
        console.log("Admin logged in. Redirecting...");
        messageElement.textContent = 'Admin login successful...';
        
        // Redirect to the Admin Dashboard
        setTimeout(() => {
            window.location.href = 'admin.html';
        }, 500); 

    } else if (usernameInput === MOCK_REGULAR_USER.username && passwordInput === MOCK_REGULAR_USER.password) {
        // --- REGULAR USER LOGIN SUCCESS ---
        console.log("User logged in. Redirecting...");
        messageElement.textContent = 'User login successful...';
        
        // Redirect to the main Community Hub
        setTimeout(() => {
            window.location.href = 'user-hub.html';
        }, 500);

    } else {
        // --- LOGIN FAILURE ---
        messageElement.textContent = 'Invalid username or password.';
    }
}