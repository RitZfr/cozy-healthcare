document.addEventListener('DOMContentLoaded', function () {
  const $ = (id) => document.getElementById(id);

  // DOM Elements
  const sidebar = $('sidebar');
  const sidebarToggle = $('sidebar-toggle');
  const overlay = $('overlay');
  const themeToggle = $('theme-toggle');
  const notificationBtn = $('notification-btn');
  let notificationContainer = $('notification-container');
  const trackingCards = document.querySelectorAll('.card[data-tracking]');
  const trackingDetails = document.querySelectorAll('.tracking-detail');
  const backButtons = document.querySelectorAll('[data-tracking-back]');
  const sosButton = $('sos-button');

  // App State
const isLoggedIn = window.isLoggedIn === true || window.isLoggedIn === 'true' || false;
const currentUser = window.currentUser || null;


  // Ensure notification container exists
  if (!notificationContainer) {
    notificationContainer = document.createElement('div');
    notificationContainer.id = 'notification-container';
    document.body.appendChild(notificationContainer);
  }

  // Sidebar Toggle
  if (sidebarToggle && sidebar && overlay) {
    sidebarToggle.addEventListener('click', function () {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('active');
    });
    overlay.addEventListener('click', function () {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });
  }

  // Theme Toggle
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      document.body.classList.toggle('dark-mode');
      const icon = themeToggle.querySelector('i');
      if (!icon) return;
      if (document.body.classList.contains('dark-mode')) {
        icon.classList.replace('fa-moon', 'fa-sun');
        localStorage.setItem('theme', 'dark');
      } else {
        icon.classList.replace('fa-sun', 'fa-moon');
        localStorage.setItem('theme', 'light');
      }
    });

    if (localStorage.getItem('theme') === 'dark') {
      document.body.classList.add('dark-mode');
      const icon = themeToggle.querySelector('i');
      if (icon) {
        icon.classList.replace('fa-moon', 'fa-sun');
      }
    }
  }

  // Notifications
  if (notificationBtn && notificationContainer) {
    notificationBtn.addEventListener('click', function () {
      createNotification('Notifications', 'You have no new notifications.', 'info');
    });
  }

  // --- HEALTH TRACKING LOGIC ---
  if (trackingCards.length > 0) {
  trackingCards.forEach(card => {
    card.addEventListener('click', function () {
      const trackingType = this.getAttribute('data-tracking');
      const grid = $('health')?.querySelector('.card-grid');
      if (grid) grid.classList.add('hidden');
      const detail = $(`${trackingType}-detail`);
      if (detail) detail.classList.add('active');
    });
  });
}


  // Back buttons
  if (backButtons.length > 0) {
    backButtons.forEach(button => {
      button.addEventListener('click', function () {
        trackingDetails.forEach(detail => detail.classList.remove('active'));
        const grid = $('health')?.querySelector('.card-grid');
        if (grid) grid.classList.remove('hidden');
      });
    });
  }

  // --- Save Handlers + Progress Bar Update ---
  const stepsInput = $('steps-input');
  const stepsSave = $('steps-save');
  const stepsValue = $('steps-value');

  const heartInput = $('heart-input');
  const heartSave = $('heart-save');
  const heartValue = $('heart-value');

  const sleepInput = $('sleep-input');
  const sleepSave = $('sleep-save');
  const sleepValue = $('sleep-value');

  const waterInput = $('water-input');
  const waterSave = $('water-save');
  const waterValue = $('water-value');

  function updateHealthBar() {
    const steps = parseInt(localStorage.getItem('cozy_steps') || 0, 10);
    const heart = parseInt(localStorage.getItem('cozy_heart') || 0, 10);
    const sleep = parseFloat(localStorage.getItem('cozy_sleep') || 0);
    const water = parseInt(localStorage.getItem('cozy_water') || 0, 10);

    // Normalize to 0–1 scores
    const stepsScore = Math.min(steps / 10000, 1);
    const heartScore = heart > 0 ? Math.min(70 / heart, 1) : 0; // ideal ~70 bpm
    const sleepScore = Math.min(sleep / 8, 1);
    const waterScore = Math.min(water / 8, 1);

    const overall = ((stepsScore + heartScore + sleepScore + waterScore) / 4) * 100;

    const bar = $('health-bar');
    const barValue = $('health-bar-value');
    if (bar && barValue) {
      bar.style.width = overall + '%';
      barValue.textContent = Math.round(overall) + '%';
    }
  }

  if (stepsSave && stepsInput && stepsValue) {
    stepsSave.addEventListener('click', function () {
      const v = stepsInput.value || 0;
      stepsValue.textContent = v;
      localStorage.setItem('cozy_steps', v);
      showNotification('Saved', 'Step count saved.', 'success');
      updateHealthBar();
    });
  }

  if (heartSave && heartInput && heartValue) {
    heartSave.addEventListener('click', function () {
      const v = heartInput.value || 0;
      heartValue.textContent = v;
      localStorage.setItem('cozy_heart', v);
      showNotification('Saved', 'Heart rate saved.', 'success');
      updateHealthBar();
    });
  }

  if (sleepSave && sleepInput && sleepValue) {
    sleepSave.addEventListener('click', function () {
      const v = sleepInput.value || 0;
      sleepValue.textContent = v;
      localStorage.setItem('cozy_sleep', v);
      showNotification('Saved', 'Sleep hours saved.', 'success');
      updateHealthBar();
    });
  }

  if (waterSave && waterInput && waterValue) {
    waterSave.addEventListener('click', function () {
      const v = waterInput.value || 0;
      waterValue.textContent = v;
      localStorage.setItem('cozy_water', v);
      showNotification('Saved', 'Water intake saved.', 'success');
      updateHealthBar();
    });
  }

  // Run on page load
  updateHealthBar();

  // SOS button
  if (sosButton) {
    sosButton.addEventListener('click', function () {
      if (confirm('Are you sure you want to trigger an emergency alert?')) {
        showNotification('Emergency Alert', 'Emergency services have been notified. Help is on the way.', 'danger');
      }
    });
  }

  

  // --- Notification Helpers ---
  function createNotification(title, message, type = 'info') {
    if (!notificationContainer) return;
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    if (type === 'warning') icon = 'fa-exclamation-circle';
    if (type === 'danger') icon = 'fa-exclamation-triangle';

    notification.innerHTML = `
      <i class="fas ${icon} notification-icon"></i>
      <div class="notification-content">
        <h3 class="notification-title">${title}</h3>
        <p class="notification-message">${message}</p>
      </div>
    `;

    notificationContainer.appendChild(notification);
    setTimeout(() => notification.classList.add('show'), 100);
    setTimeout(() => {
      notification.classList.remove('show');
      notification.classList.add('hide');
      setTimeout(() => notification.remove(), 300);
    }, 5000);
  }

  function showNotification(title, message, type = 'info') {
    createNotification(title, message, type);
  }

  // Welcome notification
  setTimeout(() => {
    showNotification('Welcome!', 'Thank you for choosing Cozy Healthcare. We hope you have a peaceful experience.', 'info');
  }, 1000);

  //hiding flash message
  setTimeout(()=>{
    const errmsg = document.getElementById("flash-error");
    const successmsg = document.getElementById("flash-success");
    if(errmsg) errmsg.style.display = "none";
    if(successmsg) successmsg.style.display = "none"
  },3000);
});