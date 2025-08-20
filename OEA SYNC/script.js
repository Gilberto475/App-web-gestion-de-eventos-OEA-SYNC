
const APP_CONFIG = {
  apiUrl: 'https://api.example.com', 
  localStorageKey: 'oea_sync_user',
  animations: {
    duration: 300,
    easing: 'ease-out'
  }
};


class OEASyncApp {
  constructor() {
    this.currentUser = this.getStoredUser();
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setupAnimations();
    this.checkAuthentication();
  }

  
  setupEventListeners() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    }

    const registerForm = document.querySelector('form');
    if (registerForm && !loginForm) {
      registerForm.addEventListener('submit', (e) => this.handleRegister(e));
    }

    const appointmentForm = document.querySelector('.cita form');
    if (appointmentForm) {
      appointmentForm.addEventListener('submit', (e) => this.handleAppointment(e));
    }

    const adminForm = document.querySelector('.admin-panel form');
    if (adminForm) {
      adminForm.addEventListener('submit', (e) => this.handleAdminEvent(e));
    }

    // Navegación superior
    this.setupNavigation();

    // Botones de cerrar sesión
    const logoutButtons = document.querySelectorAll('.logout-btn');
    logoutButtons.forEach(btn => {
      btn.addEventListener('click', () => this.handleLogout());
    });

    // Formularios de perfil
    const editProfileForm = document.getElementById('editProfileForm');
    if (editProfileForm) {
      editProfileForm.addEventListener('submit', (e) => this.handleEditProfile(e));
    }

    const changePasswordForm = document.getElementById('changePasswordForm');
    if (changePasswordForm) {
      changePasswordForm.addEventListener('submit', (e) => this.handleChangePassword(e));
    }
  }

  
  setupAnimations() {
    
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-in');
        }
      });
    }, observerOptions);

    document.querySelectorAll('.evento, .section, .stat-card').forEach(el => {
      observer.observe(el);
    });
  }

  // Manejar login
  async handleLogin(e) {
    e.preventDefault();
    
    const form = e.target;
    const email = form.querySelector('input[type="email"]').value;
    const password = form.querySelector('input[type="password"]').value;
    const role = form.querySelector('select').value;


    if (!this.validateEmail(email)) {
      this.showAlert('Por favor ingresa un email válido', 'error');
      return;
    }

    if (password.length < 6) {
      this.showAlert('La contraseña debe tener al menos 6 caracteres', 'error');
      return;
    }

    if (!role) {
      this.showAlert('Por favor selecciona tu rol', 'error');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading"></span> Iniciando sesión...';

    try {
      
      await this.simulateApiCall(1500);
      
      
      const user = {
        id: Date.now(),
        email,
        role,
        name: email.split('@')[0],
        createdAt: new Date().toISOString()
      };

      this.setStoredUser(user);
      this.currentUser = user;

      if (role === 'admin') {
        window.location.href = 'admin.html';
      } else {
        window.location.href = 'dashboard.html';
      }

    } catch (error) {
      this.showAlert('Error al iniciar sesión. Intenta nuevamente.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  }

  // Manejar registro
  async handleRegister(e) {
    e.preventDefault();
    
    const form = e.target;
    const name = form.querySelector('input[type="text"]').value;
    const email = form.querySelector('input[type="email"]').value;
    const passwordInputs = form.querySelectorAll('input[type="password"]');
    const password = passwordInputs[0] ? passwordInputs[0].value : '';
    const confirmPassword = passwordInputs[1] ? passwordInputs[1].value : '';

    // Validaciones
    if (name.length < 2) {
      this.showAlert('El nombre debe tener al menos 2 caracteres', 'error');
      return;
    }

    if (!this.validateEmail(email)) {
      this.showAlert('Por favor ingresa un email válido', 'error');
      return;
    }

    if (password.length < 6) {
      this.showAlert('La contraseña debe tener al menos 6 caracteres', 'error');
      return;
    }

    if (password !== confirmPassword) {
      this.showAlert('Las contraseñas no coinciden', 'error');
      return;
    }

    // Mostrar loading
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading"></span> Registrando...';

    try {
      // Simular llamada a API
      await this.simulateApiCall(2000);
      
      this.showAlert('¡Registro exitoso! Redirigiendo al login...', 'success');
      
      // Redirigir al login después de 2 segundos
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 2000);

    } catch (error) {
      this.showAlert('Error al registrarse. Intenta nuevamente.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  }

  // Manejar cita de enfermería
  async handleAppointment(e) {
    e.preventDefault();
    
    const form = e.target;
    const date = form.querySelector('input[type="date"]').value;
    const time = form.querySelector('input[type="time"]').value;
    const reason = form.querySelector('textarea').value;

    if (!date || !time || !reason) {
      this.showAlert('Por favor completa todos los campos', 'error');
      return;
    }

    // Validar fecha futura
    const selectedDate = new Date(`${date} ${time}`);
    if (selectedDate <= new Date()) {
      this.showAlert('La cita debe ser para una fecha futura', 'error');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading"></span> Agendando...';

    try {
      await this.simulateApiCall(1500);
      
      this.showAlert('¡Cita agendada exitosamente!', 'success');
      form.reset();
      
    } catch (error) {
      this.showAlert('Error al agendar la cita. Intenta nuevamente.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  }

  // Manejar eventos del admin
  async handleAdminEvent(e) {
    e.preventDefault();
    
    const form = e.target;
    const title = form.querySelector('input[type="text"]').value;
    const date = form.querySelector('input[type="date"]').value;
    const time = form.querySelector('input[type="time"]').value;
    const status = form.querySelector('select').value;

    if (!title || !date || !time) {
      this.showAlert('Por favor completa todos los campos', 'error');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading"></span> Agregando...';

    try {
      await this.simulateApiCall(1500);
      
      this.showAlert('¡Evento agregado exitosamente!', 'success');
      form.reset();
      
      // Recargar eventos si existe la función
      if (typeof this.loadEvents === 'function') {
        this.loadEvents();
      }
      
    } catch (error) {
      this.showAlert('Error al agregar el evento. Intenta nuevamente.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  }

  // Configurar navegación
  setupNavigation() {
    const navLinks = document.querySelectorAll('.navbar a');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const href = link.getAttribute('href');
        
        if (href.startsWith('#')) {
          // Navegación interna
          this.handleInternalNavigation(href.substring(1));
        } else {
          window.location.href = href;
        }
      });
    });

    // Toggle de menú móvil
    const toggleBtn = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    if (toggleBtn && navMenu) {
      toggleBtn.addEventListener('click', () => {
        navMenu.classList.toggle('open');
      });
      // Cerrar menú al seleccionar una opción
      navLinks.forEach(link => link.addEventListener('click', () => navMenu.classList.remove('open')));
    }
  }

  // Manejar navegación interna
  handleInternalNavigation(sectionId) {
    // Ocultar todas las secciones
    const sections = document.querySelectorAll('.section');
    sections.forEach(sec => sec.style.display = 'none');
    
    // Mostrar la sección seleccionada
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
      targetSection.style.display = 'block';
      targetSection.classList.add('slide-in');
      
      // Actualizar navegación activa
      this.updateActiveNavigation(sectionId);
    }
  }

  // Actualizar navegación activa
  updateActiveNavigation(activeSection) {
    const navLinks = document.querySelectorAll('.navbar a');
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${activeSection}`) {
        link.classList.add('active');
      }
    });
  }

  // Manejar logout
  handleLogout() {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
      localStorage.removeItem(APP_CONFIG.localStorageKey);
      window.location.href = 'index.html';
    }
  }

  // Verificar autenticación
  checkAuthentication() {
    const protectedPages = ['dashboard.html', 'admin.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    if (protectedPages.includes(currentPage) && !this.currentUser) {
      window.location.href = 'index.html';
      return;
    }

    // Mostrar información del usuario si está logueado
    if (this.currentUser) {
      this.displayUserInfo();
    }
  }

  // Mostrar información del usuario
  displayUserInfo() {
    const userInfo = document.querySelector('.user-info');
    if (userInfo && this.currentUser) {
      userInfo.innerHTML = `
        <span class="welcome-chip"><i class="fas fa-user-graduate"></i> Bienvenido, ${this.currentUser.name}</span>
      `;
    }
    
    // Cargar información del perfil si estamos en dashboard
    this.loadProfileInfo();
  }

  // Cargar información del perfil
  loadProfileInfo() {
    if (!this.currentUser) return;
    
    const userName = document.getElementById('user-name');
    const userEmail = document.getElementById('user-email');
    const userRole = document.getElementById('user-role');
    const userCreated = document.getElementById('user-created');
    
    if (userName) userName.textContent = this.currentUser.name;
    if (userEmail) userEmail.textContent = this.currentUser.email;
    if (userRole) userRole.textContent = this.currentUser.role === 'admin' ? 'Administrador' : 'Estudiante';
    if (userCreated) {
      const date = new Date(this.currentUser.createdAt);
      userCreated.textContent = date.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    }
  }

  // Cargar eventos (para dashboard)
  async loadEvents() {
    const eventosContainer = document.querySelector('.eventos-container');
    if (!eventosContainer) return;

    try {
      // Simular carga de eventos con iconos
      const eventos = [
        { id: 1, title: 'Izada de Bandera', date: '2025-06-01', time: '07:30', status: 'programado', icon: 'fa-flag' },
        { id: 2, title: 'Día de la Independencia', date: '2025-07-20', time: '08:00', status: 'programado', icon: 'fa-landmark' },
        { id: 3, title: 'Entrega de Boletines', date: '2025-08-15', time: '11:00', status: 'en-proceso', icon: 'fa-file-alt' }
      ];

      const eventosHTML = eventos.map(evento => `
        <div class="evento interactive" data-id="${evento.id}">
          <h4><i class="fas ${evento.icon}" style="margin-right: 8px;"></i>${evento.title}</h4>
          <p>Fecha: ${this.formatDate(evento.date)}</p>
          <p>Hora: ${evento.time}</p>
          <span class="estado ${evento.status}">${evento.status === 'en-proceso' ? 'En proceso' : (evento.status === 'finalizado' ? 'Finalizado' : 'Programado')}</span>
        </div>
      `).join('');

      eventosContainer.innerHTML = eventosHTML;

    } catch (error) {
      console.error('Error cargando eventos:', error);
    }
  }

  // Editar nombre de perfil
  handleEditProfile(e) {
    e.preventDefault();
    if (!this.currentUser) return;
    const form = e.target;
    const newName = form.querySelector('input[name="newName"]').value.trim();
    if (newName.length < 2) {
      this.showAlert('El nombre debe tener al menos 2 caracteres', 'error');
      return;
    }
    this.currentUser.name = newName;
    this.setStoredUser(this.currentUser);
    this.loadProfileInfo();
    this.displayUserInfo();
    this.showAlert('Nombre actualizado correctamente', 'success');
  }

  // Cambiar contraseña (simulado)
  handleChangePassword(e) {
    e.preventDefault();
    const form = e.target;
    const current = form.querySelector('input[name="currentPassword"]').value;
    const newPass = form.querySelector('input[name="newPassword"]').value;
    const confirm = form.querySelector('input[name="confirmNewPassword"]').value;
    
    if (newPass.length < 6) {
      this.showAlert('La nueva contraseña debe tener al menos 6 caracteres', 'error');
      return;
    }
    if (newPass !== confirm) {
      this.showAlert('Las contraseñas nuevas no coinciden', 'error');
      return;
    }
    this.showAlert('Contraseña actualizada correctamente', 'success');
    form.reset();
  }

  // Utilidad: fuerza de contraseña simple
  static getPasswordStrength(password) {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    if (score <= 2) return { label: 'Débil', cls: 'weak' };
    if (score === 3 || score === 4) return { label: 'Media', cls: 'medium' };
    return { label: 'Fuerte', cls: 'strong' };
  }

  // Cargar estadísticas (para admin)
  async loadStats() {
    const statsContainer = document.querySelector('.admin-stats');
    if (!statsContainer) return;

    try {
      const stats = [
        { number: '150', label: 'Estudiantes' },
        { number: '8', label: 'Eventos Activos' },
        { number: '12', label: 'Citas Pendientes' },
        { number: '95%', label: 'Satisfacción' }
      ];

      const statsHTML = stats.map(stat => `
        <div class="stat-card">
          <div class="stat-number">${stat.number}</div>
          <div class="stat-label">${stat.label}</div>
        </div>
      `).join('');

      statsContainer.innerHTML = statsHTML;

    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    }
  }

  // Utilidades
  validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  showAlert(message, type = 'info') {
    // Remover alertas existentes
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());

    // Crear nueva alerta
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} fade-in`;
    alert.textContent = message;

    // Insertar al inicio del contenedor
    const container = document.querySelector('.container, .main-content');
    if (container) {
      container.insertBefore(alert, container.firstChild);
    }

    // Remover después de 5 segundos
    setTimeout(() => {
      alert.style.opacity = '0';
      setTimeout(() => alert.remove(), 300);
    }, 5000);
  }

  async simulateApiCall(delay = 1000) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simular éxito 90% de las veces
        if (Math.random() > 0.1) {
          resolve();
        } else {
          reject(new Error('Error simulado'));
        }
      }, delay);
    });
  }

  getStoredUser() {
    const user = localStorage.getItem(APP_CONFIG.localStorageKey);
    return user ? JSON.parse(user) : null;
  }

  setStoredUser(user) {
    localStorage.setItem(APP_CONFIG.localStorageKey, JSON.stringify(user));
  }
}

// Inicializar aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  const app = new OEASyncApp();
  
  // Cargar datos específicos según la página
  const currentPage = window.location.pathname.split('/').pop();
  
  if (currentPage === 'dashboard.html') {
    app.loadEvents();
    // Listeners para toggles de contraseña y medidor de fuerza
    const toggles = document.querySelectorAll('.toggle-password');
    toggles.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const input = document.getElementById(targetId);
        if (!input) return;
        input.type = input.type === 'password' ? 'text' : 'password';
        const icon = btn.querySelector('i');
        if (icon) icon.className = input.type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
      });
    });

    const newPassInput = document.getElementById('newPassword');
    const strengthEl = document.getElementById('passwordStrength');
    if (newPassInput && strengthEl) {
      const valueEl = strengthEl.querySelector('.value');
      newPassInput.addEventListener('input', () => {
        const { label, cls } = OEASyncApp.getPasswordStrength(newPassInput.value);
        if (valueEl) {
          valueEl.textContent = label;
          valueEl.className = `value ${cls}`;
        }
      });
    }
  } else if (currentPage === 'admin.html') {
    app.loadStats();
  }
});

// Funciones globales para uso en HTML
window.OEASyncApp = {
  showAlert: (message, type) => {
    const app = new OEASyncApp();
    app.showAlert(message, type);
  },
  
  logout: () => {
    const app = new OEASyncApp();
    app.handleLogout();
  }
};
