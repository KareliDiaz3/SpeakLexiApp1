function logout() {
  localStorage.removeItem("speaklexi_token");
  localStorage.removeItem("speaklexi_user");
  window.location.href = "index.html";
}

// Verificar autenticación al cargar dashboard
function checkAuth() {
  const token = localStorage.getItem('speaklexi_token');
  const user = localStorage.getItem('speaklexi_user');
  
  if (!token || !user) {
    window.location.href = 'index.html';
    return null;
  }
  
  try {
    const userData = JSON.parse(user);
    return userData;
  } catch (e) {
    window.location.href = 'index.html';
    return null;
  }
}

// Redirigir según rol
function redirectByRole(user) {
  if (user.role === 'admin') {
    window.location.href = 'admin.html';
  } else if (user.role === 'teacher') {
    window.location.href = 'teacher.html';
  } else if (user.role === 'maintenance') {
    window.location.href = 'maintenance.html';
  }
  // student permanece en dashboard
}
