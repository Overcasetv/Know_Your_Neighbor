document.addEventListener('DOMContentLoaded', () => {
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            window.communityEvents = data.events;
            // Note: In a full app, you'd also load the DM logic here.
            renderEvents(window.communityEvents);
        })
        .catch(error => console.error('Error loading events data:', error));
});

/**
 * Renders the list of events based on the current filter.
 * @param {Array} events - Array of event objects.
 */
function renderEvents(events) {
    const listContainer = document.getElementById('events-list');
    listContainer.innerHTML = '';

    const filterType = document.getElementById('event-filter').value;

    const filteredEvents = events.filter(event => 
        filterType === 'all' || event.type === filterType
    );

    if (filteredEvents.length === 0) {
        listContainer.innerHTML = '<p class="card" style="text-align: center;">No events scheduled for this category.</p>';
        return;
    }

    filteredEvents.forEach(event => {
        const eventElement = document.createElement('div');
        eventElement.className = 'card event-card';

        // Check if the mock user (Sarah J.) is attending
        const mockUserName = "Sarah J.";
        const isAttending = event.attending.includes(mockUserName);
        const rsvpButtonText = isAttending ? 'RSVP Confirmed' : 'RSVP Now';
        const rsvpButtonClass = isAttending ? 'rsvp-confirmed' : 'rsvp-button';
        
        eventElement.innerHTML = `
            <div class="event-type-badge">${event.type}</div>
            <h4>${event.title}</h4>
            <p><strong>🗓 Date:</strong> ${event.date}</p>
            <p><strong>🕒 Time:</strong> ${event.time}</p>
            <p><strong>📍 Location:</strong> ${event.location}</p>
            <p style="font-size: 0.9em; margin-top: 10px;">
                <strong>Attending:</strong> ${event.attending.length} ${isAttending ? '(You)' : ''}
            </p>
            <button class="${rsvpButtonClass}" onclick="mockRsvp(${event.id}, '${mockUserName}')">${rsvpButtonText}</button>
        `;
        listContainer.appendChild(eventElement);
    });
}

function filterEvents() {
    renderEvents(window.communityEvents);
}

/**
 * MOCK: Simulates the RSVP process.
 */
function mockRsvp(eventId, userName) {
    // Reload community events to ensure we have the latest mock data
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            window.communityEvents = data.events;
            const event = window.communityEvents.find(e => e.id === eventId);
            
            if (!event) return;

            const index = event.attending.indexOf(userName);

            if (index === -1) {
                // RSVP
                event.attending.push(userName);
                alert(`RSVP confirmed for ${event.title}!`);
            } else {
                // Cancel RSVP (for demonstration)
                event.attending.splice(index, 1);
                alert(`RSVP canceled for ${event.title}.`);
            }

            // Re-render the list
            renderEvents(window.communityEvents);
        })
        .catch(error => console.error('Error loading data for RSVP:', error));
}