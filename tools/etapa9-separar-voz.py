# Etapa 9: separa la voz de la canción con un modelo MDX-Net en formato ONNX, solo en este equipo.
# Necesita Python con numpy y onnxruntime, ffmpeg y el modelo Kim_Vocal_2.onnx (unos 66 MB, del repositorio público
# de Ultimate Vocal Remover). El modelo no va en el repositorio: se descarga aparte y solo con autorización.
# Uso: py -I tools/etapa9-separar-voz.py <Kim_Vocal_2.onnx> <cancion.m4a> <voz_sola.wav>
# Después: node tools/etapa9-voz.cjs --voz voz_sola.wav prototipo/etapa9-voz.js
import sys, subprocess, numpy as np, onnxruntime as ort

model, inp, out = sys.argv[1:4]
SR, NFFT, HOP, DIMF, DIMT = 44100, 7680, 1024, 3072, 256
NB = NFFT // 2 + 1
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', inp, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
mix = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).T.astype(np.float64)
n = mix.shape[1]
win = np.hanning(NFFT + 1)[:-1]  # Hann periódica


def stft(x):  # [canales, muestras] -> [canales, NB, cuadros], centrado con reflejo
    p = NFFT // 2
    x = np.pad(x, ((0, 0), (p, p)), mode='reflect')
    frames = 1 + (x.shape[1] - NFFT) // HOP
    idx = np.arange(NFFT)[None, :] + HOP * np.arange(frames)[:, None]
    return np.fft.rfft(x[:, idx] * win, axis=-1).transpose(0, 2, 1)


def istft(S, length):  # [canales, NB, cuadros] -> [canales, muestras]
    frames = S.shape[2]
    fr = np.fft.irfft(S.transpose(0, 2, 1), n=NFFT, axis=-1) * win
    total = NFFT + HOP * (frames - 1)
    y = np.zeros((S.shape[0], total)); wsum = np.zeros(total)
    for i in range(frames):
        y[:, i * HOP:i * HOP + NFFT] += fr[:, i]; wsum[i * HOP:i * HOP + NFFT] += win ** 2
    y /= np.maximum(wsum, 1e-8)
    p = NFFT // 2
    return y[:, p:p + length]


# Trozos de 255 cuadros con margen a cada lado; el modelo recibe la parte real e imaginaria de cada canal.
chunk = HOP * (DIMT - 1); trim = NFFT // 2; gen = chunk - 2 * trim
pad = gen - n % gen
mp = np.concatenate([np.zeros((2, trim)), mix, np.zeros((2, pad)), np.zeros((2, trim))], axis=1)
sess = ort.InferenceSession(model, providers=['CPUExecutionProvider'])
parts = []
for i in range(0, n + pad, gen):
    S = stft(mp[:, i:i + chunk])[:, :DIMF, :]
    x = np.stack([S[0].real, S[0].imag, S[1].real, S[1].imag])[None].astype(np.float32)
    y = sess.run(None, {'input': x})[0][0].astype(np.float64)
    P = np.zeros((2, NB, DIMT), dtype=complex)
    P[0, :DIMF] = y[0] + 1j * y[1]; P[1, :DIMF] = y[2] + 1j * y[3]
    parts.append(istft(P, chunk)[:, trim:-trim])
    print('trozo', i // gen + 1, file=sys.stderr)
voc = np.concatenate(parts, axis=1)[:, :n].astype(np.float32)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', out], input=voc.T.tobytes(), check=True)
print('listo', out, file=sys.stderr)
