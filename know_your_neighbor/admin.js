document.addEventListener('DOMContentLoaded', () => {
    // 1. Fetch the mock JSON data
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            window.adminUsers = data.users; // Store users for actions
            renderUserTable(window.adminUsers);
        })
        .catch(error => console.error('Error loading admin data:', error));
});

/**
 * Renders the user management table.
 * @param {Array} users - Array of user objects.
 */
function renderUserTable(users) {
    const tableBody = document.getElementById('user-table-body');
    tableBody.innerHTML = ''; // Clear existing content

    users.forEach(user => {
        const row = document.createElement('tr');
        row.id = `user-row-${user.id}`;
        
        // Function to determine the status badge class
        const getStatusBadge = (status) => {
            let className = status.toLowerCase();
            return `<span class="status-badge ${className}">${status}</span>`;
        };
        
        // Function to determine the role badge class
        const getRoleBadge = (role) => {
             let className = role.toLowerCase();
             // Use 'admin' style for admin role, 'user' style for regular role
             className = (className === 'admin') ? 'admin' : 'user';
             return `<span class="status-badge ${className}">${role}</span>`;
        };

        const interestsText = user.interests.join(', ');

        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>#${user.houseNumber}</td>
            <td>${getRoleBadge(user.role)}</td>
            <td>${getStatusBadge(user.status)}</td>
            <td>
                <button class="action-button edit" onclick="editUser(${user.id})">Edit</button>
                <button class="action-button delete" onclick="deleteUser(${user.id})">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

/**
 * MOCK: Simulates deleting a user account.
 * @param {number} userId - The ID of the user to delete.
 */
function deleteUser(userId) {
    if (confirm(`Are you sure you want to delete user ID ${userId}? This action cannot be undone.`)) {
        // 1. Find the index of the user
        const index = window.adminUsers.findIndex(u => u.id === userId);

        if (index > -1) {
            // 2. Remove user from the mock array
            window.adminUsers.splice(index, 1); 

            // 3. Re-render the table to reflect the change
            renderUserTable(window.adminUsers); 
            
            console.log(`User ID ${userId} deleted.`);
            alert(`User ID ${userId} has been mock-deleted.`);
        }
    }
}

/**
 * MOCK: Simulates editing a user account.
 * @param {number} userId - The ID of the user to edit.
 */
function editUser(userId) {
    const user = window.adminUsers.find(u => u.id === userId);
    
    if (user) {
        // Simple prompt for new name
        const newName = prompt(`Editing ${user.name}. Enter new name:`, user.name);
        
        if (newName !== null && newName.trim() !== "") {
            user.name = newName.trim();
            
            // Re-render the table to reflect the change
            renderUserTable(window.adminUsers);
            
            console.log(`User ID ${userId} name updated to ${newName}.`);
            alert(`User ID ${userId} name updated!`);
        }
    }
}

/**
 * MOCK: Simulates adding a new user to the community.
 */
function addNewUser() {
    const name = document.getElementById('new-name').value.trim();
    const houseNumberInput = document.getElementById('new-house-number').value.trim();
    const interestsStr = document.getElementById('new-interests').value.trim();
    const role = document.getElementById('new-role').value;
    const status = document.getElementById('new-status').value;
    const isVerified = document.getElementById('new-verified').value === 'true';

    // Basic Validation
    if (!name || !houseNumberInput || !interestsStr) {
        alert("Please fill in Name, House Number, and Interests.");
        return;
    }
    
    const houseNumber = parseInt(houseNumberInput);
    
    // Create new user object
    const newUser = {
        // Simple way to create a unique ID in a front-end prototype
        id: Math.max(...window.adminUsers.map(u => u.id)) + 1, 
        name: name,
        houseNumber: houseNumber,
        interests: interestsStr.split(',').map(i => i.trim()).filter(i => i.length > 0),
        status: status,
        role: role,
        isVerified: isVerified,
        dmStatus: "Offline", // Default status for new users
        helpOffer: ""
    };

    // 1. Add the new user to our mock data array
    window.adminUsers.push(newUser);
    
    // 2. Re-render the user table
    renderUserTable(window.adminUsers);
    
    // 3. Clear the form fields
    document.getElementById('new-name').value = '';
    document.getElementById('new-house-number').value = '';
    document.getElementById('new-interests').value = '';
    document.getElementById('new-role').value = 'user'; // Reset selects
    document.getElementById('new-status').value = 'active';
    document.getElementById('new-verified').value = 'true';


    console.log(`New user added: ${newUser.name}`);
    alert(`Successfully registered new neighbor: ${newUser.name} at #${newUser.houseNumber}! (Mock data updated locally)`);
}