// Closes the phone menu after a tap on a link, a tap outside, or Escape.
const menu = document.querySelector('.menu');
document.addEventListener('click', (e) => { if (menu.open && (e.target.closest('.menu a') || !e.target.closest('.menu'))) menu.open = false; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.firstElementChild.focus(); } });
