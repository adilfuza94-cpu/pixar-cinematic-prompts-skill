import numpy as np, wave, sys
sr=44100; bpm=72; beat=60/bpm; dur=31.0
N=lambda m:440*2**((m-69)/12)
# original gentle melody in F major, 3/4 feel (MIDI notes, beats)
mel=[(72,1),(77,1),(76,1),(74,2),(72,1),(69,1),(70,1),(72,1),(74,3),
     (72,1),(77,1),(79,1),(77,2),(76,1),(74,1),(72,1),(70,1),(69,3),
     (72,1),(74,1),(76,1),(77,2),(72,1),(74,1),(70,1),(69,1),(65,3),
     (69,1),(70,1),(72,1),(74,2),(76,1),(77,3),(77,3)]
chords=[[53,57,60],[58,62,65],[48,52,55],[53,57,60]]
out=np.zeros(int(sr*dur)+sr)
def pluck(f,t0,length,amp):
    n=int(length*sr); t=np.arange(n)/sr
    s=(np.sin(2*np.pi*f*t)+0.35*np.sin(2*np.pi*2*f*t)+0.12*np.sin(2*np.pi*3.01*f*t))*np.exp(-t*3.2)
    s*=np.minimum(1,t/0.004)
    i=int(t0*sr); out[i:i+n]+=amp*s[:len(out)-i]
t=0.5
while t<dur-2:
    for m,b in mel:
        if t>dur-2: break
        pluck(N(m),t,2.5,0.22); t+=b*beat
# soft pad
for k in range(int(dur/(beat*6))+1):
    c=chords[k%4]; t0=k*beat*6; n=int(beat*6*sr); tt=np.arange(n)/sr
    env=np.sin(np.pi*tt/(beat*6))**2
    s=sum(np.sin(2*np.pi*N(m)*tt) for m in c)*env*0.04
    i=int(t0*sr); out[i:i+n]+=s[:max(0,len(out)-i)]
# simple echo
d=int(0.33*sr); out[d:]+=0.3*out[:-d]
out=out[:int(sr*dur)]; fade=int(2.5*sr); out[-fade:]*=np.linspace(1,0,fade)
out/=np.abs(out).max()*1.1
w=wave.open(sys.argv[1],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
