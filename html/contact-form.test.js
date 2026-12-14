const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, 'contact-form.js'), 'utf8');

function createContactForm(config) {
  const handlers = {};
  const errors = [];
  const officerItems = [];
  const submitButton = { disabled: true };
  const values = {
    name: 'Test Pilot',
    email: 'pilot@example.com',
    phone: '',
    topic: 'Control-line question',
    message: 'Please tell me about the club.'
  };
  const form = {
    addEventListener: function (eventName, handler) {
      handlers[eventName] = handler;
    },
    querySelector: function () {
      return submitButton;
    }
  };
  const status = { textContent: '' };
  const officerList = {
    appendChild: function (item) {
      officerItems.push(item);
    }
  };
  const elements = {
    'club-contact-form': form,
    'contact-form-status': status,
    'club-officers': officerList
  };
  const window = { location: { href: '' } };

  vm.runInNewContext(source, {
    document: {
      getElementById: function (id) {
        return elements[id];
      },
      createElement: function () {
        return { textContent: '' };
      }
    },
    fetch: async function () {
      return { ok: true, json: async function () { return config; } };
    },
    FormData: class {
      get(name) {
        return values[name];
      }
    },
    window,
    console: {
      error: function (...args) {
        errors.push(args);
      }
    }
  });

  return {
    errors,
    handlers,
    officerItems,
    status,
    submitButton,
    window
  };
}

test('mailto form addresses every configured officer and encodes the message', async () => {
  const form = createContactForm({
    routing: 'all',
    officers: [
      { role: 'President', name: 'Pat Pilot', email: 'pat@example.com' },
      { role: 'Vice President', name: 'Lee Flyer', email: 'lee@example.com' }
    ]
  });
  await new Promise(setImmediate);

  assert.equal(form.submitButton.disabled, false);
  assert.deepEqual(form.officerItems.map(item => item.textContent), [
    'Pat Pilot — President',
    'Lee Flyer — Vice President'
  ]);
  form.handlers.submit({ preventDefault: function () {} });
  assert.match(form.window.location.href, /^mailto:pat@example\.com,lee@example\.com\?/);
  assert.match(decodeURIComponent(form.window.location.href), /Please tell me about the club\./);
});

test('invalid recipient configuration disables the form and reports the error', async () => {
  const form = createContactForm({
    routing: 'all',
    officers: [{ role: 'President', name: 'Pat Pilot', email: 'not-an-email' }]
  });
  await new Promise(setImmediate);

  assert.equal(form.submitButton.disabled, true);
  assert.match(form.status.textContent, /contact form is unavailable/i);
  assert.equal(form.errors.length, 1);
});
