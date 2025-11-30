
const counterDisplay = document.getElementById("counter");
const plusBtn = document.getElementById("btn-increment");
const minusBtn = document.getElementById("btn-decrement");
const modeRadios = document.querySelectorAll("input[name='mode']");
const currentModeDisplay = document.getElementById("current-mode");
const statusDisplay = document.getElementById("status");

let websocket = null;
let mode = "ajax";


function showCounter(value) {
    counterDisplay.textContent = value;
}



async function sendAjax(route) {
    const response = await fetch(route, { method: "POST" });
    const data = await response.json();
    showCounter(data.counter);
}



function startWebSocket() {

    websocket = new WebSocket("ws://127.0.0.1:8000/ws");



    websocket.onopen = () => {
        statusDisplay.textContent = "Connecté";
        statusDisplay.className = "status-badge connected";
    };

    websocket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        showCounter(data.counter);
    };

    websocket.onerror = () => {
        statusDisplay.textContent = "Erreur";
        statusDisplay.className = "status-badge disconnected";
    };

    websocket.onclose = () => {
        statusDisplay.textContent = "Deconnecté";
        statusDisplay.className = "status-badge disconnected";
    };
}




plusBtn.addEventListener("click", () => {
    if (mode === "ajax") return sendAjax("/increment");
    if (mode === "polling") return sendAjax("/increment");

    if (mode === "websocket") {
        if (websocket && websocket.readyState === WebSocket.OPEN) {
            websocket.send("inc");
        }
    }
});


minusBtn.addEventListener("click", () => {
    if (mode === "ajax") return sendAjax("/decrement");
    if (mode === "polling") return sendAjax("/decrement");

    if (mode === "websocket") {
        if (websocket && websocket.readyState === WebSocket.OPEN) {
            websocket.send("dec");
        }
    }
});

modeRadios.forEach(radio => {
    radio.addEventListener("change", () => {

        mode = radio.value;
        currentModeDisplay.textContent = mode.toUpperCase();

        if (mode === "websocket") {
            startWebSocket();
            return;
        }

        
        if (websocket && websocket.readyState === WebSocket.OPEN) {
            websocket.close();
        }

        statusDisplay.textContent = "Deconnecte";
        statusDisplay.className = "status-badge disconnected";
    });
});



setInterval(async () => {
    if (mode === "polling") {
        const response = await fetch("/value");
        const data = await response.json();
        showCounter(data.counter);
    }
}, 5000);
