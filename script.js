/*
    =============================================================
    EVENT PLANNER - PROGETTO DIDATTICO JAVASCRIPT VANILLA
    =============================================================

    Obiettivi didattici di questo file:
    - selezionare elementi con querySelector() e querySelectorAll()
    - gestire una form complessa
    - creare elementi dinamicamente nel DOM
    - usare event bubbling ed event delegation
    - usare .closest() con elementi annidati
    - capire la differenza tra for...of e for...in

    Vincoli rispettati:
    - solo let e const
    - nessun var
    - nessun oggetto complesso
    - nessuna classe
    - nessun localStorage
    - solo DOM, array, stringhe e numeri
*/


// ============================================================
// 1. SELEZIONE DEGLI ELEMENTI PRINCIPALI DEL DOM
// ============================================================
// Usiamo solo querySelector() e querySelectorAll() come richiesto.

const eventForm = document.querySelector("#event-form");
const eventNameInput = document.querySelector("#event-name");
const eventDateInput = document.querySelector("#event-date");
const eventTimeInput = document.querySelector("#event-time");
const eventCategorySelect = document.querySelector("#event-category");
const maxParticipantsInput = document.querySelector("#max-participants");
const budgetInput = document.querySelector("#event-budget");
const budgetValue = document.querySelector("#budget-value");
const notesInput = document.querySelector("#event-notes");
const eventSummary = document.querySelector("#event-summary");

const guestNameInput = document.querySelector("#guest-name");
const guestRsvpSelect = document.querySelector("#guest-rsvp");
const addGuestButton = document.querySelector("#add-guest-btn");
const guestList = document.querySelector("#guest-list");
const guestCount = document.querySelector("#guest-count");
const guestEmptyState = document.querySelector("#guest-empty-state");
const guestSummaryDetails = document.querySelector("#guest-summary-details");


// ============================================================
// 2. VARIABILI SEMPLICI E ARRAY
// ============================================================
// Questo array contiene gli stati RSVP disponibili.
// È un array semplice di stringhe, quindi resta perfettamente
// dentro i vincoli del progetto.

const statusLabels = ["Confermato", "In attesa", "Annullato"];

// Questo numero serve per creare un id progressivo semplice
// da salvare nel dataset HTML di ogni invitato.
let nextGuestId = 1;


// ============================================================
// 3. FUNZIONI DI SUPPORTO
// ============================================================

function updateBudgetValue() {
    budgetValue.textContent = `${budgetInput.value} €`;
}


// ------------------------------------------------------------
// Questa funzione legge le checkbox selezionate.
//
// querySelectorAll() restituisce più elementi perché il selettore
// può trovare più checkbox contemporaneamente.
// Il risultato è una NodeList, cioè una piccola collezione di nodi DOM.
// ------------------------------------------------------------
function getSelectedExtrasText() {
    const checkedExtras = document.querySelectorAll(".extra-service:checked");
    const selectedExtras = [];

    // for...of è utile quando vogliamo leggere direttamente
    // i VALORI di una NodeList o di un array.
    for (const checkbox of checkedExtras) {
        selectedExtras.push(checkbox.value);
    }

    if (selectedExtras.length === 0) {
        return "Nessun extra selezionato";
    }

    return selectedExtras.join(", ");
}


// ------------------------------------------------------------
// Anche i radio button sono più di uno, quindi usiamo di nuovo
// querySelectorAll() per cercare quello selezionato.
// ------------------------------------------------------------
function getSelectedPriority() {
    // document.querySelector('input[name="priority"]:checked');
    const priorityRadioButtons = document.querySelectorAll('input[name="priority"]');

    for (const radio of priorityRadioButtons) {
        if (radio.checked) {
            return radio.value;
        }
    }

    return "Non indicata";
}


// ------------------------------------------------------------
// COME SCEGLIERE I PARAMETRI DI UNA FUNZIONE
//
// Questa funzione riceve solo i dati davvero necessari per creare
// il riepilogo. Non passiamo tutta la form o tutti gli input interi,
// perché la funzione deve svolgere un compito preciso.
// Passare solo i parametri utili rende la funzione più chiara,
// leggibile e riutilizzabile.
// ------------------------------------------------------------
function createEventSummaryHTML(
    name,
    date,
    time,
    category,
    maxPeople,
    budget,
    extras,
    priority,
    notes
) {
    const visibleName = name !== "" ? name : "Evento senza nome";
    const visibleDate = date !== "" ? date : "Data non inserita";
    const visibleTime = time !== "" ? time : "Ora non inserita";
    const visibleNotes = notes !== "" ? notes : "Nessuna nota aggiunta";

    return `
    <div>
        <p class="summary-title">Evento creato con successo</p>
        <ul class="summary-list">
            <li><strong>Nome:</strong> ${visibleName}</li>
            <li><strong>Data:</strong> ${visibleDate}</li>
            <li><strong>Ora:</strong> ${visibleTime}</li>
            <li><strong>Categoria:</strong> ${category}</li>
            <li><strong>Max partecipanti:</strong> ${maxPeople}</li>
            <li><strong>Budget:</strong> ${budget} €</li>
            <li><strong>Servizi extra:</strong> ${extras}</li>
            <li><strong>Priorità:</strong> ${priority}</li>
            <li><strong>Note:</strong> ${visibleNotes}</li>
        </ul>
    </div>
    `;
}


