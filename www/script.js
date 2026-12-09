
// SMARTSTUDY PROFESSIONAL 2.0

// STORAGE

function loadData(key, fallback = []) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch (error) {
    return fallback;
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function showMessage(message) {
  const toast = document.getElementById("toast");

  if (!toast) return;

  toast.textContent = message;
  toast.style.display = "block";

  clearTimeout(showMessage.timeout);

  showMessage.timeout = setTimeout(() => {
    toast.style.display = "none";
  }, 2500);
}

// THEME

function toggleTheme() {
  document.body.classList.toggle("dark-mode");

  const dark = document.body.classList.contains("dark-mode");

  localStorage.setItem("smartStudyTheme", dark ? "dark" : "light");

  document.getElementById("themeToggle").textContent =
    dark ? "☀️" : "🌙";

  showMessage(dark ? "Dark mode enabled!" : "Light mode enabled!");
}

function loadTheme() {
  const savedTheme = localStorage.getItem("smartStudyTheme");

  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    document.getElementById("themeToggle").textContent = "☀️";
  }
}

// TASK MANAGER

let tasks = loadData("smartStudyTasks");

function handleAddTask() {
  const input = document.getElementById("taskInput");
  const value = input.value.trim();

  if (!value) {
    showMessage("Please enter a task!");
    return;
  }

  tasks.push({
    id: Date.now(),
    text: value,
    completed: false
  });

  saveData("smartStudyTasks", tasks);

  input.value = "";
  renderTasks();
  showMessage("Task added successfully!");
}

function completeTask(id) {
  tasks = tasks.map(task => {
    if (task.id === id) {
      task.completed = !task.completed;
    }
    return task;
  });

  saveData("smartStudyTasks", tasks);
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);

  saveData("smartStudyTasks", tasks);
  renderTasks();
  showMessage("Task deleted!");
}

function renderTasks() {
  const list = document.getElementById("taskList");
  list.innerHTML = "";

  if (tasks.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No tasks yet. Add your first task!";
    list.appendChild(empty);
  }

  tasks.forEach(task => {
    const li = document.createElement("li");

    const name = document.createElement("span");
    name.textContent = task.text;

    if (task.completed) {
      name.classList.add("done");
    }

    const complete = document.createElement("button");
    complete.textContent = task.completed ? "Undo" : "Complete";
    complete.onclick = () => completeTask(task.id);

    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.onclick = () => deleteTask(task.id);

    li.append(name, complete, remove);
    list.appendChild(li);
  });

  updateDashboard();
}

// DASHBOARD AND ANALYTICS

function updateDashboard() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const pending = total - completed;

  const percentage = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  document.getElementById("totalTasks").textContent = total;
  document.getElementById("completedTasks").textContent = completed;
  document.getElementById("pendingTasks").textContent = pending;

  document.getElementById("progressPercent").textContent =
    percentage + "%";

  document.getElementById("progressBar").style.width =
    percentage + "%";

  document.getElementById("analyticsPercent").textContent =
    percentage + "%";

  document.getElementById("analyticsBar").style.width =
    percentage + "%";

  const message = document.getElementById("analyticsMessage");

  if (total === 0) {
    message.textContent =
      "Add tasks and complete them to see your progress.";
  } else if (percentage === 100) {
    message.textContent =
      "Amazing! You completed all your tasks. Great work!";
  } else if (percentage >= 50) {
    message.textContent =
      "Great progress! Keep going and finish your remaining tasks.";
  } else {
    message.textContent =
      "You are getting started. Every completed task counts!";
  }
}

// WEEKLY TIMETABLE

let schedules = loadData("smartStudySchedules");

const days = [
  "Monday", "Tuesday", "Wednesday",
  "Thursday", "Friday", "Saturday", "Sunday"
];

function addSchedule() {
  const subject = document.getElementById("subjectInput").value.trim();
  const day = document.getElementById("dayInput").value;
  const start = document.getElementById("startTime").value;
  const end = document.getElementById("endTime").value;

  if (!subject || !day || !start || !end) {
    showMessage("Please complete all fields!");
    return;
  }

  if (end <= start) {
    showMessage("End time must be after start time!");
    return;
  }

  schedules.push({
    id: Date.now(),
    subject,
    day,
    start,
    end
  });

  saveData("smartStudySchedules", schedules);

  document.getElementById("subjectInput").value = "";
  document.getElementById("dayInput").value = "";
  document.getElementById("startTime").value = "";
  document.getElementById("endTime").value = "";

  renderSchedules();
  showMessage("Schedule added!");
}

function deleteSchedule(id) {
  schedules = schedules.filter(item => item.id !== id);

  saveData("smartStudySchedules", schedules);
  renderSchedules();
  showMessage("Schedule deleted!");
}

function editSchedule(id) {
  const item = schedules.find(s => s.id === id);

  if (!item) return;

  const newSubject = prompt("Enter new subject name:", item.subject);

  if (newSubject === null) return;

  if (!newSubject.trim()) {
    showMessage("Subject cannot be empty!");
    return;
  }

  item.subject = newSubject.trim();

  saveData("smartStudySchedules", schedules);
  renderSchedules();
  showMessage("Schedule updated!");
}

