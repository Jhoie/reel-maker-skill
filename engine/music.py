"""Soft generated music beds and small sounds. Everything here is synthesised, so there is nothing to license."""
import numpy as np
from functools import lru_cache
from scipy.signal import butter, lfilter, sosfilt
SR = 44100
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
rng = np.random.default_rng(7)

# ---------- instruments ----------
@lru_cache(None)
def pluck(m,dur=.9,bright=.22):
    f=hz(m); N=int(SR/f-.5); n=int(dur*SR*1.02)+N; x=np.zeros(n); b=np.random.default_rng(m).uniform(-1,1,N); b=lfilter([bright],[1,-(1-bright)],b); x[:N]=b-b.mean()
    a=np.zeros(N+2); a[0]=1; a[N]=a[N+1]=-.4975; y=lfilter([1],a,x)
    r=f*(N+.5)/SR; t=np.arange(int(dur*SR))*r; y=np.interp(t,np.arange(n),y); tt=np.arange(len(y))/SR
    y*=np.exp(-tt/.32)*np.minimum(1,(dur-tt)/.05); return y/np.abs(y).max()
def bass(m,d=.5):
    t=np.arange(int(d*SR))/SR; e=np.minimum(1,t/.008)*np.exp(-t/.28)*np.minimum(1,(d-t)/.04); return e*(np.sin(2*np.pi*hz(m)*t)+.3*np.sin(4*np.pi*hz(m)*t)+.08*np.sin(6*np.pi*hz(m)*t))
def conga(f,tau):
    t=np.arange(int(.3*SR))/SR; return np.exp(-t/tau)*np.sin(2*np.pi*(f*t+f*.02*(1-np.exp(-t/.02))))*np.minimum(1,t/.002)
def tick():
    t=np.arange(int(.05*SR))/SR; return np.exp(-t/.012)*np.sin(2*np.pi*1150*t)*np.minimum(1,t/.001)
def shk():
    x=np.diff(rng.standard_normal(int(.07*SR)),prepend=0); t=np.arange(len(x))/SR; return x*np.minimum(1,t/.015)*np.exp(-t/.022)


@lru_cache(None)
def kalimba(m,d=.7):
    t=np.arange(int(d*SR))/SR; f=hz(m+12); e=np.minimum(1,t/.003)*np.minimum(1,(d-t)/.05)
    return 1.1*e*(np.sin(2*np.pi*f*t)*np.exp(-t/.26)+.10*np.sin(2*np.pi*2*f*t)*np.exp(-t/.12)+.16*np.sin(2*np.pi*5.4*f*t)*np.exp(-t/.018))
@lru_cache(None)
def key(m,d=.62):
    t=np.arange(int(d*SR))/SR; f=hz(m); e=np.minimum(1,t/.006)*np.exp(-t/.30)*np.minimum(1,(d-t)/.05)
    return e*(np.sin(2*np.pi*f*t+.9*np.exp(-t/.12)*np.sin(2*np.pi*f*t))+.12*np.exp(-t/.05)*np.sin(2*np.pi*4*f*t))
def snap():
    x=rng.standard_normal(int(.09*SR)); t=np.arange(len(x))/SR; x=sosfilt(butter(2,[1300,2100],btype='band',fs=SR,output='sos'),x); return x*np.exp(-t/.016)*np.minimum(1,t/.001)*2.4

# ---------- tunes: tempo, chords, bass roots, rhythm, melody ----------
KEYS=dict(bpm=100,note=key,CH=[[57,60,64,67],[57,60,64,69],[55,58,62,65],[55,58,60,64],[57,60,64,67],[53,57,60,64],[55,58,62,65],[58,60,64,67]],RT=[41,45,43,36,41,38,43,36],PAT=[[(0,1.),(6,.7),(10,.8)],[(0,1.),(3,.6),(8,.75),(14,.6)]],MEL={1:[(4,72),(6,76),(10,74)],3:[(8,70),(10,72),(12,67)],5:[(4,72),(7,69),(10,72)],7:[(6,79),(8,76),(12,72)]})
KALIMBA=dict(bpm=104,note=kalimba,CH=[[54,57,62],[54,59,62],[55,59,62],[52,57,61],[54,57,62],[53,57,62],[55,59,64],[57,61,64]],RT=[38,35,43,45,38,41,40,45],PAT=[[(0,.8),(3,.6),(6,.7),(11,.5)],[(0,.8),(5,.6),(8,.7),(13,.5)]],MEL={0:[(4,69),(7,66),(12,62)],2:[(2,71),(6,69),(10,66)],4:[(4,74),(8,73),(12,69)],6:[(2,67),(6,71),(10,74),(14,73)]})
def _chords(total,sections,C):
    B=60/C['bpm']; S=B/4; BAR=4*B; CH,RT,PAT,MEL,key=C['CH'],C['RT'],C['PAT'],C['MEL'],C['note']
    n=int((total+2)*SR); L=np.zeros(n); R=np.zeros(n)
    def add(T,x,g,p=0.):
        i=max(0,int((T+(rng.normal(0,.005) if T>0 else 0))*SR)); j=min(n,i+len(x))
        if i<n: L[i:j]+=g*x[:j-i]*np.sqrt((1-p)/2)*1.414; R[i:j]+=g*x[:j-i]*np.sqrt((1+p)/2)*1.414
    for b in range(int(total/BAR)+1):
        T=b*BAR;k=b%8; lay=[s for t0,s in sections if T>=t0-.1][-1]
        for q,v in PAT[b%2]:
            for i,m in enumerate(CH[k]): add(T+q*S+i*.007,key(m),.075*v,-.25+.15*i)
        if 'l' in lay:
            for q,m in MEL.get(k,[]): add(T+q*S,key(m,.8),.10,.3)
        if 'b' in lay:
            for q,o in [(0,0),(7,0),(10,7)]: add(T+q*S,bass(RT[k]+o),.25 if q==0 else .17)
        if 'p' in lay:
            for q in (4,12): add(T+q*S,snap(),.16,.1)
        for q in range(0,16,2): add(T+q*S,shk(),.012 if q%4 else .006,-.2)
    lp=butter(2,2600,fs=SR,output='sos'); hp=butter(1,45,btype='high',fs=SR,output='sos'); m=np.stack([L,R],1)[:int(total*SR)]
    return np.tanh(sosfilt(hp,sosfilt(lp,m,axis=0),axis=0)*1.2)/1.2
