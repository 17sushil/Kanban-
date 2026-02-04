// DOM REFERENCES
const todo = document.querySelector("#todo");
const inProgress = document.querySelector("#progress");
const done = document.querySelector("#done");

const modal = document.querySelector(".modal");
const modalBg = document.querySelector(".modal .bg");
const modalAddTaskBtn = document.querySelector("#modalAddTaskBtn");
const addNewTask = document.querySelector("#addNewTask");

let taskThatIsBeingDragged = null;


// BOARD STATE

let boardState = {
    todo: [],
    progress: [],
    done: []
};

// LOCAL STORAGE

function loadBoard() {
    const saved = localStorage.getItem("kanban-board");
    if (saved) {
        boardState = JSON.parse(saved);
    }
}

function saveBoard() {
    localStorage.setItem("kanban-board", JSON.stringify(boardState));
}

// MODAL HANDLING
addNewTask.addEventListener("click", () => {
    modal.classList.add("modalActive");
});

modalBg.addEventListener("click", () => {
    modal.classList.remove("modalActive");
});

modalAddTaskBtn.addEventListener("click", (e) => {
    e.preventDefault();

    const name = document.querySelector("#taskName").value.trim();
    const description = document.querySelector("#taskDescription").value.trim();

    if (!name) return;

    const task = {
        id: Date.now(),
        name,
        description
    };

    boardState.todo.push(task);
    saveBoard();
    renderBoard();

    document.querySelector("#taskName").value = "";
    document.querySelector("#taskDescription").value = "";
    modal.classList.remove("modalActive");
});


// TASK CREATION

function createTask(task, column) {
    const div = document.createElement("div");
    div.className = "task";
    div.draggable = true;
    div.dataset.id = task.id;

    div.innerHTML = `
        <h2>${task.name}</h2>
        <p>${task.description}</p>
        <button class="delete-btn">Delete</button>
    `;

    div.addEventListener("dragstart", () => {
        taskThatIsBeingDragged = div;
        div.classList.add("dragging");
    });

    div.addEventListener("dragend", () => {
        div.classList.remove("dragging");
        taskThatIsBeingDragged = null;
    });

    column.appendChild(div);
}


// RENDER BOARD
function renderBoard() {
    [todo, inProgress, done].forEach(col =>
        col.querySelectorAll(".task").forEach(t => t.remove())
    );

    boardState.todo.forEach(task => createTask(task, todo));
    boardState.progress.forEach(task => createTask(task, inProgress));
    boardState.done.forEach(task => createTask(task, done));

    updateCount();
}

// COUNTER
function updateCount() {
    document.querySelectorAll(".column").forEach(col => {
        const counter = col.querySelector(".count");
        const count = col.querySelectorAll(".task").length;
        counter.textContent = count;
    });
}

// DELETE TASK

document.addEventListener("click", (e) => {
    if (!e.target.classList.contains("delete-btn")) return;

    const taskEl = e.target.closest(".task");
    const id = Number(taskEl.dataset.id);

    for (const col in boardState) {
        boardState[col] = boardState[col].filter(t => t.id !== id);
    }

    saveBoard();
    renderBoard();
});

// DRAG & DROP
const dropIndicator = document.createElement("div");
dropIndicator.className = "drop-indicator";

function enableDrop(column) {
    column.addEventListener("dragover", (e) => {
        e.preventDefault();
        const afterElement = getDropTarget(column, e.clientY);
        if (!afterElement) {
            column.appendChild(dropIndicator);
        } else {
            column.insertBefore(dropIndicator, afterElement);
        }
    });

    column.addEventListener("dragleave", () => {
        dropIndicator.remove();
    });

    column.addEventListener("drop", () => {
        const afterElement = dropIndicator.nextSibling;

        if (afterElement) {
            column.insertBefore(taskThatIsBeingDragged, afterElement);
        } else {
            column.appendChild(taskThatIsBeingDragged);
        }

        dropIndicator.remove();
        syncBoardState();
        saveBoard();
        updateCount();
    });

    column.addEventListener("dragenter", () => {
        column.classList.add("dragClass");
    });

    column.addEventListener("dragleave", () => {
        column.classList.remove("dragClass");
    });
}

enableDrop(todo);
enableDrop(inProgress);
enableDrop(done);


// STATE SYNC (IMPORTANT)

function syncBoardState() {
    boardState = {
        todo: [],
        progress: [],
        done: []
    };

    document.querySelectorAll("#todo .task").forEach(task =>
        boardState.todo.push(extractTask(task))
    );

    document.querySelectorAll("#progress .task").forEach(task =>
        boardState.progress.push(extractTask(task))
    );

    document.querySelectorAll("#done .task").forEach(task =>
        boardState.done.push(extractTask(task))
    );
}

function extractTask(taskEl) {
    return {
        id: Number(taskEl.dataset.id),
        name: taskEl.querySelector("h2").textContent,
        description: taskEl.querySelector("p").textContent
    };
}

// DROP TARGET HELPER

function getDropTarget(container, mouseY) {
    const tasks = [...container.querySelectorAll(".task:not(.dragging)")];

    return tasks.find(task => {
        const box = task.getBoundingClientRect();
        return mouseY < box.top + box.height / 2;
    });
}

// INIT

loadBoard();
renderBoard();