// Mock Data
const mockData = {
    users: [
        { name: "Priya", hostel: "bph", phone: "9876543210" }
    ],
    machines: [
        { id: "DS-4", location: "Near CF-24", type: "automatic", floor: 1, available: true },
        { id: "DS-8", location: "Near CG-17", type: "automatic", floor: 1, available: false, status: "occupied" },
        { id: "DS-4", location: "Near CG-67", type: "automatic", floor: 1, available: true },
        { id: "DS-4", location: "Near CS-24", type: "automatic", floor: 1, available: true }
    ],
    semiAutomaticMachines: [
        { id: "SA-1", location: "Near CF-25", type: "semi-automatic", floor: 1, available: true },
        { id: "SA-2", location: "Near CG-18", type: "semi-automatic", floor: 1, available: false, status: "maintenance" },
        { id: "SA-3", location: "Near CG-68", type: "semi-automatic", floor: 1, available: true },
        { id: "SA-4", location: "Near CS-25", type: "semi-automatic", floor: 1, available: true }
    ],
    timeSlots: [
        { time: "10:00 → 10:50", available: false },
        { time: "11:00 → 11:50", available: true },
        { time: "12:00 → 12:50", available: true },
        { time: "13:00 → 13:50", available: false },
        { time: "14:00 → 14:50", available: false },
        { time: "15:00 → 15:50", available: true }
    ],
    upcomingBooking: {
        time: "12:00",
        machine: "DS - 2",
        location: "Near CF - 24, A block, floor 1"
    }
};

// Global variables
let currentUser = null;
let selectedMachine = null;
let selectedTimeSlot = null;
let currentMachineType = 'automatic';

// Page Navigation Functions
function showLoginPage() {
    document.getElementById('loginPage').classList.add('active');
    document.getElementById('dashboardPage').classList.remove('active');
    document.getElementById('timePickerPage').classList.remove('active');
}

function showDashboard() {
    document.getElementById('loginPage').classList.remove('active');
    document.getElementById('dashboardPage').classList.add('active');
    document.getElementById('timePickerPage').classList.remove('active');
    updateDashboard();
}

function showTimePicker() {
    document.getElementById('loginPage').classList.remove('active');
    document.getElementById('dashboardPage').classList.remove('active');
    document.getElementById('timePickerPage').classList.add('active');
    loadTimeSlots();
}

function goToDashboard() {
    selectedMachine = null;
    selectedTimeSlot = null;
    showDashboard();
}

// Login Functions
function loginUser(user) {
    currentUser = user;
    localStorage.setItem('dhobiUser', JSON.stringify(user));
    showDashboard();
}

function validatePhone(phone) {
    const phoneError = document.getElementById('phoneError');
    
    if (!phone || phone.length === 0) {
        phoneError.textContent = 'Please enter your phone number';
        return false;
    }
    
    if (!/^\d{10}$/.test(phone)) {
        phoneError.textContent = 'Please enter a valid 10-digit phone number';
        return false;
    }
    
    phoneError.textContent = '';
    return true;
}

// Dashboard Functions
function updateDashboard() {
    if (!currentUser) return;
    
    // Update welcome message
    const welcomeMsg = document.getElementById('welcomeMessage');
    const hostelName = document.getElementById('hostelName');
    if (welcomeMsg) welcomeMsg.textContent = `Welcome ${currentUser.name}`;
    if (hostelName) hostelName.textContent = currentUser.hostel;
    
    // Update upcoming booking
    updateUpcomingBooking();
    
    // Load machines
    loadMachines();
}

