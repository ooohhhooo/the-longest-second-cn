import sys, subprocess, numpy as np
f, a, b = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
SR = 22050
raw = subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'], capture_output=True).stdout
x = np.frombuffer(raw, dtype=np.float32)
N = 8192; hop = 4096; w = np.hanning(N)
freqs = np.fft.rfftfreq(N, 1/SR)
mask = (freqs > 60) & (freqs < 2000)
pc = (np.round(12*np.log2(freqs[mask]/440.0)) + 9) % 12
chroma = np.zeros(12)
for i in range(0, len(x)-N, hop):
    s = np.abs(np.fft.rfft(x[i:i+N]*w))[mask]**2
    np.add.at(chroma, pc.astype(int), s)
chroma /= chroma.sum()
names = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
maj = np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]); mnr = np.array([6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17])
res = []
for k in range(12):
    res.append((np.corrcoef(chroma, np.roll(maj,k))[0,1], names[k]+' major'))
    res.append((np.corrcoef(chroma, np.roll(mnr,k))[0,1], names[k]+' minor'))
res.sort(reverse=True)
print(' '.join(f'{n}:{c:.2f}' for n,c in zip(names, chroma)))
print(res[:4])
