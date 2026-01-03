const todo = document.querySelector("#todo");
const inProgress = document.querySelector("#progress");
const done = document.querySelector("#done");
const modal = document.querySelector(".modal");
const modalBg = document.querySelector(".modal .bg");
let TaskName = "";
let TaskDescription = "";
const deleteTask = document.querySelectorAll(".task button");

const modalAddTaskBtn = document.querySelector("#modalAddTaskBtn");
const tasks = document.querySelectorAll(".task");
const addNewTask = document.querySelector("#addNewTask");
let taskThatIsBeignDragged = null;
let boardState = {
    todo: [],
    progress: [],
    done: []
};

const dropIndicator = document.createElement("div");
dropIndicator.className = "drop-indicator";


tasks.forEach((task) => {
    task.addEventListener("dragstart", () => {
        taskThatIsBeignDragged = task;
    })

});

function hover(column) {
    column.addEventListener("dragover", (e) => {
        e.preventDefault();

        const afterElement = getDropTarget(column, e.clientY);

        if (afterElement == null) {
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

    const container = column;

    animateReorder(container);

    if (afterElement) {
        column.insertBefore(taskThatIsBeignDragged, afterElement);
    } else {
        column.appendChild(taskThatIsBeignDragged);
    }

    requestAnimationFrame(() => animateReorder(container));

    dropIndicator.remove();
    updateCount();
});

    column.addEventListener("dragenter", () => {
        column.classList.add("dragClass");
    });

    column.addEventListener("dragleave", () => {
        column.classList.remove("dragClass");
    });

    for (const col in boardState) {
        const index = boardState[col].findIndex(t => t.id === id);
        if (index !== -1) {
            const [task] = boardState[col].splice(index, 1);
            boardState[item.id].push(task);
        }
    }

    saveBoard();
    renderBoard();
}



hover(todo);
hover(inProgress);
hover(done);

addNewTask.addEventListener("click", () => {
    modal.classList.add("modalActive");
}
)

modalBg.addEventListener("click", () => {
    modal.classList.remove("modalActive");
}
)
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

    modal.classList.remove("modalActive");
});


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



function updateCount() {
    const columns = document.querySelectorAll(".column");
    columns.forEach((col) => {
        let counter= col.querySelector(".count");
        let taskNumber=col.querySelectorAll(".task").length;
        counter.textContent=taskNumber;
    });
}
function loadBoard() {
    const saved = localStorage.getItem("kanban-board");
    if (saved) {
        boardState = JSON.parse(saved);
    }
}
loadBoard();

function saveBoard() {
    localStorage.setItem("kanban-board", JSON.stringify(boardState));
}
function renderBoard() {
    todo.querySelectorAll(".task").forEach(t => t.remove());
    inProgress.querySelectorAll(".task").forEach(t => t.remove());
    done.querySelectorAll(".task").forEach(t => t.remove());

    boardState.todo.forEach(task => createTask(task, todo));
    boardState.progress.forEach(task => createTask(task, inProgress));
    boardState.done.forEach(task => createTask(task, done));

    updateCount();
}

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
        taskThatIsBeignDragged = div;
    });

    column.appendChild(div);
}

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
function getInsertBeforeElement(container, mouseY) {
    const tasks = [...container.querySelectorAll(".task:not(.dragging)")];

    return tasks.find(task => {
        const box = task.getBoundingClientRect();
        return mouseY < box.top + box.height / 2;
    });
}
div.addEventListener("dragstart", () => {
    taskThatIsBeignDragged = div;
    div.classList.add("dragging");
});

div.addEventListener("dragend", () => {
    div.classList.remove("dragging");
});


function getDropTarget(container, mouseY) {
    const tasks = [...container.querySelectorAll(".task:not(.dragging)")];

    return tasks.find(task => {
        const box = task.getBoundingClientRect();
        return mouseY < box.top + box.height / 2;
    });
}
function animateReorder(container) {
    const items = [...container.querySelectorAll(".task")];

    const first = new Map();
    items.forEach(item => first.set(item, item.getBoundingClientRect()));

    requestAnimationFrame(() => {
        items.forEach(item => {
            const last = item.getBoundingClientRect();
            const dx = first.get(item).left - last.left;
            const dy = first.get(item).top - last.top;

            if (dx || dy) {
                item.style.transform = `translate(${dx}px, ${dy}px)`;
                item.getBoundingClientRect(); // force reflow
                item.style.transform = "";
            }
        });
    });
}

renderBoard();
