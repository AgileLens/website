export function bindLightbox(doc: Document, close: () => void, move: (step: number) => void) {
  const previous = doc.body.style.overflow;
  doc.body.style.overflow = 'hidden';
  function handleKey(event: KeyboardEvent) {
    switch (event.key) {
      case 'Escape': close(); break;
      case 'ArrowLeft': move(-1); break;
      case 'ArrowRight': move(1); break;
      default: return;
    }
    event.preventDefault();
  }
  doc.addEventListener('keydown', handleKey);
  return () => {
    doc.removeEventListener('keydown', handleKey);
    doc.body.style.overflow = previous;
  };
}
