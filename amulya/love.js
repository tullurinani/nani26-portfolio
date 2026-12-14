const find = selector => document.querySelector(selector);
const title = find('h1');
const form = find('form');
const date = find('#date');
const effects = find('#effects');
const stop = find('.love-stop');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const memories = [
  3329, 3335, 3330, 3334, 3326, 3331, 'clip', 3333, 3343, 3332,
  3338, 3341, 3327, 3339, 3336, 3342, 3328, 3340, 3344
];
let timer;

function home() {
  location.replace('/');
}

function stopEffects() {
  clearTimeout(timer);
  effects.replaceChildren();
  if (document.activeElement === stop) find('#close').focus();
  stop.hidden = true;
}

function showMemories() {
  const gallery = document.createElement('div');
  gallery.className = 'love-memories';
  memories.forEach((id, index) => {
    const frame = document.createElement('div');
    frame.className = 'love-memory';
    const lane = index * 3 % 5;
    const direction = index % 2 ? -1 : 1;
    frame.style[index % 2 ? 'right' : 'left'] = (4 + lane * 10) + '%';
    frame.style.setProperty('--tilt', -direction * (7 + lane * 3) + 'deg');
    frame.style.setProperty('--drift', direction * (12 + lane * 4) + 'px');
    frame.style.animationDelay = index * .43 + 's';
    frame.style.animationDuration = 5.8 + index % 4 * .55 + 's';
    const video = id === 'clip';
    const media = document.createElement(video ? 'video' : 'img');
    if (video) {
      Object.assign(media, {muted: true, playsInline: true, autoplay: true, loop: true});
    } else {
      media.alt = '';
    }
    media.src = './memories/' + id + (video ? '.mp4' : '.webp');
    frame.append(media);
    gallery.append(frame);
  });
  effects.append(gallery);
  timer = setTimeout(stopEffects, 16000);
}

function celebrate() {
  if (motion.matches) return;
  stop.hidden = false;
  const rain = document.createElement('div');
  rain.className = 'love-rain';
  for (let i = 0; i < 64; i++) {
    const heart = document.createElement('i');
    const x = i * 37 % 101;
    heart.style.setProperty('--x', x + '%');
    heart.style.setProperty('--burst', (50 - x) + 'vw');
    heart.style.setProperty('--size', 10 + i * 13 % 34 + 'px');
    heart.style.setProperty('--turn', (i % 2 ? 1 : -1) * (60 + i * 23 % 200) + 'deg');
    heart.style.animationDelay = i % 5 * .4 + i % 7 * .045 + 's';
    heart.style.animationDuration = 2.7 + i % 9 * .19 + 's';
    if (i % 7 === 6) {
      heart.className = 'love-rain-spark';
      heart.textContent = '✦';
    } else {
      heart.append(find('.love-symbol svg').cloneNode(true));
    }
    rain.append(heart);
  }
  effects.append(rain);
  timer = setTimeout(showMemories, 750);
}

find('#yes').onclick = () => {
  find('#question').hidden = true;
  title.textContent = 'When did I proposed?';
  form.hidden = false;
  date.focus();
};
find('#no').onclick = () => {
  find('#question').hidden = true;
  title.textContent = 'Sorry, you missed your chance!';
  title.focus();
  setTimeout(home, 2200);
};
date.oninput = () => {
  find('#error').hidden = true;
  date.removeAttribute('aria-invalid');
};
form.onsubmit = event => {
  event.preventDefault();
  if (date.value !== '2023-01-26') {
    find('#error').hidden = false;
    date.setAttribute('aria-invalid', 'true');
    date.focus();
    return;
  }
  form.hidden = true;
  find('.love-card').dataset.celebrating = 'true';
  title.textContent = 'I Love youuu!';
  const emoji = document.createElement('span');
  emoji.className = 'love-emojis';
  emoji.textContent = '🫠❤️';
  title.append(emoji);
  find('#finish').hidden = false;
  title.focus();
  celebrate();
};
find('#cancel').onclick = home;
find('#close').onclick = home;
stop.onclick = stopEffects;
motion.addEventListener('change', stopEffects);
