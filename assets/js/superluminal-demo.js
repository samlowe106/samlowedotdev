/* Click-to-launch for _includes/superluminal-demo.html. WebGPU is checked as
   soon as this runs. With it, the Launch button appears, and nothing is
   fetched until it is pressed; then the wasm-bindgen module named by
   data-module is imported and started, and Bevy draws into the canvas.
   Without it, the stage plays a recording of the generator instead, fetched
   only once the demo nears the viewport. */
(() => {
  const demo = document.querySelector('.superluminal-demo');
  if (!demo) return;
  const stage = demo.querySelector('.superluminal-stage');
  const canvas = demo.querySelector('canvas');
  const cover = demo.querySelector('.superluminal-cover');
  const launch = demo.querySelector('.superluminal-launch');
  const status = demo.querySelector('.superluminal-status');
  const fullscreen = demo.querySelector('.superluminal-fullscreen');
  const video = demo.querySelector('.superluminal-fallback');
  const fallbackNote = demo.querySelector('.superluminal-fallback-note');

  /* Reduced-motion visitors keep the still poster, as in
     _includes/homology/pacman-torus.html. */
  const loadRecording = () => {
    video.poster = video.dataset.poster;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    video.preload = 'auto';
    video.autoplay = true;
    video.src = video.dataset.src;
    video.play().catch(() => {});
  };

  const showRecording = () => {
    canvas.hidden = true;
    cover.hidden = true;
    video.hidden = false;
    fallbackNote.hidden = false;
    if (!('IntersectionObserver' in window)) {
      loadRecording();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      loadRecording();
    }, { rootMargin: '200px' });
    observer.observe(stage);
  };

  const webgpu = navigator.gpu
    ? navigator.gpu.requestAdapter().then((adapter) => Boolean(adapter), () => false)
    : Promise.resolve(false);
  webgpu.then((supported) => {
    if (supported) launch.hidden = false;
    else showRecording();
  });

  launch.addEventListener('click', async () => {
    launch.disabled = true;
    status.textContent = 'Loading...';
    /* Bevy sizes the canvas once it is drawing, so that is when the cover goes. */
    const ready = new MutationObserver(() => {
      ready.disconnect();
      cover.hidden = true;
      fullscreen.hidden = !document.fullscreenEnabled;
      canvas.focus();
    });
    ready.observe(canvas, { attributes: true });
    try {
      const { default: init } = await import(demo.dataset.module);
      await init();
    } catch (e) {
      /* winit leaves its startup function by throwing, which is not a failure. */
      if (!String(e).includes('Using exceptions for control flow')) {
        ready.disconnect();
        status.textContent = `The viewer couldn't start: ${e}`;
      }
    }
  });

  fullscreen.addEventListener('click', () => {
    stage.requestFullscreen().then(() => canvas.focus(), () => {});
  });
})();
