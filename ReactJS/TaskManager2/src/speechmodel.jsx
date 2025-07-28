let socket;
let audioContext;
let processor;
let stream;

export function startSpeechRecognition(onTranscript) {
  socket = new WebSocket("ws://localhost:9000/ws/speech");

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.text) {
      console.log("🎤 Final:", data.text);
      onTranscript(data.text);
    } else if (data.partial) {
      console.log("🗣️ Partial:", data.partial);
    }
  };

  socket.onopen = () => {
    navigator.mediaDevices.getUserMedia({ audio: true }).then((micStream) => {
      stream = micStream;
      audioContext = new AudioContext({ sampleRate: 16000 });
      const input = audioContext.createMediaStreamSource(micStream);
      processor = audioContext.createScriptProcessor(4096, 1, 1);

      input.connect(processor);
      processor.connect(audioContext.destination);

      processor.onaudioprocess = function (e) {
        let float32Array = e.inputBuffer.getChannelData(0);
        let int16Array = convertFloat32ToInt16(float32Array);
        if (socket.readyState === 1) {
          socket.send(int16Array.buffer);
        }
      };
    });
  };
}

export function stopSpeechRecognition() {
  if (processor) processor.disconnect();
  if (audioContext) audioContext.close();
  if (stream) stream.getTracks().forEach((track) => track.stop());
  if (socket) socket.close();
}

function convertFloat32ToInt16(buffer) {
  let l = buffer.length;
  let result = new Int16Array(l);
  for (let i = 0; i < l; i++) result[i] = buffer[i] * 32767;
  return result;
}