function updateUpcomingBooking() {
    const upcomingBookingElement = document.getElementById('upcomingBooking');
    const savedBooking = localStorage.getItem('dhobiBooking');
    
    if (savedBooking) {
        const booking = JSON.parse(savedBooking);
        const timeEl = document.getElementById('bookingTime');
        const machineEl = document.getElementById('bookingMachine');
        const locationEl = document.getElementById('bookingLocation');
        
        if (timeEl) timeEl.textContent = booking.time;
        if (machineEl) machineEl.textContent = booking.machine;
        if (locationEl) locationEl.textContent = booking.location;
    } else {
        // Show default upcoming booking
        const timeEl = document.getElementById('bookingTime');
        const machineEl = document.getElementById('bookingMachine');
        const locationEl = document.getElementById('bookingLocation');
        
        if (timeEl) timeEl.textContent = mockData.upcomingBooking.time;
        if (machineEl) machineEl.textContent = mockData.upcomingBooking.machine;
        if (locationEl) locationEl.textContent = mockData.upcomingBooking.location;
    }
    
    if (upcomingBookingElement) upcomingBookingElement.classList.remove('hidden');
}

function switchMachineType(type) {
    currentMachineType = type;
    
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    const activeTab = document.querySelector(`[data-type="${type}"]`);
    if (activeTab) activeTab.classList.add('active');
    
    // Load machines for selected type
    loadMachines();
}

function loadMachines() {
    const machinesGrid = document.getElementById('machinesGrid');
    const floorSelect = document.getElementById('floorSelect');
    if (!machinesGrid || !floorSelect) return;
    
    const selectedFloor = parseInt(floorSelect.value);
    
    // Get machines based on type
    const machines = currentMachineType === 'automatic' 
        ? mockData.machines 
        : mockData.semiAutomaticMachines;
    
    // Filter by floor
    const filteredMachines = machines.filter(machine => machine.floor === selectedFloor);
    
    // Generate machine cards with unique data attributes
    machinesGrid.innerHTML = filteredMachines.map((machine, index) => `
        <div class="machine-card">
            <div class="machine-header">
                <div class="machine-id">${machine.id}</div>
                <div class="status-dot ${machine.available ? 'available' : 'occupied'}"></div>
            </div>
            <div class="machine-location">${machine.location}</div>
            <button class="btn btn--primary book-slot-btn" 
                    ${!machine.available ? 'disabled' : ''}
                    data-machine-id="${machine.id}" 
                    data-location="${machine.location}"
                    data-index="${index}">
                ${machine.available ? 'Book Slot' : (machine.status === 'occupied' ? 'Occupied' : 'Maintenance')}
            </button>
        </div>
    `).join('');
}

function selectMachine(machineId, location) {
    selectedMachine = {
        id: machineId,
        location: location,
        type: currentMachineType
    };
    showTimePicker();
}

// Time Picker Functions
function switchDay(day) {
    document.querySelectorAll('.day-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    const activeTab = document.querySelector(`[data-day="${day}"]`);
    if (activeTab) activeTab.classList.add('active');
    loadTimeSlots();
}

function loadTimeSlots() {
    const timeSlotsContainer = document.getElementById('timeSlots');
    if (!timeSlotsContainer) return;
    
    timeSlotsContainer.innerHTML = mockData.timeSlots.map((slot, index) => `
        <div class="time-slot ${slot.available ? 'available' : 'unavailable'}" 
             data-time="${slot.time}" data-index="${index}">
            <div class="time-slot-time">${slot.time}</div>
            <div class="time-slot-status"></div>
        </div>
    `).join('');
    
    selectedTimeSlot = null;
    updateBookSlotButton();
}

function selectTimeSlot(time) {
    // Clear previous selection
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.classList.remove('selected');
    });
    
    // Select new slot
    const clickedSlot = Array.from(document.querySelectorAll('.time-slot'))
        .find(slot => slot.getAttribute('data-time') === time);
    
    if (clickedSlot && clickedSlot.classList.contains('available')) {
        clickedSlot.classList.add('selected');
        selectedTimeSlot = time;
        updateBookSlotButton();
    }
}

function updateBookSlotButton() {
    const bookSlotBtn = document.getElementById('bookSlotBtn');
    if (bookSlotBtn) {
        bookSlotBtn.disabled = !selectedTimeSlot;
    }
}

