// Mengambil elemen container utama
const cardsContainer = document.getElementById('cards-container');
const addCardBtn = document.getElementById('add-card-btn');

// Kaunter untuk memastikan setiap card mempunyai ID yang unik
let cardCounter = 0;

// Fungsi untuk menyimpan data ke Local Storage
function saveData() {
    const cards = [];
    const cardElements = document.querySelectorAll('.card');

    cardElements.forEach(card => {
        const id = card.id;
        const title = card.querySelector('.card-header input[type="text"]').value;
        const date = card.querySelector('.card-header input[type="date"]').value;

        const items = [];
        const itemRows = card.querySelectorAll('.item-row');

        itemRows.forEach(row => {
            const name = row.querySelector('.item-name').value;
            const price = row.querySelector('.item-price').value;
            items.push({ name, price });
        });

        cards.push({ id, title, date, items });
    });

    localStorage.setItem('expenseCards', JSON.stringify(cards));
}

// Fungsi untuk load data dari Local Storage
function loadData() {
    const savedData = localStorage.getItem('expenseCards');
    if (savedData) {
        const cards = JSON.parse(savedData);
        cards.forEach(cardData => {
            createCard(cardData.title, cardData.date, cardData.items);
        });
    } else {
        // Jika tiada data, create satu card default (optional, tapi requested flow kata user click add card)
        // Tapi untuk first time user, elok ada satu.
        // createCard('Card Pertama'); 
        // User request: "user click add card -> put a title...". 
        // So maybe empty is better? But let's stick to previous behavior of one default card if empty.
        // Actually, let's respect the "flow" strictly. If empty, show nothing.
    }
}

// Fungsi untuk mencipta Card baru
// items parameter adalah optional array of objects {name, price}
function createCard(cardTitle, cardDate = null, items = []) {
    cardCounter++;
    const cardId = `card-${cardCounter}`;

    // Dapatkan tarikh hari ini dalam format YYYY-MM-DD jika tiada date diberi
    const today = cardDate || new Date().toISOString().split('T')[0];

    // Mencipta elemen div untuk card
    const card = document.createElement('div');
    card.className = 'card';
    card.id = cardId;

    // HTML struktur dalaman card - Accordion Style
    card.innerHTML = `
        <div class="card-header" onclick="toggleCard('${cardId}', event)">
            <div class="form-group" onclick="event.stopPropagation()">
                <label>Tajuk</label>
                <input type="text" value="${cardTitle}" placeholder="Contoh: Belanja Dapur" oninput="saveData()">
            </div>
            <div class="form-group" onclick="event.stopPropagation()">
                <label>Tarikh</label>
                <input type="date" value="${today}" readonly>
            </div>
            <div class="card-header-actions" onclick="event.stopPropagation()">
                <button class="btn btn-header btn-add-item" onclick="addItem('${cardId}'); toggleCard('${cardId}', null, true)" title="Tambah Item">+</button>
                <button class="btn btn-header btn-delete" onclick="deleteCard('${cardId}')" title="Padam Card">🗑️</button>
            </div>
        </div>

        <div class="card-body" id="${cardId}-body">
            <div class="items-list" id="${cardId}-items">
                <!-- Item akan ditambah di sini -->
            </div>

            <div class="card-footer">
                <span>Total:</span>
                <span class="total-amount" id="${cardId}-total">RM 0.00</span>
            </div>
        </div>
    `;

    // Masukkan card ke dalam container
    cardsContainer.appendChild(card);

    // Jika ada items (dari loadData), masukkan. Jika tiada, tambah satu kosong.
    if (items.length > 0) {
        items.forEach(item => addItem(cardId, item.name, item.price));
    } else {
        addItem(cardId);
    }

    // Default collapsed for loaded cards? Or expanded?
    // Let's keep new cards expanded.

    saveData(); // Save selepas create
}

