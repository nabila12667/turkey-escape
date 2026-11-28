// Turkey Escape — input: keyboard, mouse and touch, all funnelled into
// the same four actions the game loop reads.
export function createInput(canvas, hooks) {
  const state = { jumpQueued: false, slideQueued: false, anyQueued: false };

  function queueJump() {
    state.jumpQueued = true;
    state.anyQueued = true;
    hooks.onAction();
  }

  function queueSlide() {
    state.slideQueued = true;
    state.anyQueued = true;
    hooks.onAction();
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    const key = event.key;
    if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') {
      event.preventDefault();
      queueJump();
    } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
      event.preventDefault();
      queueSlide();
    } else if (key === 'p' || key === 'P' || key === 'Escape') {
      hooks.onPause();
    } else if (key === 'm' || key === 'M') {
      hooks.onMute();
    } else if (key === 'r' || key === 'R' || key === 'Enter') {
      hooks.onRestart();
    }
  }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    hooks.onTap(x, y);
  }

  window.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    // The loop takes the queued actions once per frame.
    take() {
      const taken = { jump: state.jumpQueued, slide: state.slideQueued, any: state.anyQueued };
      state.jumpQueued = false;
      state.slideQueued = false;
      state.anyQueued = false;
      return taken;
    },
    queueJump,
    queueSlide,
  };
}
