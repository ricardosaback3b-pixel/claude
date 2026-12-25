// Roda antes de a página aparecer: a abertura toca uma vez por visita.
try {
  if (sessionStorage.getItem('abertura')) document.documentElement.classList.add('visto');
  sessionStorage.setItem('abertura', '1');
} catch { /* sem armazenamento, a abertura toca de novo */ }
