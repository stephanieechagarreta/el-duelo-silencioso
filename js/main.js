(function () {
  // 1. Contador regresivo hasta el martes 12 de enero de 2027, 7:00 PM (Venezuela UTC-4)
  const EVENT_TARGET_MS = new Date('2027-01-12T19:00:00-04:00').getTime();
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');
  const countdownGrid = document.getElementById('countdown-grid');

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function updateCountdown() {
    const diff = EVENT_TARGET_MS - Date.now();
    if (diff <= 0) {
      if (countdownGrid) {
        countdownGrid.innerHTML =
          '<span class="countdown__live-text">El encuentro en vivo está por comenzar</span>';
      }
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (daysEl) daysEl.textContent = pad(days);
    if (hoursEl) hoursEl.textContent = pad(hours);
    if (minutesEl) minutesEl.textContent = pad(minutes);
    if (secondsEl) secondsEl.textContent = pad(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 2. Desplazamiento suave al formulario
  const formSection = document.getElementById('inscripcion');
  document.querySelectorAll('.js-scroll-form').forEach(function (trigger) {
    trigger.addEventListener('click', function (event) {
      event.preventDefault();
      if (formSection) {
        formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // 3. Ocultar botón fijo en móviles cuando el formulario está visible
  const mobileCta = document.getElementById('mobile-cta');
  if (formSection && mobileCta && typeof IntersectionObserver !== 'undefined') {
    const observer = new IntersectionObserver(
      function (entries) {
        mobileCta.classList.toggle('is-hidden', entries[0].isIntersecting);
      },
      { threshold: 0.15 }
    );
    observer.observe(formSection);
  }

  // 4. Validación del formulario (solo vista previa Frontend)
  const form = document.getElementById('registration-form');
  const formWrapper = document.getElementById('form-wrapper');
  const formSuccess = document.getElementById('form-success');
  const formAlert = document.getElementById('form-alert');
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setFieldError(fieldName, message) {
    const input = document.getElementById(fieldName);
    const errEl = document.getElementById('err-' + fieldName);
    if (errEl) errEl.textContent = message || '';
    if (input && input.type !== 'checkbox') {
      input.classList.toggle('form-input--error', Boolean(message));
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
  }

  function validateForm() {
    let valid = true;

    const nombre = document.getElementById('nombreCompleto').value.trim();
    if (!nombre) {
      setFieldError('nombreCompleto', 'Ingresa tu nombre y apellido.');
      valid = false;
    } else if (nombre.length < 3 || !nombre.includes(' ')) {
      setFieldError('nombreCompleto', 'Por favor ingresa tu nombre y apellido completos.');
      valid = false;
    } else {
      setFieldError('nombreCompleto', '');
    }

    const cedula = document.getElementById('cedula').value.trim();
    const cedulaDigits = cedula.replace(/[^\d]/g, '');
    if (!cedula) {
      setFieldError('cedula', 'Ingresa tu número de cédula.');
      valid = false;
    } else if (cedulaDigits.length < 5 || cedulaDigits.length > 12) {
      setFieldError('cedula', 'Verifica el número de cédula.');
      valid = false;
    } else {
      setFieldError('cedula', '');
    }

    const fecha = document.getElementById('fechaNacimiento').value.trim();
    const birthDate = fecha ? new Date(fecha) : null;
    if (!fecha || !birthDate || Number.isNaN(birthDate.getTime()) || birthDate >= new Date()) {
      setFieldError('fechaNacimiento', 'Ingresa una fecha de nacimiento válida.');
      valid = false;
    } else {
      setFieldError('fechaNacimiento', '');
    }

    const correo = document.getElementById('correo').value.trim();
    if (!correo) {
      setFieldError('correo', 'Ingresa tu correo electrónico.');
      valid = false;
    } else if (!EMAIL_REGEX.test(correo)) {
      setFieldError('correo', 'El formato del correo electrónico no es válido.');
      valid = false;
    } else {
      setFieldError('correo', '');
    }

    const telefono = document.getElementById('telefono').value.trim();
    const telefonoDigits = telefono.replace(/[^\d]/g, '');
    if (!telefono) {
      setFieldError('telefono', 'Ingresa tu número de teléfono.');
      valid = false;
    } else if (telefonoDigits.length < 7 || telefonoDigits.length > 15) {
      setFieldError('telefono', 'Verifica que el teléfono tenga entre 7 y 15 dígitos.');
      valid = false;
    } else {
      setFieldError('telefono', '');
    }

    const estado = document.getElementById('estado').value.trim();
    if (!estado) {
      setFieldError('estado', 'Selecciona tu estado.');
      valid = false;
    } else {
      setFieldError('estado', '');
    }

    const sector = document.getElementById('sectorEconomico').value.trim();
    if (!sector) {
      setFieldError('sectorEconomico', 'Selecciona tu sector económico.');
      valid = false;
    } else {
      setFieldError('sectorEconomico', '');
    }

    const acepta = document.getElementById('aceptaComunicaciones').checked;
    if (!acepta) {
      setFieldError(
        'aceptaComunicaciones',
        'Debes aceptar recibir información relacionada con el evento para continuar.'
      );
      valid = false;
    } else {
      setFieldError('aceptaComunicaciones', '');
    }

    return valid;
  }

  if (form) {
    form.querySelectorAll('input, select').forEach(function (field) {
      var eventName = field.tagName === 'SELECT' || field.type === 'checkbox' ? 'change' : 'input';
      field.addEventListener(eventName, function () {
        setFieldError(field.id, '');
        if (formAlert) formAlert.hidden = true;
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!validateForm()) {
        if (formAlert) {
          formAlert.textContent = 'Revisa los campos marcados antes de continuar.';
          formAlert.hidden = false;
        }
        return;
      }

      if (formAlert) formAlert.hidden = true;
      var nombreVal = document.getElementById('nombreCompleto').value.trim();
      try {
        sessionStorage.setItem('eds_participant_name', nombreVal);
      } catch (e) {}
      window.location.href = 'gracias.html?nombre=' + encodeURIComponent(nombreVal);
    });
  }

  // 5. Lógica de la página de confirmación (gracias.html)
  var participantEl = document.getElementById('participant-name');
  if (participantEl) {
    var params = new URLSearchParams(window.location.search);
    var savedName = params.get('nombre');
    if (!savedName) {
      try {
        savedName = sessionStorage.getItem('eds_participant_name');
      } catch (e) {}
    }
    if (savedName && savedName.trim()) {
      participantEl.textContent = savedName.trim();
    }
  }

  var MEET_URL = 'https://meet.google.com/mwi-whui-yri';
  var copyBtn = document.getElementById('copy-meet-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(MEET_URL).then(function () {
          copyBtn.textContent = '¡Copiado!';
          setTimeout(function () {
            copyBtn.textContent = 'Copiar enlace';
          }, 2000);
        });
      }
    });
  }

  // Calendarios: 12 ene 2027, 7:00 - 7:45 p. m. (VET = UTC-4 => 23:00 - 23:45 UTC)
  var calTitle = 'El Duelo Silencioso | Luis Antonio Yánez';
  var calDesc =
    'Encuentro online gratuito en vivo con Luis Antonio Yánez e invitado especial Brayner López. Enlace de Google Meet: ' +
    MEET_URL;

  var googleBtn = document.getElementById('cal-google');
  if (googleBtn) {
    googleBtn.href =
      'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent(calTitle) +
      '&dates=20270112T230000Z/20270112T234500Z' +
      '&details=' + encodeURIComponent(calDesc) +
      '&location=' + encodeURIComponent(MEET_URL);
  }

  var outlookBtn = document.getElementById('cal-outlook');
  if (outlookBtn) {
    outlookBtn.href =
      'https://outlook.live.com/calendar/0/deeplink/compose?path=/calendar/action/compose&rru=addevent' +
      '&subject=' + encodeURIComponent(calTitle) +
      '&startdt=2027-01-12T23:00:00Z' +
      '&enddt=2027-01-12T23:45:00Z' +
      '&body=' + encodeURIComponent(calDesc) +
      '&location=' + encodeURIComponent(MEET_URL);
  }

  var appleBtn = document.getElementById('cal-apple');
  if (appleBtn) {
    appleBtn.addEventListener('click', function () {
      var icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Luis Antonio Yanez//El Duelo Silencioso//ES',
        'BEGIN:VEVENT',
        'UID:el-duelo-silencioso-20270112@luisantonioyanez.com',
        'DTSTAMP:20261222T180000Z',
        'DTSTART:20270112T230000Z',
        'DTEND:20270112T234500Z',
        'SUMMARY:' + calTitle,
        'DESCRIPTION:' + calDesc,
        'LOCATION:' + MEET_URL,
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n');

      var blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'el-duelo-silencioso.ics';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  }
})();
