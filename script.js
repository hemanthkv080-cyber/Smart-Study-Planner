
// ==================================
// TASK MANAGEMENT
// ==================================

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ==================================
// POMODORO TIMER VARIABLES
// ==================================

let timeLeft = 25 * 60;
let timerInterval = null;

// ==================================
// DISPLAY TASKS
// ==================================

function displayTasks() {
    let taskList = document.getElementById("taskList");

    if (!taskList) return;

    taskList.innerHTML = "";

    let search = document.getElementById("searchInput")?.value.toLowerCase() || "";
    let filter = document.getElementById("taskFilter")?.value || "all";

    tasks.forEach((item, index) => {

        let matchesSearch =
            item.subject.toLowerCase().includes(search) ||
            item.task.toLowerCase().includes(search);

        let matchesFilter =
            filter === "all" ||
            (filter === "pending" && !item.completed) ||
            (filter === "completed" && item.completed);

        if (!matchesSearch || !matchesFilter) return;

        let newTask = document.createElement("div");
        newTask.className = "task-item";

        let heading = document.createElement("h3");
        heading.textContent = item.subject;

        let details = document.createElement("p");
        details.textContent = "Task: " + item.task;

        let date = document.createElement("p");
        date.textContent = "Deadline: " + item.deadline;

        let priority = document.createElement("p");
        priority.textContent = "Priority: " + item.priority;

        let status = document.createElement("p");
        status.textContent = item.completed ? "Completed" : "Pending";

        // Complete button
        let completeButton = document.createElement("button");

        completeButton.textContent = item.completed
            ? "Completed"
            : "Mark as Completed";

        completeButton.disabled = item.completed;

        completeButton.onclick = function() {
            tasks[index].completed = true;
            saveTasks();
            displayTasks();
        };

        // Delete button
        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete Task";

        deleteButton.onclick = function() {
            tasks.splice(index, 1);
            saveTasks();
            displayTasks();
        };

        // Edit button
        let editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.onclick = function() {
            editTask(index);
        };

        newTask.append(
            heading,
            details,
            date,
            priority,
            status,
            completeButton,
            deleteButton,
            editButton
        );

        taskList.appendChild(newTask);
    });

    updateDashboardCounts();
    displayDeadlineReminders();
}

// ==================================
// ADD NEW TASK
// ==================================

function addTask() {

    let subject = document.getElementById("subject").value.trim();
    let task = document.getElementById("task").value.trim();
    let deadline = document.getElementById("deadline").value;
    let priority = document.getElementById("priority").value;

    if (!subject || !task || !deadline) {
        alert("Please fill all the fields!");
        return;
    }

    tasks.push({
        subject: subject,
        task: task,
        deadline: deadline,
        priority: priority,
        completed: false
    });

    saveTasks();
    displayTasks();

    document.getElementById("subject").value = "";
    document.getElementById("task").value = "";
    document.getElementById("deadline").value = "";
}

// ==================================
// EDIT TASK
// ==================================

function editTask(index) {

    let item = tasks[index];

    let newSubject = prompt("Enter subject:", item.subject);
    if (newSubject === null || newSubject.trim() === "") return;

    let newTask = prompt("Enter task:", item.task);
    if (newTask === null || newTask.trim() === "") return;

    let newDeadline = prompt(
        "Enter deadline (YYYY-MM-DD):",
        item.deadline
    );

    if (newDeadline === null || newDeadline.trim() === "") return;

    let newPriority = prompt(
        "Enter priority (High, Medium, Low):",
        item.priority
    );

    if (newPriority === null || newPriority.trim() === "") return;

    tasks[index].subject = newSubject.trim();
    tasks[index].task = newTask.trim();
    tasks[index].deadline = newDeadline.trim();
    tasks[index].priority = newPriority.trim();

    saveTasks();
    displayTasks();
}

// ==================================
// DASHBOARD COUNTS
// ==================================

function updateDashboardCounts() {

    let subjects = new Set(
        tasks.map(item => item.subject.trim().toLowerCase())
    );

    let pending = tasks.filter(
        item => !item.completed
    ).length;

    let completed = tasks.filter(
        item => item.completed
    ).length;

    document.getElementById("totalSubjects").textContent = subjects.size;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;

    updateProgress();
}

