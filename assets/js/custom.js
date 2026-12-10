"use strict";

const contactForm = document.getElementById("contact-form");

if (contactForm) {
  const fields = Array.from(contactForm.querySelectorAll("input"));
  const submitButton = document.getElementById("submit-contact");
  const result = document.getElementById("contact-result");
  const values = document.getElementById("contact-values");
  const average = document.getElementById("rating-average");

  function formatPhone(input) {
    let digits = input.value.replace(/\D/g, "");
    if (digits.startsWith("370")) {
      digits = digits.slice(3);
    }
    digits = digits.slice(0, 8);
    input.value = digits ? "+370 " + digits.slice(0, 3) : "";
    if (digits.length > 3) {
      input.value += " " + digits.slice(3);
    }
  }

  function fieldError(input) {
    const value = input.value.trim();
    if (value === "") {
      return "This field is required.";
    }
    if (input.id === "first-name" || input.id === "last-name") {
      return /^[\p{L}\p{M}]+$/u.test(value) ? "" : "Use letters only.";
    }
    if (input.id === "email") {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && input.validity.valid
        ? "" : "Enter a valid email address.";
    }
    if (input.id === "phone") {
      return /^\+370 6\d{2} \d{5}$/.test(value)
        ? "" : "Use a Lithuanian mobile number (+370 6xx xxxxx).";
    }
    if (input.type === "number") {
      const rating = Number(value);
      return Number.isInteger(rating) && rating >= 1 && rating <= 10
        ? "" : "Enter a whole number from 1 to 10.";
    }
    return "";
  }

  function validateForm() {
    let valid = true;
    for (const input of fields) {
      const error = fieldError(input);
      if (error) {
        valid = false;
      }
      if (input.dataset.touched === "true") {
        document.getElementById(input.id + "-error").textContent = error;
        input.setAttribute("aria-invalid", error ? "true" : "false");
      }
    }
    submitButton.disabled = !valid;
    return valid;
  }

  for (const input of fields) {
    input.addEventListener("input", function () {
      if (input.id === "phone") {
        formatPhone(input);
      }
      input.dataset.touched = "true";
      result.hidden = true;
      values.replaceChildren();
      average.textContent = "";
      validateForm();
    });
    input.addEventListener("blur", function () {
      input.dataset.touched = "true";
      validateForm();
    });
  }

  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!validateForm()) {
      return;
    }
    const data = {
      firstName: document.getElementById("first-name").value.trim(),
      lastName: document.getElementById("last-name").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      address: document.getElementById("address").value.trim(),
      clarity: Number(document.getElementById("rating-1").value),
      navigation: Number(document.getElementById("rating-2").value),
      usefulness: Number(document.getElementById("rating-3").value)
    };
    console.log(data);
    const labels = ["First name", "Last name", "Email", "Phone number", "Address",
      "Clarity rating", "Navigation rating", "Usefulness rating"];
    values.replaceChildren();
    Object.values(data).forEach(function (value, index) {
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = labels[index];
      description.textContent = value;
      values.append(term, description);
    });
    const mean = (data.clarity + data.navigation + data.usefulness) / 3;
    average.textContent = data.firstName + " " + data.lastName + ": " + mean.toFixed(2);
    result.hidden = false;
  });

  contactForm.addEventListener("reset", function () {
    for (const input of fields) {
      delete input.dataset.touched;
      input.removeAttribute("aria-invalid");
      document.getElementById(input.id + "-error").textContent = "";
    }
    values.replaceChildren();
    average.textContent = "";
    result.hidden = true;
    submitButton.disabled = true;
  });

  validateForm();
}

const skillBoard = document.querySelector(".skill-board");

if (skillBoard) {
  const skills = [
    { name: "HTML", status: "Completed", xp: 50 },
    { name: "CSS", status: "Completed", xp: 50 },
    { name: "JavaScript", status: "In Progress", xp: 60 },
    { name: "Python", status: "In Progress", xp: 60 },
    { name: "SQL", status: "Planned", xp: 60 },
    { name: "Git", status: "Planned", xp: 40 },
    { name: "Docker", status: "Planned", xp: 40 },
    { name: "MATLAB", status: "Planned", xp: 40 }
  ];
  const statuses = ["Planned", "In Progress", "Completed"];
  const storageKey = "robertas-cv-skill-progress";

  function restoreSkills() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!Array.isArray(saved)) {
        return;
      }
      for (const skill of skills) {
        const previous = saved.find(function (item) {
          return item && item.name === skill.name && statuses.includes(item.status);
        });
        if (previous) {
          skill.status = previous.status;
        }
      }
    } catch {
      return;
    }
  }

  function saveSkills() {
    const notice = document.getElementById("storage-notice");
    try {
      localStorage.setItem(storageKey, JSON.stringify(skills));
      notice.hidden = true;
    } catch {
      notice.hidden = false;
    }
  }

  function renderSkills() {
    skillBoard.querySelectorAll(".skill-list").forEach(function (list) {
      list.replaceChildren();
    });
    skills.forEach(function (skill, index) {
      const card = document.createElement("article");
      card.className = "skill-card";
      const name = document.createElement("h3");
      name.textContent = skill.name;
      const points = document.createElement("p");
      points.textContent = skill.xp + " XP";
      const label = document.createElement("label");
      label.htmlFor = "skill-status-" + index;
      label.textContent = "Status";
      const select = document.createElement("select");
      select.id = label.htmlFor;
      select.setAttribute("aria-label", skill.name + " status");
      for (const status of statuses) {
        const option = document.createElement("option");
        option.value = status;
        option.textContent = status;
        select.append(option);
      }
      select.value = skill.status;
      select.addEventListener("change", function () {
        changeStatus(index, select.value);
        document.getElementById("skill-status-" + index).focus({ preventScroll: true });
      });
      card.append(name, points, label, select);
      const list = skillBoard.querySelector('[data-status="' + skill.status + '"]');
      list.append(card);
    });
  }

  function updateProgress() {
    let xp = 0;
    let completed = 0;
    for (const skill of skills) {
      if (skill.status === "Completed") {
        xp += skill.xp;
        completed++;
      }
    }
    let level = 1;
    let rank = "Beginner";
    let start = 0;
    let next = 50;
    if (xp >= 300) {
      level = 4;
      rank = "Professional";
    } else if (xp >= 150) {
      level = 3;
      rank = "Specialist";
      start = 150;
      next = 300;
    } else if (xp >= 50) {
      level = 2;
      rank = "Trainee";
      start = 50;
      next = 150;
    }
    const progress = level === 4 ? 100 : (xp - start) / (next - start) * 100;
    document.getElementById("total-xp").textContent = xp + " XP";
    document.getElementById("current-level").textContent = level;
    document.getElementById("current-rank").textContent = rank;
    const bar = document.getElementById("xp-progress");
    bar.value = progress;
    bar.textContent = Math.round(progress) + "%";
    document.getElementById("xp-details").textContent = level === 4
      ? xp + " XP · highest level reached"
      : xp + " XP · next level at " + next + " XP";
    document.getElementById("total-skills").textContent = skills.length;
    document.getElementById("completed-skills").textContent = completed;
    document.getElementById("completion-rate").textContent =
      Math.round(completed / skills.length * 100) + "%";
  }

  function changeStatus(index, status) {
    if (!statuses.includes(status)) {
      return;
    }
    skills[index].status = status;
    renderSkills();
    updateProgress();
    saveSkills();
  }

  restoreSkills();
  renderSkills();
  updateProgress();
}
