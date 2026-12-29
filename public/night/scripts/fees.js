/* The fee check on the SPECTS page: a payment only counts once a person has found it in the bank app.
   The teams, numbers and amounts are made up, and nothing leaves the page. */
const PAYMENTS = [
  ['402918', 'Patna Panthers'],
  ['402921', 'Ganga Riders'],
  ['402934', 'Magadh Eleven'],
];

export function start(root) {
  const form = root.querySelector('form');
  const number = root.querySelector('input[type=text]');
  const bank = root.querySelector('.bank');
  const paid = root.querySelector('.paid');
  const again = root.querySelector('.again');
  const status = root.querySelector('[role=status]');
  const steps = [...document.querySelectorAll('.workflow li')];
  let sent = '';

  function show(step, text) {
    steps.forEach((li, i) => {
      li.classList.toggle('done', i < step);
      li.toggleAttribute('aria-current', i === step);
      if (i === step) li.setAttribute('aria-current', 'step');
    });
    status.textContent = text;
  }
  function reset() {
    sent = '';
    form.hidden = false;
    bank.hidden = paid.hidden = again.hidden = true;
    paid.disabled = true;
    show(1, 'You are the team. The fee is paid by UPI; enter the reference it gave you.');
  }

  bank.append(
    ...PAYMENTS.map(([ref, name]) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.textContent = `UPI ${ref} from ${name}`;
      row.addEventListener('click', () => {
        const match = ref === sent;
        bank.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === row)));
        paid.disabled = !match;
        status.textContent = match
          ? 'Found it. The numbers match, so the fee can be marked as paid.'
          : `That is a different payment. The team sent ${sent}.`;
      });
      return row;
    }),
  );
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    sent = number.value.trim();
    if (!sent) return number.focus();
    form.hidden = true;
    bank.hidden = paid.hidden = again.hidden = false;
    bank.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    const known = PAYMENTS.some(([ref]) => ref === sent);
    show(2, `Now you are the organiser. Look for ${sent} in the bank app.${known ? '' : ' If it is not there, the entry stays unpaid.'}`);
    bank.querySelector('button').focus({ preventScroll: true });
  });
  paid.addEventListener('click', () => {
    bank.hidden = paid.hidden = true;
    show(4, 'Fee confirmed. The team is in.');
    again.focus({ preventScroll: true });
  });
  again.addEventListener('click', () => {
    reset();
    number.focus({ preventScroll: true });
  });
  reset();
  root.classList.add('ready');
}