function getStatusClass(status) {
    if (status === "Confermato") {
        return "status-confirmed";
    }

    if (status === "Annullato") {
        return "status-cancelled";
    }

    return "status-pending";
}


function createGuestCardHTML(guestId, guestName, guestStatus) {
    const guestClass = getStatusClass(guestStatus);

    return `
    <article
        class="guest-card card ${guestClass}"
        data-guest-id="${guestId}"
        data-rsvp="${guestStatus}"
    >
        <div class="card-body">
            <div class="d-flex justify-content-between align-items-start gap-3 flex-wrap">
                <div>
                    <p class="mb-1 small text-secondary">Invitato #${guestId}</p>
                    <h3 class="h6 mb-1 guest-name">
                        ${guestName}
                    </h3>
                    <p class="mb-0 guest-status-text">
                        Stato: <span class="guest-status">${guestStatus}</span>
                    </p>
                </div>

                <div class="d-flex gap-2 flex-wrap">
                    <button type="button" class="btn btn-outline-primary btn-sm change-status-btn">
                        <span>🔄 Cambia stato</span>
                    </button>

                    <button type="button" class="btn btn-outline-danger btn-sm delete-guest-btn">
                        <span>🗑 Elimina</span>
                    </button>
                </div>
            </div>
        </div>
    </article>
    `;
}


function getNextStatus(currentStatus) {
    if (currentStatus === "Confermato") {
        return "In attesa";
    }

    if (currentStatus === "In attesa") {
        return "Annullato";
    }

    return "Confermato";
}


function updateGuestCounterAndSummary() {
    const guestCards = guestList.querySelectorAll(".guest-card");
    const totalGuests = guestCards.length;

    guestCount.textContent = totalGuests;

    if (totalGuests === 0) {
        guestEmptyState.classList.remove("d-none");
    } else {
        guestEmptyState.classList.add("d-none");
    }

    // Tre contatori semplici:
    // [0] Confermato
    // [1] In attesa
    // [2] Annullato
    const statusCounts = [0, 0, 0];
    const guestNames = [];

    // for...of si usa bene quando ci interessa leggere direttamente
    // ogni elemento della NodeList, uno alla volta.
    for (const card of guestCards) {
        const cardStatus = card.dataset.rsvp;
        const currentName = card.querySelector(".guest-name").textContent;

        guestNames.push(currentName);

        if (cardStatus === "Confermato") {
            statusCounts[0] = statusCounts[0] + 1;
        } else if (cardStatus === "In attesa") {
            statusCounts[1] = statusCounts[1] + 1;
        } else if (cardStatus === "Annullato") {
            statusCounts[2] = statusCounts[2] + 1;
        }
    }

    // for...in restituisce gli INDICI (o chiavi), non i valori diretti.
    // Su un array, quindi, restituisce 0, 1, 2...
    // È utile quando ci serve la posizione degli elementi.
    let statusListHtml = "<ul class='summary-list'>";

    for (const index in statusLabels) {
        statusListHtml += `<li><strong>${statusLabels[index]}:</strong> ${statusCounts[index]}</li>`;
    }

    statusListHtml += "</ul>";

    let guestNameListHtml = "";

    if (guestNames.length > 0) {
        guestNameListHtml = "<ul class='guest-name-list'>";

        for (const index in guestNames) {
            guestNameListHtml += `<li>${Number(index) + 1}. ${guestNames[index]}</li>`;
        }

        guestNameListHtml += "</ul>";
    } else {
        guestNameListHtml = "<p class='mb-0 text-secondary'>Nessun invitato presente.</p>";
    }

    guestSummaryDetails.innerHTML = `
        <p class="summary-title mb-2">Situazione invitati</p>
        <p class="mb-2"><strong>Totale invitati:</strong> ${totalGuests}</p>
        ${statusListHtml}
        <hr>
        <p class="mb-2"><strong>Nomi inseriti:</strong></p>
        ${guestNameListHtml}
    `;
}


