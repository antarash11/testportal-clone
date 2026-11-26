const message = document.querySelector("#message");

document.querySelector("#register-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const email = form.email.value.trim().toLowerCase();
  const users = JSON.parse(localStorage.getItem("users") || "[]");

  if (users.some((user) => user.email === email)) {
    message.textContent = "Konto z tym adresem e-mail już istnieje.";
    return;
  }

  users.push({ email, password: form.password.value });
  localStorage.setItem("users", JSON.stringify(users));
  message.textContent = "Rejestracja zakończona pomyślnie.";
  form.reset();
});

document.querySelector("#login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const email = form.email.value.trim().toLowerCase();
  const users = JSON.parse(localStorage.getItem("users") || "[]");
  const user = users.find((item) => item.email === email && item.password === form.password.value);

  if (user) {
    window.location.href = "dashboard.html";
  } else {
    message.textContent = "Nieprawidłowy e-mail lub hasło.";
  }
});