H_CH=[[62,66,69,74],[59,62,67,71],[59,62,66,69],[57,61,64,69],[62,66,69,74],[59,62,64,67],[59,62,67,71],[57,61,64,69]]
H_RT=[38,43,35,33,38,40,43,33]
H_PA=[(0,0),(3,2),(4,1),(6,3),(8,2),(10,1),(11,3),(14,2)]; H_PB=[(0,0),(2,2),(5,3),(6,1),(8,3),(11,2),(12,1),(14,3)]
H_LEAD={2:[(8,78),(10,76),(11,74),(14,71)],3:[(0,73),(3,69)],6:[(6,74),(8,78),(11,79),(14,78)],7:[(0,76),(3,73),(6,69)]}
H_CLAVE=[0,3,6,10,12]
def _highlife(total,sections):
    B=60/102; S=B/4; BAR=4*B
    n=int((total+2)*SR); L=np.zeros(n); R=np.zeros(n)
    def add(T,x,g,p=0.):
        i=int((T+rng.normal(0,.004))*SR) if T>0 else 0; j=min(n,i+len(x))
        if 0<=i<n: L[i:j]+=g*x[:j-i]*np.sqrt((1-p)/2)*1.414; R[i:j]+=g*x[:j-i]*np.sqrt((1+p)/2)*1.414
    for b in range(int(total/BAR)+1):
        T=b*BAR; k=b%8; lay=[s for t0,s in sections if T>=t0-.1][-1]
        for q,c in (H_PA if b%2==0 else H_PB): add(T+q*S,pluck(H_CH[k][c]),.20*(1 if q%4==0 else .78)*rng.uniform(.9,1.05),-.3)
        if 'l' in lay:
            for q,m in H_LEAD.get(k,[]): add(T+q*S,pluck(m,.7,.2),.13,.35); add(T+q*S,pluck(m-4 if m%12 in(6,1,11) else m-3,.7,.2),.05,.35)
        if 'b' in lay:
            for q,m in [(0,0),(6,7),(8,12 if k%2 else 0),(14,7)]: add(T+q*S,bass(H_RT[k]+m if H_RT[k]+m<48 else H_RT[k]+m-12),.26 if q==0 else .19)
        if 'p' in lay:
            for q,f,g in [(4,196,.09),(7,262,.05),(10,196,.06),(12,196,.09),(14,262,.07),(15,262,.05)]: add(T+q*S,conga(f,.07),g,.15)
            for q in H_CLAVE: add(T+q*S,tick(),.018,-.2)
        for q in range(0,16,2): add(T+q*S,shk(),.011 if q%4 else .006,.25)
    lp=butter(2,2200,fs=SR,output='sos'); hp=butter(1,45,btype='high',fs=SR,output='sos'); m=np.stack([L,R],1)[:int(total*SR)]
    m=sosfilt(hp,sosfilt(lp,m,axis=0),axis=0); return np.tanh(m*1.2)/1.2

STYLES = ("keys", "kalimba", "highlife")
def bed(style, seconds, lift=()):
    """Stereo bed. style: keys (mellow electric piano), kalimba (warm thumb piano), highlife (plucked guitars).
    The melody comes in on 'lift' moments (seconds) and at the start; otherwise chords, bass and light percussion."""
    secs = [(0, "bpl"), (min(8, seconds), "bp")]
    for a in sorted(lift): secs += [(a, "bpl"), (a + 6, "bp")]
    secs.sort()
    if style == "highlife": return _highlife(seconds, secs)
    if style not in STYLES: raise SystemExit(f"music style must be one of {', '.join(STYLES)}, or a path to an audio file")
    return _chords(seconds, secs, KEYS if style == "keys" else KALIMBA)

# ---------- small sounds ----------
def pop(p=1.):
    t = np.arange(int(.13 * SR)) / SR; f = p * (330 + 520 * (1 - np.exp(-t / .022)))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .026) * np.minimum(1, t / .0015)
def _reed(f, d):
    t = np.arange(int(d * SR)) / SR
    x = sum(np.sin(2 * np.pi * f * k * q * t) / k ** .8 * np.exp(-(f * k / 2300) ** 2) for q in (1, 1.012) for k in range(1, 16))
    return x / np.abs(x).max() * np.minimum(1, t / .006) * np.minimum(1, (d - t) / .035)
def buzz():  # "wrong answer": two falling notes
    x = np.zeros(int(.72 * SR)); a, b = _reed(196, .2), _reed(147, .4); x[:len(a)] += a; i = int(.3 * SR); x[i:i + len(b)] += b; return x
def click():
    x = np.random.default_rng(3).standard_normal(int(.03 * SR)); t = np.arange(len(x)) / SR
    return np.convolve(x, np.ones(6) / 6, "same") * np.exp(-t / .005)
SOUNDS = {"pop": (pop, .5), "buzz": (buzz, .5), "click": (click, .45)}
