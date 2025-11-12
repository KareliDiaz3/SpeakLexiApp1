// Frontend/js/auth.js
const API = 'http://localhost:3001/api/auth';

async function postJSON(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return res.json();
}

/* REGISTER */
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Obtener elementos del formulario
    const nameEl = document.getElementById('name');
    const apellidoPaternoEl = document.getElementById('apellido_paterno');
    const apellidoMaternoEl = document.getElementById('apellido_materno');
    const edadEl = document.getElementById('edad');
    const emailEl = document.getElementById('email');
    const passwordEl = document.getElementById('password');
    const lenguajeEl = document.getElementById('lenguaje');
    
    // Validar que todos los campos estén llenos
    if (!nameEl || !nameEl.value.trim()) {
      alert('Por favor ingresa tu nombre');
      return;
    }
    if (!apellidoPaternoEl || !apellidoPaternoEl.value.trim()) {
      alert('Por favor ingresa tu apellido paterno');
      return;
    }
    if (!apellidoMaternoEl || !apellidoMaternoEl.value.trim()) {
      alert('Por favor ingresa tu apellido materno');
      return;
    }
    if (!edadEl || !edadEl.value || parseInt(edadEl.value) < 13) {
      alert('Por favor ingresa una edad válida (mínimo 13 años)');
      return;
    }
    if (!emailEl || !emailEl.value.trim()) {
      alert('Por favor ingresa tu correo electrónico');
      return;
    }
    if (!passwordEl || passwordEl.value.length < 8) {
      alert('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (!lenguajeEl || !lenguajeEl.value) {
      alert('Por favor selecciona un idioma');
      return;
    }
    
    const payload = {
      name: nameEl.value.trim(),
      apellido_paterno: apellidoPaternoEl.value.trim(),
      apellido_materno: apellidoMaternoEl.value.trim(),
      edad: parseInt(edadEl.value),
      email: emailEl.value.trim(),
      password: passwordEl.value,
      language: lenguajeEl.value
    };
    
    try {
      const r = await postJSON(`${API}/register`, payload);
      if (r.error) {
        alert('❌ ' + r.error);
      } else {
        alert('✅ ' + r.message);
        window.location.href = 'verify.html?email=' + encodeURIComponent(payload.email);
      }
    } catch (err) {
      console.error(err);
      alert('❌ Error al registrarse. Por favor intenta de nuevo.');
    }
  });
}

/* VERIFY PAGE (optional) */
const verifyForm = document.getElementById('verifyForm');
if (verifyForm) {
  verifyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = new URLSearchParams(location.search).get('email') || email_input.value;
    const code = code_input.value;
    const r = await postJSON(`${API}/verify-code`, { email, code });
    if (r.error) {
      alert('❌ ' + r.error);
    } else {
      alert('✅ ' + r.message);
      // Después de verificar, redirigir directamente al examen de colocación
      window.location.href = 'placement_test.html';
    }
  });
}

/* LOGIN */
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await postJSON(`${API}/login`, { email: email.value, password: password.value });
    if (r.token) {
      localStorage.setItem('speaklexi_token', r.token);
      localStorage.setItem('speaklexi_user', JSON.stringify(r.user));
      
      // Redirigir según rol
      if (r.user.role === 'admin') {
        window.location.href = 'admin.html';
      } else if (r.user.role === 'teacher') {
        window.location.href = 'teacher.html';
      } else if (r.user.role === 'maintenance') {
        window.location.href = 'maintenance.html';
      } else {
        // Estudiante: si no tiene nivel, ir a examen; si tiene, al dashboard
        if (r.user.needsLevel) {
          window.location.href = 'placement_test.html';
        } else {
          window.location.href = 'dashboard.html';
        }
      }
    } else {
      alert(r.error || 'Error al iniciar sesión');
    }
  });
}

/* REQUEST RESET */
const resetForm = document.getElementById('resetRequestForm');
if (resetForm) {
  resetForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await postJSON(`${API}/request-reset`, { email: reset_email.value });
    alert(r.message || r.error);
  });
}

/* RESET PASSWORD */
const resetPassForm = document.getElementById('resetPassForm');
if (resetPassForm) {
  resetPassForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await postJSON(`${API}/reset-password`, {
      token: token_input.value,
      newPassword: new_password.value
    });
    alert(r.message || r.error);
    if (r.message) window.location.href = 'index.html';
  });
}
