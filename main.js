
document.addEventListener("DOMContentLoaded", () => {
  const teammateInput = document.getElementById("teammateName");
  const teammateSelector = document.getElementById("teammateSelector");
  const taskInput = document.getElementById("taskName");
  const dueDateInput = document.getElementById("dueDate");
  const taskList = document.getElementById("taskList");
  const resetButton = document.getElementById("reset");
  const clearButton = document.getElementById("deleteCompleted");

  function saveState() {
    const state = { teammates: [], tasks: [] };

    state.teammates = Array.from(teammateSelector.options)
      .filter(opt => opt.value !== "")
      .map(opt => opt.value);

    const sections = document.querySelectorAll("div[id^='section-']");
    sections.forEach(section => {
      const teammate = section.querySelector("h3").textContent;
      const taskCards = section.querySelectorAll(".task-card");
      taskCards.forEach(card => {
        state.tasks.push({
          teammate: teammate,
          text: card.querySelector("span").textContent,
          dueDate: card.getAttribute("data-duedate"),
          completed: card.querySelector("input[type='checkbox']").checked
        });
      });
    });

    localStorage.setItem("todoAppState", JSON.stringify(state));
  }

  function loadState() {
    const saved = localStorage.getItem("todoAppState");
    if (!saved) return;
    const state = JSON.parse(saved);

    teammateSelector.innerHTML = "";
    const placeholder = document.createElement("option");
    placeholder.textContent = "Assign to";
    placeholder.value = "";
    placeholder.disabled = true;
    placeholder.selected = true;
    teammateSelector.appendChild(placeholder);

    state.teammates.forEach(name => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      teammateSelector.appendChild(option);
    });

    taskList.innerHTML = "";
    if (state.tasks.length === 0) {
      taskList.innerHTML = `<p>No tasks right now. Please add a teammate and assign a task again!</p>`;
      return;
    }

    state.tasks.forEach(task => {
      let teammateSection = document.getElementById(`section-${task.teammate}`);
      if (!teammateSection) {
        teammateSection = document.createElement("div");
        teammateSection.id = `section-${task.teammate}`;
        const heading = document.createElement("h3");
        heading.textContent = task.teammate;
        teammateSection.appendChild(heading);

        const taskContainer = document.createElement("div");
        taskContainer.classList.add("task-container");
        teammateSection.appendChild(taskContainer);

        taskList.appendChild(teammateSection);
      }

      const taskContainer = teammateSection.querySelector(".task-container");

      const taskCard = document.createElement("div");
      taskCard.classList.add("task-card");
      taskCard.setAttribute("data-duedate", task.dueDate);
      taskCard.innerHTML = `
        <span>${task.text}</span>
        <span class="due-date">Due: ${task.dueDate}</span>
        <input type="checkbox" class="checkmark-btn" ${task.completed ? "checked" : ""}>
      `;
      taskContainer.appendChild(taskCard);
    });
  }

  window.addTeammate = function () {
    const name = teammateInput.value.trim();

    if (!name) {
      alert("Please enter a teammate name.");
      return;
    }

    const exists = Array.from(teammateSelector.options).some(
      (option) => option.value === name
    );
    if (exists) {
      alert(`${name} already exists!`);
      return;
    }

    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    teammateSelector.appendChild(option);

    let options = Array.from(teammateSelector.options).sort((a, b) =>
      a.text.localeCompare(b.text)
    );

    teammateSelector.innerHTML = "";
    const placeholder = document.createElement("option");
    placeholder.textContent = "Assign to";
    placeholder.value = "";
    placeholder.disabled = true;
    placeholder.selected = true;
    teammateSelector.appendChild(placeholder);

    options.forEach((opt) => {
      if (opt.value !== "") teammateSelector.appendChild(opt);
    });

    teammateInput.value = "";
    saveState();
  };

  window.addTask = function () {
    const teammate = teammateSelector.value;
    const taskText = taskInput.value.trim();
    const dueDate = dueDateInput.value;

    if (!teammate) {
      alert("Please select a teammate.");
      return;
    }

    if (!taskText) {
      alert("Please enter a task.");
      return;
    }

    if (!dueDate) {
      alert("Please select a due date.");
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);

    if (due < today) {
      alert("Due date cannot be earlier than today.");
      return;
    }

    const placeholderMsg = taskList.querySelector("p");
    if (placeholderMsg) placeholderMsg.remove();

    let teammateSection = document.getElementById(`section-${teammate}`);
    if (!teammateSection) {
      teammateSection = document.createElement("div");
      teammateSection.id = `section-${teammate}`;
      const heading = document.createElement("h3");
      heading.textContent = teammate;
      teammateSection.appendChild(heading);

      const taskContainer = document.createElement("div");
      taskContainer.classList.add("task-container");
      teammateSection.appendChild(taskContainer);

      taskList.appendChild(teammateSection);
    }

    const taskContainer = teammateSection.querySelector(".task-container");

    const taskCard = document.createElement("div");
    taskCard.classList.add("task-card");
    taskCard.setAttribute("data-duedate", dueDate);

    taskCard.innerHTML = `
      <span>${taskText}</span>
      <span class="due-date">Due: ${dueDate}</span>
      <input type="checkbox" class="checkmark-btn">
    `;

    taskContainer.appendChild(taskCard);

    let tasks = Array.from(taskContainer.querySelectorAll(".task-card"));
    tasks.sort((a, b) => {
      return new Date(a.getAttribute("data-duedate")) - new Date(b.getAttribute("data-duedate"));
    });

    taskContainer.innerHTML = "";
    tasks.forEach((task) => taskContainer.appendChild(task));

    let sections = Array.from(taskList.querySelectorAll("div[id^='section-']"));
    sections.sort((a, b) => {
      let nameA = a.querySelector("h3").textContent.toLowerCase();
      let nameB = b.querySelector("h3").textContent.toLowerCase();
      return nameA.localeCompare(nameB);
    });

    sections.forEach((section) => taskList.appendChild(section));

    taskInput.value = "";
    dueDateInput.value = "";
    teammateSelector.value = "";

    saveState();
  };

  clearButton.addEventListener("click", () => {
    const completedTasks = taskList.querySelectorAll(".task-card input:checked");
    completedTasks.forEach((checkbox) => {
      const taskCard = checkbox.closest(".task-card");
      const taskContainer = taskCard.parentElement;
      taskCard.remove();

      if (taskContainer.children.length === 0) {
        const teammateSection = taskContainer.parentElement;
        teammateSection.remove();
      }
    });

    if (taskList.querySelectorAll(".task-card").length === 0) {
      taskList.innerHTML = `<p>No tasks right now. Please add a teammate and assign a task again!</p>`;
    }

    saveState();
  });

  resetButton.addEventListener("click", () => {
    const confirmReset = confirm("Are you sure you want to reset all teammates and to-do items?");
    if (!confirmReset) return;

    taskList.innerHTML = `<p>No tasks right now. Please add a teammate and assign a task again!</p>`;

    teammateSelector.innerHTML = "";
    const placeholder = document.createElement("option");
    placeholder.textContent = "Assign to";
    placeholder.value = "";
    placeholder.disabled = true;
    placeholder.selected = true;
    teammateSelector.appendChild(placeholder);

    teammateInput.value = "";
    taskInput.value = "";
    dueDateInput.value = "";

    saveState();
  });

  loadState();
});