// Fungsi untuk toggle accordion
// forceExpand: boolean (optional) - jika true, paksa expand
function toggleCard(cardId, event, forceExpand = false) {
    // Jika event wujud, elakkan bubbling jika perlu (sudah dihandle di HTML onclick stopPropagation, tapi good practice)
    if (event) {
        // Check if clicked element is input or button, ignore toggle if so (handled by stopPropagation in HTML)
    }

    const cardBody = document.getElementById(`${cardId}-body`);
    if (forceExpand) {
        cardBody.classList.remove('collapsed');
    } else {
        cardBody.classList.toggle('collapsed');
    }
}

// Fungsi untuk memadam card
function deleteCard(cardId) {
    cardToDeleteId = cardId;
    deleteModal.classList.remove('hidden');
}

// Fungsi untuk menambah item ke dalam card spesifik
function addItem(cardId, name = '', price = '') {
    const itemsContainer = document.getElementById(`${cardId}-items`);

    const itemRow = document.createElement('div');
    itemRow.className = 'item-row';

    itemRow.innerHTML = `
        <input type="text" class="item-name" placeholder="Nama item" value="${name}" oninput="saveData()">
        <input type="number" class="item-price" placeholder="Harga" min="0" step="0.01" value="${price}" oninput="calculateTotal('${cardId}'); saveData()">
        <button class="btn btn-remove" onclick="removeItem(this, '${cardId}')">X</button>
    `;

    itemsContainer.appendChild(itemRow);

    // Jika ada price (dari loadData), kira total
    if (price) {
        calculateTotal(cardId);
    }

    saveData(); // Save selepas add item
}

// Fungsi untuk membuang item
function removeItem(button, cardId) {
    const itemRow = button.parentElement;
    itemRow.remove();
    calculateTotal(cardId); // Kira semula total selepas buang item
    saveData(); // Save selepas remove item
}

// Fungsi untuk mengira total bagi card spesifik
function calculateTotal(cardId) {
    const card = document.getElementById(cardId);
    // Cari semua input harga dalam card ini
    const priceInputs = card.querySelectorAll('.item-price');
    let total = 0;

    priceInputs.forEach(input => {
        const value = parseFloat(input.value);
        // Jika value adalah nombor yang sah, tambah ke total
        if (!isNaN(value)) {
            total += value;
        }
    });

    // Update paparan total
    const totalDisplay = document.getElementById(`${cardId}-total`);
    totalDisplay.textContent = `RM ${total.toFixed(2)}`;
}

// Modal Elements (Add Card)
const modal = document.getElementById('modal');
const newCardTitleInput = document.getElementById('new-card-title');
const cancelBtn = document.getElementById('cancel-btn');
const confirmBtn = document.getElementById('confirm-btn');

// Modal Elements (Delete Card)
const deleteModal = document.getElementById('delete-modal');
const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
const confirmDeleteBtn = document.getElementById('confirm-delete-btn');

let cardToDeleteId = null;

// Event listener untuk butang "Tambah Card" utama - Buka Modal
addCardBtn.addEventListener('click', () => {
    modal.classList.remove('hidden');
    newCardTitleInput.value = ''; // Clear input
    newCardTitleInput.focus();
});

// Event listener untuk butang "Batal" dalam modal tambah card
cancelBtn.addEventListener('click', () => {
    modal.classList.add('hidden');
});

// Event listener untuk butang "Simpan" dalam modal tambah card
confirmBtn.addEventListener('click', () => {
    const title = newCardTitleInput.value.trim();
    if (title) {
        createCard(title);
        modal.classList.add('hidden');
    } else {
        alert("Sila masukkan tajuk card.");
    }
});

// Event listener untuk butang "Batal" dalam modal delete
cancelDeleteBtn.addEventListener('click', () => {
    deleteModal.classList.add('hidden');
    cardToDeleteId = null;
});

// Event listener untuk butang "Padam" dalam modal delete
confirmDeleteBtn.addEventListener('click', () => {
    if (cardToDeleteId) {
        const card = document.getElementById(cardToDeleteId);
        if (card) {
            card.remove();
            saveData();
        }
        deleteModal.classList.add('hidden');
        cardToDeleteId = null;
    }
});

// Close modals if clicking outside content
window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.add('hidden');
    }
    if (e.target === deleteModal) {
        deleteModal.classList.add('hidden');
        cardToDeleteId = null;
    }
});

// Load data bila page load
loadData();
