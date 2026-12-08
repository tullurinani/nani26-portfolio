import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../projects/driver-drowsiness-detection/web/app.js', import.meta.url), 'utf8');
function fixture() {
  const elements = {};
  const handlers = {};
  const element = id => elements[id] ||= {
    focus(){document.activeElement = this;}, style:{}, classList:{toggle(){}}, pause(){}, async play(){}, currentTime:0, readyState:2,
    addEventListener(type, fn) { handlers[id + type] = fn; }
  };
  const track = {stopped:false, stop(){this.stopped=true;}, addEventListener(type, fn){handlers[type]=fn;}};
  const stream = {getTracks:()=>[track], getVideoTracks:()=>[track]};
  const mediaDevices = {getUserMedia:async()=>stream};
  const document = {querySelector:element, addEventListener(type, fn){handlers[type]=fn;}};
  const model = {close(){this.closed=true;}, detectForVideo:()=>({
    faceLandmarks:[{}], faceBlendshapes:[{categories:['eyeBlinkLeft','eyeBlinkRight'].map(categoryName=>({categoryName,score:1}))}]
  })};
  const context = vm.createContext({document, navigator:{mediaDevices}, window:document, model,
    requestAnimationFrame:()=>1, cancelAnimationFrame(){}, HTMLMediaElement:{HAVE_CURRENT_DATA:2}, console:{error(){}}});
  vm.runInContext(source+'\nloadLandmarker = async () => landmarker = model;', context);
  return {element, handlers, document, mediaDevices, track, stream, model,
    start:handlers['#startBtnclick'], stop:handlers['#stopBtnclick'], frame:context.processFrame};
}
test('Stop releases a stream that arrives after cancellation', async () => {
  const f = fixture();
  let resolve;
  f.mediaDevices.getUserMedia = () => new Promise(done => {resolve=done;});
  const pending = f.start();
  await new Promise(setImmediate);
  f.stop();
  resolve(f.stream);
  await pending;
  assert.equal(f.track.stopped,true);
  assert.equal(f.element('#video').srcObject,null);
});
test('denied access leaves a retry path and a useful message', async () => {
  const f = fixture();
  f.mediaDevices.getUserMedia = async () => {throw {name:'NotAllowedError'};};
  await f.start();
  assert.match(f.element('#statusCopy').textContent,/browser settings/);
  assert.equal(f.element('#startBtn').disabled,false);
});
test('backgrounding stops capture and page exit releases the model', async () => {
  const f = fixture();
  await f.start();
  f.document.hidden=true;
  f.handlers.visibilitychange();
  assert.ok(f.track.stopped);
  f.handlers.pagehide();
  assert.ok(f.model.closed);
  assert.equal(f.element('#startBtn').disabled,false);
});
test('a frozen image cannot trigger an alert', async () => {
  const f = fixture();
  await f.start();
  for (let now=100; now<2300; now+=100) f.frame(now);
  assert.equal(f.element('#alertCount').textContent,'0');
  assert.equal(f.element('#timer').textContent,'0.0s');
});
test('continuous advancing frames trigger only one alert per episode', async () => {
  const f = fixture();
  await f.start();
  for (let now=100; now<3200; now+=100) {
    f.element('#video').currentTime=now/1000;
    f.frame(now);
  }
  assert.equal(f.element('#alertCount').textContent,'1');
});

test('focus follows enabled camera controls without stealing it from sound settings', async () => {
  const f = fixture();
  const start = f.element('#startBtn');
  const stop = f.element('#stopBtn');
  start.focus();
  await f.start();
  assert.equal(f.document.activeElement, stop);
  f.stop();
  assert.equal(f.document.activeElement, start);
  f.mediaDevices.getUserMedia = async () => { throw new Error('blocked'); };
  await f.start();
  assert.equal(f.document.activeElement, start);
  const sound = f.element('#soundEnabled');
  sound.focus();
  f.stop();
  assert.equal(f.document.activeElement, sound);
});

test('missing or invalid scores never imply open eyes or extend an episode', async () => {
  const f = fixture();
  await f.start();
  f.frame(100);
  for (const score of [undefined, NaN, Infinity, -1, 1.2]) {
    f.model.detectForVideo = () => ({faceLandmarks:[{}], faceBlendshapes:[{categories:[
      {categoryName:'eyeBlinkLeft',score:1}, {categoryName:'eyeBlinkRight',score}
    ]}]});
    f.element('#video').currentTime += 0.1;
    f.frame(f.element('#video').currentTime * 1000 + 100);
    assert.equal(f.element('#statusTitle').textContent,'Eye scores unavailable');
    assert.equal(f.element('#timer').textContent,'0.0s');
  }
});

test('unchanged frames do not rewrite the camera overlay or timer', async () => {
  const f = fixture();
  await f.start();
  f.model.detectForVideo = () => ({faceLandmarks:[]});
  f.frame(100);
  for (const id of ['#cameraState','#timer','#statusTitle','#statusCopy']) {
    const value = f.element(id).textContent;
    Object.defineProperty(f.element(id),'textContent',{get:()=>value, set:()=>assert.fail('rewrote '+id)});
  }
  f.element('#video').currentTime = 0.2;
  f.frame(200);
  assert.equal(f.element('#statusTitle').textContent,'Face not detected');
});

test('muted camera interrupts timing and stale track events cannot stop a restart', async () => {
  const f = fixture();
  await f.start();
  const oldEnd = f.handlers.ended;
  f.frame(100);
  f.track.muted = true;
  f.handlers.mute();
  for (let now=200; now<=2400; now+=100) {
    f.element('#video').currentTime = now / 1000;
    f.frame(now);
  }
  assert.equal(f.element('#statusTitle').textContent,'Camera paused');
  assert.equal(f.element('#alertCount').textContent,'0');
  f.track.muted = false;
  f.frame(2500);
  assert.equal(f.element('#statusTitle').textContent,'Eyes appear closed');
  f.stop();
  await f.start();
  oldEnd();
  assert.equal(f.element('#cameraLabel').textContent,'Camera on');
  f.handlers.ended();
  assert.equal(f.element('#statusTitle').textContent,'Camera disconnected');
});
