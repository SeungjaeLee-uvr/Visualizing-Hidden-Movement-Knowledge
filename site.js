'use strict';
const scenes = [
 [
  "Overview",
  "Follow the same instruction in the headset and on the wall.",
  "#8995a7"
 ],
 [
  "Inhale",
  "The blue circle fills as the learner inhales.",
  "#009ec6"
 ],
 [
  "Exhale",
  "The circle empties as the punch ends.",
  "#009ec6"
 ],
 [
  "Center placement",
  "Keep the vertical line between the feet.",
  "#8b5ae7"
 ],
 [
  "Center movement",
  "The two rings overlap as the center moves toward the left foot.",
  "#8b5ae7"
 ],
 [
  "Forefoot support",
  "Pivot on the left forefoot, highlighted in orange.",
  "#ea9b12"
 ],
 [
  "Heel contact",
  "Keep the right heel on the floor throughout the turn.",
  "#ea9b12"
 ],
 [
  "Contact order",
  "The right forefoot touches down first, followed by the heel.",
  "#0bab80"
 ],
 [
  "Heel and block",
  "Finish the inside block as the heel touches down.",
  "#e7297c"
 ],
 [
  "Heel and punch",
  "Complete the punch at the instant the heel touches down.",
  "#e7297c"
 ]
];
const $ = selector => document.querySelector(selector);
const cue = $('#cue');
cue.addEventListener('click', () => {
  const on = cue.getAttribute('aria-checked') !== 'true';
  cue.setAttribute('aria-checked', String(on));
  $('.hero-vis').classList.toggle('off', !on);
  $('#cue-state').textContent = on ? 'Cue ON' : 'Cue OFF';
});
const video = $('video');
let current = -1;
let stopAt = null;
const chapters = scenes.map(([name, description, color], index) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.style.setProperty('--dot', color);
  const stamp = '0:' + String(index * 3).padStart(2,'0');
  btn.innerHTML = name + '<time>' + stamp + '</time>';
  btn.setAttribute('aria-label', name + ' at ' + stamp + '. ' + description);
  btn.addEventListener('click', () => {
    if (video.getBoundingClientRect().top < 12) video.scrollIntoView({block:'start'});
    playFrom(index, index !== 0);
  });
  $('#chapters').append(btn);
  return btn;
});
function highlight(index) {
  if (current === index) return;
  if (current >= 0) chapters[current].removeAttribute('aria-current');
  current = index;
  chapters[index].setAttribute('aria-current', 'true');
  $('#scene-title').textContent = scenes[index][0];
  $('#scene-copy').textContent = scenes[index][1];
}
function playFrom(index, single) {
  stopAt = single ? (index + 1) * 3 - 0.055 : null;
  video.currentTime = index * 3;
  highlight(index);
  video.play().catch(() => { stopAt = null; });
}
function follow() {
  if (video.paused || video.ended) return;
  if (stopAt !== null && video.currentTime >= stopAt) {
    const end = stopAt;
    stopAt = null;
    video.pause();
    video.currentTime = end;
    return;
  }
  highlight(Math.min(9, Math.floor(video.currentTime / 3)));
  requestAnimationFrame(follow);
}
video.addEventListener('playing', follow);
video.addEventListener('pause', () => {stopAt = null;});
video.addEventListener('seeking', () => {
  if (stopAt !== null && (video.currentTime > stopAt || video.currentTime < stopAt - 3)) stopAt = null;
  highlight(Math.min(9, Math.floor(video.currentTime / 3)));
});
$('.watch').addEventListener('click', () => playFrom(0, false));
highlight(0);
const pairs = [[6,6],[6,7],[4,8],[0,1]];
const group = document.querySelectorAll('[data-n]');
function showScores(n) {
  const rows = pairs.slice(0,n);
  group.forEach(btn => btn.setAttribute('aria-pressed', String(Number(btn.dataset.n) === n)));
  $('#bars').innerHTML = rows.map(([off,on],i) =>
    '<div class="score" role="row"><span role="rowheader">P0' + (i+1) +
    '</span><div class="tracks" role="presentation">' +
    [off,on].map((v,j) => '<div class="bar" role="cell" aria-label="Cue ' + (j ? 'ON' : 'OFF') +
       ', ' + v + ' out of 8" style="width:' + (v / 8 * 100) + '%"><b>' + v + '</b></div>').join('') +
    '</div></div>').join('');
  const means = [0,1].map(j => rows.reduce((sum,pair) => sum + pair[j],0) / n);
  $('#means').textContent = means.map(x => x.toFixed(2)).join(' → ');
  $('#delta').textContent = '+' + (means[1] - means[0]).toFixed(2) + ' points';
}
group.forEach(btn => btn.addEventListener('click', () => showScores(Number(btn.dataset.n))));
showScores(3);

