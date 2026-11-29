const currentUser = JSON.parse(sessionStorage.getItem("currentUser") || "null");

if (!currentUser) {
  window.location.replace("index.html");
} else {
  document.querySelector("#welcome").textContent = `Zalogowano jako: ${currentUser.username}`;
  if (currentUser.role === "admin") {
    document.querySelector("#admin-panel").hidden = false;
  }
}

document.querySelector("#logout").addEventListener("click", () => {
  sessionStorage.removeItem("currentUser");
  window.location.replace("index.html");
});
