// ================= GLOBAL VARIABLES =================
let selectedEvent = null;

// ================= EVENT LIST =================
const events = [
    { name: "Music Concert", category: "Music", price: 500, image: "image/Music.jpeg", date: "15 March 2026", time: "6:00 PM" },
    { name: "Tech Conference", category: "Tech", price: 800, image: "image/Tech.jpeg", date: "22 March 2026", time: "10:00 AM" },
    { name: "Food Festival", category: "Exhibition", price: 300, image: "image/Food.jpeg", date: "5 April 2026", time: "12:00 PM" },
    { name: "Comedy Show", category: "Live", price: 400, image: "image/Comedy.jpeg", date: "18 April 2026", time: "7:30 PM" },
    { name: "Actress Meet", category: "Live", price: 1000, image: "image/Actress Meet.jpeg", date: "25 April 2026", time: "5:00 PM" },
    { name: "Art Exhibition", category: "Exhibition", price: 600, image: "image/Art.jpeg", date: "2 May 2026", time: "11:00 AM" },
    { name: "Movie Pre-Release", category: "Upcoming", price: 700, image: "image/Movie.jpeg", date: "10 May 2026", time: "3:00 PM" },
    { name: "Gaming Tournament", category: "Live", price: 900, image: "image/Game.jpeg", date: "20 May 2026", time: "4:00 PM" }
];

// ================= BOOKING ID =================
function generateBookingID() {
    return "EVT" + Math.floor(1000 + Math.random() * 9000) + Date.now().toString().slice(-4);
}

// ================= DISPLAY EVENTS =================
function displayEvents(filteredEvents = null) {
    const container = document.getElementById("eventContainer");
    if (!container) return;

    container.innerHTML = "";
    const eventList = filteredEvents || events;

    eventList.forEach((event, index) => {
        const eventDiv = document.createElement("div");
        eventDiv.classList.add("event-card");

        eventDiv.innerHTML = `
            <img src="${event.image}">
            <h3>${event.name}</h3>
            <p>📅 ${event.date}</p>
            <p>⏰ ${event.time}</p>
            <p>💰 ₹${event.price}</p>
            <button onclick="selectEvent(${index})">Book Now</button>
        `;

        container.appendChild(eventDiv);

        eventDiv.style.opacity = 0;
        setTimeout(() => {
            eventDiv.style.transition = "0.4s";
            eventDiv.style.opacity = 1;
        }, index * 100);
    });
}

// ================= FILTER =================
function filterEvents(category) {
    if (category === "All") return displayEvents(events);
    displayEvents(events.filter(e => e.category === category));
}

// ================= SEARCH =================
function searchEvents() {
    const query = document.getElementById("searchInput").value.toLowerCase();
    displayEvents(events.filter(e => e.name.toLowerCase().includes(query)));
}

// ================= SELECT EVENT =================
function selectEvent(index) {
    selectedEvent = events[index];

    document.getElementById("selectedEventName").innerText = selectedEvent.name;
    document.getElementById("bookingModal").style.display = "flex";

    document.getElementById("name").value = "";
    document.getElementById("tickets").value = "";
    document.getElementById("paymentMethod").value = "";

    togglePaymentUI();
}

// ================= CLOSE MODAL =================
function closeModal() {
    document.getElementById("bookingModal").style.display = "none";
}

// ================= PAYMENT UI =================
function togglePaymentUI() {
    const method = document.getElementById("paymentMethod").value;

    document.getElementById("cardDetails").style.display = method === "card" ? "block" : "none";
    document.getElementById("upiDetails").style.display = method === "upi" ? "block" : "none";

    updateQR();
}

// ================= UPDATE QR =================
function updateQR() {
    if (!selectedEvent) return;

    const tickets = parseInt(document.getElementById("tickets").value) || 1;
    const amount = tickets * selectedEvent.price;

    const qr = document.getElementById("upiQR");
    if (qr) {
        qr.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=demo@upi&pn=EventBooking&am=${amount}`;
    }
}

// ================= CONFIRM BOOKING =================
function confirmBooking() {

    const name = document.getElementById("name").value.trim();
    const tickets = parseInt(document.getElementById("tickets").value);
    const paymentMethod = document.getElementById("paymentMethod").value;

    if (!name || !tickets || tickets <= 0 || !paymentMethod) {
        alert("Fill all details!");
        return;
    }

    // CARD VALIDATION
    if (paymentMethod === "card") {
        const cardNumber = document.getElementById("cardNumber").value.trim();
        const expiry = document.getElementById("cardExpiry").value.trim();
        const cvv = document.getElementById("cardCVV").value.trim();

        if (cardNumber.length < 12 || !expiry || !cvv) {
            alert("Enter valid card details");
            return;
        }
    }

    // UPI VALIDATION
    if (paymentMethod === "upi") {
        const upiID = document.getElementById("upiID").value.trim();
        if (!upiID) {
            alert("Enter UPI ID");
            return;
        }
    }

    const totalAmount = tickets * selectedEvent.price;
    const bookingID = generateBookingID();

    // ================= 🔥 PAYMENT ANIMATION =================
    const overlay = document.createElement("div");
    overlay.className = "payment-overlay";

    overlay.innerHTML = `
        <div class="payment-box">
            <div class="loader"></div>
            <h2>Processing Payment...</h2>
        </div>
    `;

    document.body.appendChild(overlay);

    // STEP 1 → LOADING
    setTimeout(() => {

        overlay.innerHTML = `
            <div class="payment-box">
                <div class="success-circle">
                    ✔
                </div>
                <h2>Payment Successful</h2>
            </div>
        `;

        // SAVE DATA
        localStorage.setItem("ticketData", JSON.stringify({
            name,
            event: selectedEvent.name,
            date: selectedEvent.date,
            time: selectedEvent.time,
            tickets,
            payment: paymentMethod.toUpperCase(),
            bookingID,
            amount: totalAmount
        }));

        // STEP 2 → REDIRECT
        setTimeout(() => {
            window.location.href = "ticket.html";
        }, 1500);

    }, 2000);

    closeModal();
}

// ================= REGISTER =================
async function register() {
    const username = document.getElementById("regUser").value;
    const password = document.getElementById("regPass").value;

    if (!username || !password) return alert("Enter valid details");

    const res = await fetch("http://localhost:5000/register", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    alert(data.message);
}

// ================= LOGIN =================
async function login() {
    const username = document.getElementById("loginUser").value;
    const password = document.getElementById("loginPass").value;

    if (!username || !password) return alert("Enter valid details");

    const res = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (data.message.toLowerCase().includes("successful")) {
        document.getElementById("authContainer").style.display = "none";
        document.getElementById("bookingContainer").style.display = "block";
        displayEvents();
    }

    alert(data.message);
}

// ================= INIT =================
document.addEventListener("DOMContentLoaded", () => {
    displayEvents();

    const ticketInput = document.getElementById("tickets");
    if (ticketInput) {
        ticketInput.addEventListener("input", updateQR);
    }
});