function confirmBooking() {
    if (!selectedTimeSlot || !selectedMachine) return;
    
    const booking = {
        time: selectedTimeSlot.split(' ')[0],
        machine: selectedMachine.id,
        location: selectedMachine.location,
        fullTime: selectedTimeSlot,
        date: new Date().toISOString(),
        machineType: selectedMachine.type
    };
    
    localStorage.setItem('dhobiBooking', JSON.stringify(booking));
        // Removed alert('Slot booked successfully!') to use only the custom modal
    goToDashboard();
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Initialize page state
    const savedUser = localStorage.getItem('dhobiUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
    } else {
        showLoginPage();
    }
    
    // Set up all event listeners
    setupEventListeners();
});

function setupEventListeners() {
    // Skip button
    const skipBtn = document.getElementById('skipBtn');
    if (skipBtn) {
        skipBtn.addEventListener('click', function() {
            loginUser(mockData.users[0]);
        });
    }

    // Outlook button
    const outlookBtn = document.getElementById('outlookBtn');
    if (outlookBtn) {
        outlookBtn.addEventListener('click', function() {
            loginUser(mockData.users[0]);
        });
    }
    
    // Phone form
    const phoneForm = document.getElementById('phoneForm');
    if (phoneForm) {
        phoneForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const phoneInput = document.getElementById('phoneInput');
            const phone = phoneInput.value.trim();
            
            if (validatePhone(phone)) {
                let user = mockData.users.find(u => u.phone === phone);
                if (!user) {
                    user = { name: "User", hostel: "Disang", phone: phone };
                }
                loginUser(user);
            }
        });
    }

    // Phone input validation
    const phoneInput = document.getElementById('phoneInput');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            // Only allow digits and limit to 10
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 10) {
                value = value.slice(0, 10);
            }
            e.target.value = value;
        });
    }

    // Back button in time picker
    const backBtn = document.getElementById('backBtn');
    if (backBtn) {
        backBtn.addEventListener('click', goToDashboard);
    }

    // Reschedule button
    const rescheduleBtn = document.getElementById('rescheduleBtn');
    if (rescheduleBtn) {
        rescheduleBtn.addEventListener('click', function() {
            const savedBooking = localStorage.getItem('dhobiBooking');
            if (savedBooking) {
                const booking = JSON.parse(savedBooking);
                selectedMachine = {
                    id: booking.machine,
                    location: booking.location,
                    type: 'automatic'
                };
            }
            showTimePicker();
        });
    }

    // Book slot button in time picker
    const bookSlotBtn = document.getElementById('bookSlotBtn');
    if (bookSlotBtn) {
        bookSlotBtn.addEventListener('click', confirmBooking);
    }

    // Floor selection
    const floorSelect = document.getElementById('floorSelect');
    if (floorSelect) {
        floorSelect.addEventListener('change', loadMachines);
    }

    // Use event delegation for dynamic content
    document.addEventListener('click', function(e) {
        // Machine type tabs
        if (e.target.classList.contains('tab-btn')) {
            const type = e.target.getAttribute('data-type');
            if (type) {
                switchMachineType(type);
            }
        }
        
        // Day tabs
        if (e.target.classList.contains('day-tab')) {
            const day = e.target.getAttribute('data-day');
            if (day) {
                switchDay(day);
            }
        }
        
        // Book slot buttons on machine cards
        if (e.target.classList.contains('book-slot-btn') && !e.target.disabled) {
            const machineId = e.target.getAttribute('data-machine-id');
            const location = e.target.getAttribute('data-location');
            if (machineId && location) {
                selectMachine(machineId, location);
            }
        }
        
        // Time slot selection
        if (e.target.closest('.time-slot')) {
            const timeSlot = e.target.closest('.time-slot');
            if (timeSlot.classList.contains('available')) {
                const time = timeSlot.getAttribute('data-time');
                if (time) {
                    selectTimeSlot(time);
                }
            }
        }
    });
}