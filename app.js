
// CHALLENGE 1: Load and show the tasks

const taskForm = document.querySelector("#taskForm");
const taskInput = taskForm.querySelector('input[name="title"]');
const submitBtn = taskForm.querySelector('button[type="submit"]');
const statusEl = document.querySelector(".status");
const countEl = document.querySelector(".count");
const tasksList = document.querySelector(".tasks");

const API_URL = "https://jsonplaceholder.typicode.com/todos";
const TIMEOUT_MS = 5000;

function createTaskElement(task) {
    const li = document.createElement("li");

    li.textContent = task.title;

    if (task.completed) {
        li.classList.add("done");
    }

    return li;
}

function renderTasks(tasks) {
    tasksList.innerHTML = "";

    tasks.forEach(function(task) {
        const li = createTaskElement(task);
        tasksList.appendChild(li);
    });

    updateCount();
}

async function loadTasks() {
    statusEl.textContent = "Loading...";
    submitBtn.disabled = true;

    const controller = new AbortController();

    const timeoutId = setTimeout(function() {
        controller.abort();
    }, TIMEOUT_MS);

    try {
        const response = await fetch(`${API_URL}?userId=1`, {
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }

        const tasks = await response.json();

        renderTasks(tasks);

        statusEl.textContent = "";

        saveTasks();

    } catch (error) {
        console.error(error);

        statusEl.textContent = "Could not load tasks.";

        const retryBtn = document.createElement("button");

        retryBtn.textContent = "Retry";
        retryBtn.type = "button";

        retryBtn.addEventListener("click", loadTasks);

        statusEl.appendChild(retryBtn);

    } finally {
        clearTimeout(timeoutId);
        submitBtn.disabled = false;
    }
}


// CHALLENGE 2: Add a new task

taskForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") {
        return;
    }

    submitBtn.disabled = true;

    const controller = new AbortController();

    const timeoutId = setTimeout(function() {
        controller.abort();
    }, TIMEOUT_MS);

    try {
        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                title: title,
                completed: false,
                userId: 1
            }),

            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }

        const newTask = await response.json();

        const li = createTaskElement(newTask);

        tasksList.appendChild(li);

        taskInput.value = "";

        updateCount();
        saveTasks();

    } catch (error) {
        console.error(error);

    } finally {
        clearTimeout(timeoutId);
        submitBtn.disabled = false;
    }
});


// CHALLENGE 3: Mark tasks as done

tasksList.addEventListener("click", function(event) {
    if (event.target.tagName === "LI") {
        event.target.classList.toggle("done");

        updateCount();
        saveTasks();
    }
});

function updateCount() {
    const allTasks = tasksList.querySelectorAll("li");
    const doneTasks = tasksList.querySelectorAll("li.done");

    countEl.textContent = `${doneTasks.length} of ${allTasks.length} done`;
}


// CHALLENGE 4: Survive a refresh

function saveTasks() {
    const allItems = tasksList.querySelectorAll("li");

    const tasksData = Array.from(allItems).map(function(li) {
        return {
            title: li.textContent,
            completed: li.classList.contains("done")
        };
    });

    localStorage.setItem("tasks", JSON.stringify(tasksData));
}

function getSavedTasks() {
    try {
        const saved = localStorage.getItem("tasks");

        if (saved === null) {
            return null;
        }

        const tasks = JSON.parse(saved);

        if (Array.isArray(tasks)) {
            return tasks;
        }

    } catch (error) {
        console.error(error);
    }

    return null;
}

function init() {
    const savedTasks = getSavedTasks();

    if (savedTasks !== null) {
        renderTasks(savedTasks);
        statusEl.textContent = "";
    } else {
        loadTasks();
    }
}


// CHALLENGE 5: When things go wrong

init();
