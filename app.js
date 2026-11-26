const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;

let audioContext;

function playTone(context, type) {
  const presets = {
    hover: { waveform: "sine", start: 300, end: 150, duration: 0.12, volume: 0.035 },
    click: { waveform: "sine", start: 400, end: 800, duration: 0.1, volume: 0.04 },
  };
  const preset = presets[type];
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;
  const end = now + preset.duration;

  oscillator.type = preset.waveform;
  oscillator.frequency.setValueAtTime(preset.start, now);
  if (preset.end) {
    oscillator.frequency.exponentialRampToValueAtTime(preset.end, end);
  }

  gain.gain.setValueAtTime(preset.volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, end);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(end);
}

function playSound(type) {
  if (!AudioContextConstructor) return;

  try {
    audioContext ??= new AudioContextConstructor();
    if (audioContext.state === "suspended") {
      audioContext.resume().then(() => {
        if (audioContext?.state === "running") {
          playTone(audioContext, type);
        }
      }).catch((error) => {
        console.warn("Button sound could not be played.", error);
      });
      return;
    }

    if (audioContext.state === "running") {
      playTone(audioContext, type);
    }
  } catch (error) {
    console.warn("Button sound could not be played.", error);
  }
}

document
  .querySelectorAll(".brand, .button, .social-link, .card-link, .tag[href]")
  .forEach((target) => {
    target.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse" && audioContext?.state === "running") {
        playSound("hover");
      }
    });
    target.addEventListener("click", () => playSound("click"));
  });

const revealTargets = document.querySelectorAll(
  ".section-heading, .achievement-card, .project-card, .background-card, .toolkit-card",
);

if (
  "IntersectionObserver" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealTargets.forEach((target) => {
    target.classList.add("reveal-on-scroll");
    revealObserver.observe(target);
  });
}
