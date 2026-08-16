document.getElementById("registerForm").addEventListener("submit", function(e){
  e.preventDefault();

  let name = document.getElementById("name");
  let email = document.getElementById("email");
  let password = document.getElementById("password");

  let valid = true;
  reset();

  if (name.value.length < 3) {
    setError(name, "nameError", "Nombre inválido");
    valid = false;
  }

  if (!email.value.includes("@")) {
    setError(email, "emailError", "Correo inválido");
    valid = false;
  }

  if (password.value.length < 8) {
    setError(password, "passwordError", "Mínimo 8 caracteres");
    valid = false;
  }

  if (valid) {
    alert("Cuenta creada correctamente 🚀");
  }

});

function setError(input, id, message) {
  input.parentElement.classList.add("error");
  document.getElementById(id).innerText = message;
}

function reset() {
  document.querySelectorAll(".input-custom").forEach(i => i.classList.remove("error"));
  document.querySelectorAll(".error-text").forEach(e => e.innerText = "");
}