// ==================================
// STUDY PROGRESS TRACKER
// ==================================

function updateProgress() {

    let total = tasks.length;

    let completed = tasks.filter(function(item) {
        return item.completed === true;
    }).length;

    let percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    let progressBar = document.getElementById("progressBar");
    let progressText = document.getElementById("progressText");

    if (progressBar && progressText) {
        progressBar.style.width = percentage + "%";
        progressText.textContent = percentage + "% Completed";
    }
}

// ==================================
// POMODORO TIMER
// ==================================

function updateTimerDisplay() {

    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;

    let timerDisplay = document.getElementById("timer");

    if (timerDisplay) {
        timerDisplay.textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(seconds).padStart(2, "0");
    }
}

function startTimer() {

    if (timerInterval !== null || timeLeft === 0) {
        return;
    }

    timerInterval = setInterval(function() {

        if (timeLeft > 0) {
            timeLeft--;
            updateTimerDisplay();
        }

        if (timeLeft === 0) {
            clearInterval(timerInterval);
            timerInterval = null;

            alert("Study session completed! Great work!");
        }

    }, 1000);
}

function pauseTimer() {

    clearInterval(timerInterval);
    timerInterval = null;
}

function resetTimer() {

    clearInterval(timerInterval);
    timerInterval = null;

    timeLeft = 25 * 60;

    updateTimerDisplay();
}

// ==================================
// SUBJECT-WISE STUDY TIMETABLE
// ==================================

let schedules = JSON.parse(
    localStorage.getItem("schedules")
) || [];

function saveSchedules() {
    localStorage.setItem("schedules", JSON.stringify(schedules));
}

// Add schedule
function addSchedule() {

    let subject = document.getElementById("scheduleSubject").value.trim();
    let time = document.getElementById("studyTime").value;
    let topic = document.getElementById("studyTopic").value.trim();

    if (!subject || !time || !topic) {
        alert("Please fill all timetable fields!");
        return;
    }

    schedules.push({
        subject: subject,
        time: time,
        topic: topic
    });

    saveSchedules();
    displaySchedules();

    document.getElementById("scheduleSubject").value = "";
    document.getElementById("studyTime").value = "";
    document.getElementById("studyTopic").value = "";
}

// Display timetable
function displaySchedules() {

    let scheduleList = document.getElementById("scheduleList");

    if (!scheduleList) return;

    scheduleList.innerHTML = "";

    schedules.forEach((item, index) => {

        let div = document.createElement("div");
        div.className = "task-item";

        let heading = document.createElement("h3");
        heading.textContent = item.subject;

        let time = document.createElement("p");
        time.textContent = "Study Time: " + item.time;

        let topic = document.createElement("p");
        topic.textContent = "Topic: " + item.topic;

        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.onclick = function() {
            schedules.splice(index, 1);
            saveSchedules();
            displaySchedules();
        };

        div.append(heading, time, topic, deleteButton);

        scheduleList.appendChild(div);
    });
}

// ==================================
// DEADLINE REMINDERS
// ==================================

function displayDeadlineReminders() {

    let reminderList = document.getElementById("deadlineReminders");

    if (!reminderList) return;

    reminderList.innerHTML = "";

    let today = new Date();
    today.setHours(0, 0, 0, 0);

    let pendingTasks = tasks.filter(
        item => !item.completed
    );

    if (pendingTasks.length === 0) {
        reminderList.textContent = "No pending deadlines!";
        return;
    }

    pendingTasks.forEach(item => {

        let deadline = new Date(item.deadline + "T00:00:00");

        let message = "";

        if (deadline < today) {
            message = "Overdue!";
        } else if (deadline.getTime() === today.getTime()) {
            message = "Due Today!";
        } else {
            message = "Upcoming Deadline";
        }

        let reminder = document.createElement("div");
        reminder.className = "task-item";

        let heading = document.createElement("h3");
        heading.textContent = item.subject;

        let details = document.createElement("p");
        details.textContent = "Task: " + item.task;

        let date = document.createElement("p");
        date.textContent = "Deadline: " + item.deadline;

        let status = document.createElement("p");
        status.textContent = message;

        reminder.append(heading, details, date, status);

        reminderList.appendChild(reminder);
    });
}

