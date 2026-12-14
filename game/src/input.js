// Mouse + keyboard input for Ronda Jam 3, converted to canvas coordinates.
export function attachInput(canvas, handlers) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      px: (event.clientX - rect.left) * (canvas.width / rect.width),
      py: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }
  canvas.addEventListener('mousemove', (event) => handlers.hover(toCanvas(event)));
  canvas.addEventListener('click', (event) => handlers.click(toCanvas(event)));
  window.addEventListener('keydown', (event) => {
    if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
    handlers.key(event.code);
  });
}
