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