function renderSchedules() {
  const container = document.getElementById("scheduleList");
  container.innerHTML = "";

  if (schedules.length === 0) {
    container.textContent = "No study sessions added yet.";
    return;
  }

  days.forEach(day => {
    const dayItems = schedules
      .filter(item => item.day === day)
      .sort((a, b) => a.start.localeCompare(b.start));

    if (dayItems.length === 0) return;

    const heading = document.createElement("h3");
    heading.className = "schedule-day";
    heading.textContent = day;

    container.appendChild(heading);

    dayItems.forEach(item => {
      const card = document.createElement("div");
      card.className = "schedule-card";

      const subject = document.createElement("strong");
      subject.textContent = item.subject;

      const time = document.createElement("p");
      time.textContent = item.start + " - " + item.end;

      const edit = document.createElement("button");
      edit.textContent = "Edit";
      edit.onclick = () => editSchedule(item.id);

      const remove = document.createElement("button");
      remove.textContent = "Delete";
      remove.onclick = () => deleteSchedule(item.id);

      card.append(subject, time, edit, remove);
      container.appendChild(card);
    });
  });
}

// STUDY GOALS

let goals = loadData("smartStudyGoals");

function addGoal() {
  const input = document.getElementById("goalInput");
  const value = input.value.trim();

  if (!value) {
    showMessage("Please enter a goal!");
    return;
  }

  goals.push({
    id: Date.now(),
    text: value,
    completed: false
  });

  saveData("smartStudyGoals", goals);

  input.value = "";
  renderGoals();
  showMessage("Goal added!");
}

function toggleGoal(id) {
  goals = goals.map(goal => {
    if (goal.id === id) {
      goal.completed = !goal.completed;
    }
    return goal;
  });

  saveData("smartStudyGoals", goals);
  renderGoals();
}

function deleteGoal(id) {
  goals = goals.filter(goal => goal.id !== id);

  saveData("smartStudyGoals", goals);
  renderGoals();
  showMessage("Goal deleted!");
}

function renderGoals() {
  const list = document.getElementById("goalList");
  list.innerHTML = "";

  if (goals.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No goals yet. Add your first study goal!";
    list.appendChild(empty);
  }

  goals.forEach(goal => {
    const li = document.createElement("li");

    const name = document.createElement("span");
    name.textContent = goal.text;

    if (goal.completed) {
      name.classList.add("done");
    }

    const complete = document.createElement("button");
    complete.textContent = goal.completed ? "Undo" : "Done";
    complete.onclick = () => toggleGoal(goal.id);

    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.onclick = () => deleteGoal(goal.id);

    li.append(name, complete, remove);
    list.appendChild(li);
  });
}

// STUDY TIMER

let timerSeconds = 25 * 60;
let timerInterval = null;

function updateTimerDisplay() {
  const minutes = Math.floor(timerSeconds / 60);
  const seconds = timerSeconds % 60;

  document.getElementById("timerDisplay").textContent =
    String(minutes).padStart(2, "0") + ":" +
    String(seconds).padStart(2, "0");
}

function startTimer() {
  if (timerInterval !== null) return;

  if (timerSeconds === 0) {
    showMessage("Please reset the timer first!");
    return;
  }

  timerInterval = setInterval(() => {
    timerSeconds--;
    updateTimerDisplay();

    if (timerSeconds <= 0) {
      pauseTimer();
      showMessage("Study session completed! Great work!");
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer() {
  pauseTimer();
  timerSeconds = 25 * 60;
  updateTimerDisplay();
  showMessage("Timer reset!");
}

// STUDY NOTES

function saveNotes() {
  const notes = document.getElementById("notesInput").value;

  localStorage.setItem("smartStudyNotes", notes);

  document.getElementById("notesMessage").textContent =
    "Notes saved successfully!";

  showMessage("Your notes have been saved!");
}

// STUDENT PROFILE

function loadProfile() {
  const profile = loadData("smartStudyProfile", {});

  document.getElementById("profileName").value =
    profile.name || "";

  document.getElementById("profileSchool").value =
    profile.school || "";

  const avatar = document.querySelector(".avatar");

  if (profile.name) {
    avatar.textContent = profile.name.charAt(0).toUpperCase();
  }
}

function saveProfile() {
  const name = document.getElementById("profileName").value.trim();
  const school = document.getElementById("profileSchool").value.trim();

  if (!name) {
    showMessage("Please enter your name!");
    return;
  }

  const profile = { name, school };

  saveData("smartStudyProfile", profile);

  document.querySelector(".avatar").textContent =
    name.charAt(0).toUpperCase();

  document.getElementById("profileMessage").textContent =
    "Profile saved successfully!";

  showMessage("Your profile has been saved!");
}

function showProfile() {
  document.getElementById("profile").scrollIntoView({
    behavior: "smooth"
  });
}

// INITIALIZE APPLICATION

document.addEventListener("DOMContentLoaded", () => {
  loadTheme();
  loadProfile();

  renderTasks();
  renderSchedules();
  renderGoals();

  updateTimerDisplay();

  document.getElementById("notesInput").value =
    localStorage.getItem("smartStudyNotes") || "";
});
