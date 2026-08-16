document.getElementById("loginForm").addEventListener("submit", function(e){
  e.preventDefault();

  let email = document.getElementById("email");
  let password = document.getElementById("password");

  let valid = true;

  reset();

  if (!email.value.includes("@")) {
    setError(email, "emailError", "Formato de correo inválido.");
    valid = false;
  }

  if (password.value.length < 6) {
    setError(password, "passwordError", "Contraseña incorrecta.");
    valid = false;
  }

  if (!valid) {
    document.getElementById("alertError").classList.remove("d-none");
  } else {
    alert("Login exitoso 🚀");
  }

});

function setError(input, id, message) {
  input.parentElement.classList.add("error");
  document.getElementById(id).innerText = message;
}

function reset() {
  document.querySelectorAll(".input-custom").forEach(i => i.classList.remove("error"));
  document.querySelectorAll(".error-text").forEach(e => e.innerText = "");
  document.getElementById("alertError").classList.add("d-none");
}