// ============================================================
// 4. FUNZIONI DEGLI EVENT LISTENER
// ============================================================
// Tutti i listener usano funzioni dichiarate separatamente.
// In questo modo il codice è più leggibile e più didattico.

function handleBudgetInput() {
    updateBudgetValue();
}


function handleEventFormSubmit(event) {
    event.preventDefault();

    const eventName = eventNameInput.value.trim();
    const eventDate = eventDateInput.value;
    const eventTime = eventTimeInput.value;
    const eventCategory = eventCategorySelect.value;
    const maxParticipants = maxParticipantsInput.value;
    const budget = budgetInput.value;
    const notes = notesInput.value.trim();

    const extrasText = getSelectedExtrasText();
    const priorityText = getSelectedPriority();

    eventSummary.innerHTML = createEventSummaryHTML(
        eventName,
        eventDate,
        eventTime,
        eventCategory,
        maxParticipants,
        budget,
        extrasText,
        priorityText,
        notes
    );

    updateGuestCounterAndSummary();
}


function handleAddGuestClick() {
    const guestName = guestNameInput.value.trim();
    const guestStatus = guestRsvpSelect.value;

    if (guestName === "") {
        alert("Inserisci almeno il nome dell'invitato.");
        guestNameInput.focus();
        return;
    }

    const currentGuestId = nextGuestId;
    nextGuestId = nextGuestId + 1;

    const guestCardHTML = createGuestCardHTML(currentGuestId, guestName, guestStatus);
    guestList.insertAdjacentHTML("beforeend", guestCardHTML);

    guestNameInput.value = "";
    guestRsvpSelect.value = "In attesa";
    guestNameInput.focus();

    updateGuestCounterAndSummary();
}


function handleGuestListClick(event) {
    // EVENT BUBBLING:
    // quando clicchiamo su un elemento interno, l'evento parte
    // dall'elemento cliccato e poi risale verso i suoi contenitori.
    // Questo comportamento si chiama bubbling.

    // Grazie al bubbling possiamo usare la EVENT DELEGATION:
    // invece di mettere un listener su ogni pulsante, ne mettiamo
    // uno solo sul contenitore `guestList`.

    // .closest() è utile quando gli elementi sono annidati.
    // Se clicchiamo sullo <span> interno al bottone, event.target
    // potrebbe essere lo span e non il button.
    // closest() risale verso l'alto e trova il pulsante corretto.
    const deleteButton = event.target.closest(".delete-guest-btn");
    const changeStatusButton = event.target.closest(".change-status-btn");

    if (deleteButton) {
        const guestCardToRemove = deleteButton.closest(".guest-card");

        if (guestCardToRemove) {
            guestCardToRemove.remove();
            updateGuestCounterAndSummary();
        }

        return;
    }

    if (changeStatusButton) {
        const guestCardToUpdate = changeStatusButton.closest(".guest-card");

        if (!guestCardToUpdate) {
            return;
        }

        const currentStatus = guestCardToUpdate.dataset.rsvp;
        const newStatus = getNextStatus(currentStatus);

        guestCardToUpdate.dataset.rsvp = newStatus;
        guestCardToUpdate.querySelector(".guest-status").textContent = newStatus;

        guestCardToUpdate.classList.remove(
            "status-confirmed",
            "status-pending",
            "status-cancelled"
        );

        guestCardToUpdate.classList.add(getStatusClass(newStatus));

        updateGuestCounterAndSummary();
    }
}


// ============================================================
// 5. COLLEGAMENTO DEI LISTENER
// ============================================================

budgetInput.addEventListener("input", handleBudgetInput);
eventForm.addEventListener("submit", handleEventFormSubmit);
addGuestButton.addEventListener("click", handleAddGuestClick);
guestList.addEventListener("click", handleGuestListClick);


// ============================================================
// 6. AVVIO INIZIALE
// ============================================================

updateBudgetValue();
updateGuestCounterAndSummary();


/*
    =============================================================
    RIEPILOGO FINALE DEI CONCETTI STUDIATI
    =============================================================

    - querySelectorAll() restituisce più elementi quando il selettore 
    può trovare una collezione di nodi, come checkbox o radio.

    - for...of si usa quando vogliamo leggere direttamente i valori
    di un array o di una NodeList.

    - for...in si usa quando ci servono gli indici o le chiavi.

    - scegliere bene i parametri di una funzione significa passare
    solo i dati davvero necessari per quel compito.

    - il bubbling fa risalire l'evento dall'elemento cliccato
    verso i suoi contenitori.

    - l'event delegation sfrutta il bubbling per gestire molti
    elementi con un solo listener.

    - .closest() è molto utile quando clicchiamo elementi annidati,
    perché aiuta a trovare il bottone o la card corretta.
*/
