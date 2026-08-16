document.getElementById("loginForm").addEventListener("submit", function(e) {
  e.preventDefault();

  let email = document.getElementById("email");
  let password = document.getElementById("password");

  let valid = true;

  // Reset
  document.querySelectorAll(".form-group").forEach(g => g.classList.remove("error"));

  // Email
  if (!email.value.includes("@")) {
    setError(email, "Correo inválido");
    valid = false;
  }

  // Password
  if (password.value.length < 6) {
    setError(password, "Mínimo 6 caracteres");
    valid = false;
  }

  if (valid) {
    alert("Login exitoso");
    // redirigir
  }
});

function setError(input, message) {
  let group = input.closest(".form-group");
  group.classList.add("error");
  group.querySelector(".error-message").innerText = message;
}