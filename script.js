document.addEventListener("DOMContentLoaded", function(event) {

    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    const globalGain = audioCtx.createGain();
    globalGain.gain.setValueAtTime(0.8, audioCtx.currentTime);
    globalGain.connect(audioCtx.destination);
    

    const keyboardFrequencyMap = {
        '90': 261.625565300598634,  //Z - C
        '83': 277.182630976872096, //S - C#
        '88': 293.664767917407560,  //X - D
        '68': 311.126983722080910, //D - D#
        '67': 329.627556912869929,  //C - E
        '86': 349.228231433003884,  //V - F
        '71': 369.994422711634398, //G - F#
        '66': 391.995435981749294,  //B - G
        '72': 415.304697579945138, //H - G#
        '78': 440.000000000000000,  //N - A
        '74': 466.163761518089916, //J - A#
        '77': 493.883301256124111,  //M - B
        '81': 523.251130601197269,  //Q - C
        '50': 554.365261953744192, //2 - C#
        '87': 587.329535834815120,  //W - D
        '51': 622.253967444161821, //3 - D#
        '69': 659.255113825739859,  //E - E
        '82': 698.456462866007768,  //R - F
        '53': 739.988845423268797, //5 - F#
        '84': 783.990871963498588,  //T - G
        '54': 830.609395159890277, //6 - G#
        '89': 880.000000000000000,  //Y - A
        '55': 932.327523036179832, //7 - A#
        '85': 987.766602512248223,  //U - B
    };

    const waveformSelect = document.getElementById('waveform');

    window.addEventListener('keydown', keyDown, false);
    window.addEventListener('keyup', keyUp, false);

    const activeOscillators = {};

    function setGlobalGainForVoices(n) {
        const now = audioCtx.currentTime;
      
        const base = 0.9;
        const target = base / n;
      
        const current = globalGain.gain.value;
      
        globalGain.gain.cancelScheduledValues(now);
        globalGain.gain.setValueAtTime(current, now);
      
        const tc = (target < current) ? 0.01 : 0.12;
      
        globalGain.gain.setTargetAtTime(target, now, tc);
      }       

    function keyDown(event) {
        const key = (event.detail || event.which).toString();
        if (keyboardFrequencyMap[key] && !activeOscillators[key]) {
            playNote(key);
        }
    }    

    function keyUp(event) {
        const key = (event.detail || event.which).toString();
      
        if (keyboardFrequencyMap[key] && activeOscillators[key]) {
          const { osc, noteGain } = activeOscillators[key];
          const now = audioCtx.currentTime;
          const releaseTime = 0.3;
      
          noteGain.gain.cancelScheduledValues(now);
          noteGain.gain.setValueAtTime(Math.max(noteGain.gain.value, 0.0001), now);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, now + releaseTime);
      
          osc.stop(now + releaseTime + 0.02);
      
          setTimeout(() => {
            if (activeOscillators[key]) {
              delete activeOscillators[key];
              const n = Object.keys(activeOscillators).length;
              if (n > 0) setGlobalGainForVoices(n);
            }
          }, (releaseTime + 0.03) * 1000);
        }
      }
      
      function setBackgroundFromFreq(freq) {
        const minF = 261.6;
        const maxF = 987.8;
        const t = Math.min(1, Math.max(0, (freq - minF) / (maxF - minF)));
        const hue = Math.round(t * 360);
      
        document.body.style.background = `hsl(${hue}, 80%, 90%)`;
      }
      

    function playNote(key) {
        const now = audioCtx.currentTime;
      
        const nextVoices = Object.keys(activeOscillators).length + 1;
      
        setGlobalGainForVoices(nextVoices);
      
        const osc = audioCtx.createOscillator();

        const freq = keyboardFrequencyMap[key];
        osc.frequency.setValueAtTime(freq, now);
        setBackgroundFromFreq(freq);        

        osc.type = waveformSelect.value;
      
        const noteGain = audioCtx.createGain();
      
        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.exponentialRampToValueAtTime(1.0, now + 0.03);
      
        osc.connect(noteGain);
        noteGain.connect(globalGain);
      
        osc.start(now);
      
        activeOscillators[key] = { osc, noteGain };
      } 

});