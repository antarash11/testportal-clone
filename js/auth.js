const message = document.querySelector("#message");

document.querySelector("#register-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const username = form.username.value.trim();
  const email = form.email.value.trim().toLowerCase();
  const users = JSON.parse(localStorage.getItem("users") || "[]");

  if (username.toLowerCase() === "admin") {
    message.textContent = "Ten login jest zarezerwowany.";
    return;
  }

  if (users.some((user) =>
    user.username?.toLowerCase() === username.toLowerCase() ||
    (email && user.email?.toLowerCase() === email)
  )) {
    message.textContent = "Konto z tym loginem lub adresem e-mail już istnieje.";
    return;
  }

  users.push({ username, email, password: form.password.value, role: "user" });
  localStorage.setItem("users", JSON.stringify(users));
  message.textContent = "Rejestracja zakończona pomyślnie.";
  form.reset();
});

document.querySelector("#login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const identifier = form.identifier.value.trim().toLowerCase();
  const password = form.password.value;

  if (identifier === "admin" && password === "admin") {
    sessionStorage.setItem("currentUser", JSON.stringify({
      username: "admin",
      role: "admin"
    }));
    window.location.href = "dashboard.html";
    return;
  }

  const users = JSON.parse(localStorage.getItem("users") || "[]");
  const user = users.find((item) =>
    (item.username?.toLowerCase() === identifier || item.email?.toLowerCase() === identifier) &&
    item.password === password
  );

  if (user) {
    sessionStorage.setItem("currentUser", JSON.stringify({
      username: user.username || user.email,
      role: user.role || "user"
    }));
    window.location.href = "dashboard.html";
  } else {
    message.textContent = "Nieprawidłowy login, adres e-mail lub hasło.";
  }
});
