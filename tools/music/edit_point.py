import sys, subprocess, numpy as np
f = sys.argv[1]; A0, A1, B0, B1 = map(float, sys.argv[2:6])
SR = 22050
def load(a, b):
    raw = subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)
N=4096; H=1024; win=np.hanning(N)
freqs=np.fft.rfftfreq(N,1/SR); m=(freqs>55)&(freqs<4000)
pc=((np.round(12*np.log2(freqs[m]/440.0))+9)%12).astype(int)
def feats(x):
    nF=(len(x)-N)//H
    C=np.zeros((nF,12)); O=np.zeros(nF); prev=None
    for i in range(nF):
        s=np.abs(np.fft.rfft(x[i*H:i*H+N]*win))
        sm=s[m]**2; c=np.zeros(12); np.add.at(c,pc,sm); C[i]=c/(c.sum()+1e-12)
        if prev is not None: O[i]=np.maximum(s-prev,0).sum()
        prev=s
    return C,O
fr=H/SR
xa=load(A0-4,A1+4); xb=load(B0-4,B1+4)
Ca,Oa=feats(xa); Cb,Ob=feats(xb)
Ca/=np.linalg.norm(Ca,axis=1,keepdims=True)+1e-9; Cb/=np.linalg.norm(Cb,axis=1,keepdims=True)+1e-9
W=int(3.0/fr)  # 比较前后各 3 秒
off=int(4/fr)
ia=np.arange(off, off+int((A1-A0)/fr)); ib=np.arange(off, off+int((B1-B0)/fr))
S=Ca@Cb.T
def zs(v): return (v-v.mean())/(v.std()+1e-9)
best=[]
for i in ia[::2]:
    segA=Oa[i-W:i+W]; segA=zs(segA)
    for j in ib[::2]:
        d=np.mean([S[i+k,j+k] for k in range(-W,W,4)])
        segB=zs(Ob[j-W:j+W]); oc=float(np.mean(segA*segB))
        best.append((d+0.25*oc,d,oc,A0+(i-off)*fr,B0+(j-off)*fr))
best.sort(reverse=True)
for b in best[:8]: print(f'score {b[0]:.3f} chroma {b[1]:.3f} onset {b[2]:.3f}  A={b[3]:.2f}s  B={b[4]:.2f}s')
