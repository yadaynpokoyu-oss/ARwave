importScripts('./node_modules/@breezystack/lamejs/dist/lamejs.iife.js');

let encoder = null;
let totalFrames = 0;
let encodedFrames = 0;
let outputChunks = [];

self.onmessage = event => {
  const { id, type } = event.data;
  try {
    if (type === 'start') {
      const { sampleRate, bitrate, totalFrames: expectedFrames } = event.data;
      if (!Number.isFinite(sampleRate) || !Number.isFinite(bitrate) || !Number.isFinite(expectedFrames) ||
          sampleRate < 8000 || bitrate < 32 || bitrate > 320 || expectedFrames < 1) {
        throw new Error('Invalid MP3 encoder settings.');
      }
      encoder = new lamejs.Mp3Encoder(2, sampleRate, bitrate);
      totalFrames = expectedFrames;
      encodedFrames = 0;
      outputChunks = [];
      self.postMessage({ id, type: 'ready' });
      return;
    }

    if (!encoder) throw new Error('The MP3 encoder has not been initialized.');

    if (type === 'encode') {
      const left = new Float32Array(event.data.left);
      const right = new Float32Array(event.data.right);
      if (left.length !== right.length) throw new Error('The audio channels have different lengths.');
      const blockSize = 1152;
      for (let offset = 0; offset < left.length; offset += blockSize) {
        const length = Math.min(blockSize, left.length - offset);
        const leftPcm = new Int16Array(length);
        const rightPcm = new Int16Array(length);
        for (let sample = 0; sample < length; sample++) {
          leftPcm[sample] = Math.max(-32768, Math.min(32767, Math.round(left[offset + sample] * 32767)));
          rightPcm[sample] = Math.max(-32768, Math.min(32767, Math.round(right[offset + sample] * 32767)));
        }
        const encoded = encoder.encodeBuffer(leftPcm, rightPcm);
        if (encoded.length) outputChunks.push(new Uint8Array(encoded));
      }
      encodedFrames += left.length;
      self.postMessage({
        type: 'progress',
        percent: Math.min(99, Math.floor(encodedFrames / totalFrames * 100))
      });
      self.postMessage({ id, type: 'encoded' });
      return;
    }

    if (type === 'finish') {
      const finalChunk = encoder.flush();
      if (finalChunk.length) outputChunks.push(new Uint8Array(finalChunk));
      const totalLength = outputChunks.reduce((total, chunk) => total + chunk.length, 0);
      const output = new Uint8Array(totalLength);
      let offset = 0;
      for (const chunk of outputChunks) {
        output.set(chunk, offset);
        offset += chunk.length;
      }
      encoder = null;
      outputChunks = [];
      self.postMessage({ id, type: 'finished', buffer: output.buffer }, [output.buffer]);
      return;
    }

    throw new Error('Unknown MP3 encoder operation.');
  } catch (error) {
    self.postMessage({ id, type: 'error', message: error.message || String(error) });
  }
};
