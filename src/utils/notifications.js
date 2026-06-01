// Audio context for sound generation
let audioContext = null;

// Initialize audio context (must be called after user interaction)
const initAudioContext = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioContext;
};

// Generate work complete sound (uplifting two-tone)
const playWorkCompleteSound = () => {
  const ctx = initAudioContext();
  const now = ctx.currentTime;

  // First tone
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(523.25, now); // C5
  gain1.gain.setValueAtTime(0.3, now);
  gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
  osc1.connect(gain1);
  gain1.connect(ctx.destination);
  osc1.start(now);
  osc1.stop(now + 0.5);

  // Second tone (higher)
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(659.25, now + 0.2); // E5
  gain2.gain.setValueAtTime(0, now);
  gain2.gain.setValueAtTime(0.3, now + 0.2);
  gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.7);
  osc2.connect(gain2);
  gain2.connect(ctx.destination);
  osc2.start(now + 0.2);
  osc2.stop(now + 0.7);
};

// Generate break complete sound (gentle three-tone descending)
const playBreakCompleteSound = () => {
  const ctx = initAudioContext();
  const now = ctx.currentTime;

  const tones = [
    { freq: 659.25, time: 0 },     // E5
    { freq: 523.25, time: 0.2 },   // C5
    { freq: 440, time: 0.4 }       // A4
  ];

  tones.forEach(({ freq, time }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + time);
    gain.gain.setValueAtTime(0, now);
    gain.gain.setValueAtTime(0.2, now + time);
    gain.gain.exponentialRampToValueAtTime(0.01, now + time + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + time);
    osc.stop(now + time + 0.3);
  });
};

// Play appropriate sound based on session type
export const playSound = (sessionType) => {
  try {
    if (sessionType === 'work') {
      playWorkCompleteSound();
    } else {
      playBreakCompleteSound();
    }
  } catch (error) {
    console.warn('Failed to play sound:', error);
  }
};

// Request notification permission
export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.warn('Browser does not support notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission === 'denied') {
    return false;
  }

  const permission = await Notification.requestPermission();
  return permission === 'granted';
};

// Show browser notification
export const showNotification = (title, options = {}) => {
  if (!('Notification' in window)) {
    showVisualNotification(title, options.body);
    return;
  }

  if (Notification.permission === 'granted') {
    new Notification(title, {
      icon: '/icon-192x192.png',
      badge: '/icon-192x192.png',
      vibrate: [200, 100, 200],
      ...options
    });
  } else {
    // Fallback to visual notification
    showVisualNotification(title, options.body);
  }
};

// Visual notification fallback (in-app notification)
const showVisualNotification = (title, message) => {
  const notification = document.createElement('div');
  notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg z-50 animate-pulse';
  notification.innerHTML = `
    <div class="font-bold">${title}</div>
    <div class="text-sm opacity-90">${message || ''}</div>
  `;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 5000);
};

// Main notification handler
export const notify = async (sessionType, soundEnabled = true) => {
  const title = sessionType === 'work'
    ? 'Work Session Complete!'
    : 'Break Time Over!';

  const message = sessionType === 'work'
    ? 'Time for a break.'
    : 'Ready to focus?';

  // Play sound if enabled
  if (soundEnabled) {
    playSound(sessionType);
  }

  // Show notification
  showNotification(title, { body: message });
};