// ==================================
// DAILY STUDY GOAL
// ==================================

function saveGoal() {

    let goalInput = document.getElementById("studyGoal").value;
    let studiedInput = document.getElementById("studiedMinutes").value;

    let goal = Number(goalInput);
    let studied = Number(studiedInput);

    if (
        goalInput === "" ||
        studiedInput === "" ||
        goal <= 0 ||
        studied < 0
    ) {
        alert("Please enter valid minutes!");
        return;
    }

    let percentage = Math.min((studied / goal) * 100, 100);

    document.getElementById("goalResult").textContent =
        "You completed " + percentage.toFixed(0) +
        "% of your daily goal!";
}

// ==================================
// DARK MODE
// ==================================

function toggleDarkMode() {

    document.body.classList.toggle("dark-mode");

    let button = document.getElementById("darkModeBtn");

    if (document.body.classList.contains("dark-mode")) {

        button.textContent = "☀️ Light Mode";
        localStorage.setItem("darkMode", "enabled");

    } else {

        button.textContent = "🌙 Dark Mode";
        localStorage.setItem("darkMode", "disabled");
    }
}

// Restore saved theme
if (localStorage.getItem("darkMode") === "enabled") {

    document.body.classList.add("dark-mode");

    let button = document.getElementById("darkModeBtn");

    if (button) {
        button.textContent = "☀️ Light Mode";
    }
}

// ==================================
// SEARCH AND FILTER TASKS
// ==================================

function searchTasks() {
    displayTasks();
}

function filterTasks() {
    displayTasks();
}

// ==================================
// DOWNLOAD STUDY REPORT
// ==================================

function downloadReport() {

    let report = "SMART STUDY PLANNER REPORT\n";
    report += "============================\n\n";

    report += "Total Tasks: " + tasks.length + "\n";

    let completed = tasks.filter(item => item.completed).length;
    let pending = tasks.length - completed;

    report += "Completed Tasks: " + completed + "\n";
    report += "Pending Tasks: " + pending + "\n\n";

    report += "TASK DETAILS\n";
    report += "----------------------------\n";

    tasks.forEach((item, index) => {

        report += "\nTask " + (index + 1) + "\n";
        report += "Subject: " + item.subject + "\n";
        report += "Task: " + item.task + "\n";
        report += "Deadline: " + item.deadline + "\n";
        report += "Priority: " + item.priority + "\n";

        report += "Status: " +
            (item.completed ? "Completed" : "Pending") + "\n";
    });

    let blob = new Blob([report], { type: "text/plain" });

    let link = document.createElement("a");
    let url = URL.createObjectURL(blob);

    link.href = url;
    link.download = "Study_Report.txt";

    link.click();

    URL.revokeObjectURL(url);
}

// ==================================
// CLEAR ALL TASKS
// ==================================

function clearAllTasks() {

    if (tasks.length === 0) {
        alert("No tasks available!");
        return;
    }

    let confirmDelete = confirm(
        "Are you sure you want to delete all tasks?"
    );

    if (confirmDelete) {

        tasks = [];

        saveTasks();
        displayTasks();

        alert("All tasks deleted successfully!");
    }
}

// ==================================
// DOWNLOAD TIMETABLE
// ==================================

function downloadTimetable() {

    if (schedules.length === 0) {
        alert("No timetable available!");
        return;
    }

    let report = "MY STUDY TIMETABLE\n";
    report += "====================\n\n";

    schedules.forEach((item, index) => {

        report += "Schedule " + (index + 1) + "\n";
        report += "Subject: " + item.subject + "\n";
        report += "Study Time: " + item.time + "\n";
        report += "Topic: " + item.topic + "\n\n";
    });

    let blob = new Blob([report], {
        type: "text/plain"
    });

    let link = document.createElement("a");
    let url = URL.createObjectURL(blob);

    link.href = url;
    link.download = "My_Study_Timetable.txt";

    link.click();

    URL.revokeObjectURL(url);
}

// ==================================
// INITIALIZE APPLICATION
// ==================================

displayTasks();
displaySchedules();
updateTimerDisplay();
