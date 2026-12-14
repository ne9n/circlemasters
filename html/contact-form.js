(function () {
  const form = document.getElementById('club-contact-form');
  const status = document.getElementById('contact-form-status');
  const officerList = document.getElementById('club-officers');
  const submitButton = form.querySelector('button[type="submit"]');

  fetch('./contact-recipients.json')
    .then(function (response) {
      if (!response.ok) {
        throw new Error('Contact recipients could not be loaded.');
      }
      return response.json();
    })
    .then(function (config) {
      if (config.routing !== 'all' || !Array.isArray(config.officers) || config.officers.length === 0) {
        throw new Error('Contact recipients are not configured.');
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const officers = config.officers.filter(function (officer) {
        return officer &&
          typeof officer.name === 'string' &&
          typeof officer.role === 'string' &&
          typeof officer.email === 'string' &&
          emailPattern.test(officer.email);
      });

      if (officers.length !== config.officers.length) {
        throw new Error('One or more contact recipients are invalid.');
      }

      officers.forEach(function (officer) {
        const item = document.createElement('li');
        item.textContent = officer.name + ' — ' + officer.role;
        officerList.appendChild(item);
      });

      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const values = new FormData(form);
        const subject = 'Circle Masters website inquiry: ' + values.get('topic');
        const body = [
          'Name: ' + values.get('name'),
          'Email: ' + values.get('email'),
          'Phone: ' + (values.get('phone') || 'Not provided'),
          '',
          'Message:',
          values.get('message')
        ].join('\n');
        const recipients = officers.map(function (officer) {
          return officer.email;
        }).join(',');

        status.textContent = 'Opening your email application. Review and send the message there.';
        window.location.href = 'mailto:' + recipients +
          '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(body);
      });

      submitButton.disabled = false;
      status.textContent = 'Your message will be addressed to the listed club officer(s) in your email application.';
    })
    .catch(function (error) {
      console.error('Unable to initialize the club contact form:', error);
      status.textContent = 'The contact form is unavailable because club contact details could not be loaded.';
    });
})();
