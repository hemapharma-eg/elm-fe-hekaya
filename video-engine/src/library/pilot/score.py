"""Original stereo score and foley. Work from the uninterrupted 24 kHz Kore master."""
from pathlib import Path
import subprocess, wave
import numpy as np
root=Path(__file__).resolve().parents[3]
temp=root/'out/pilot'
media=root/'public/pilot'
media.mkdir(exist_ok=True,parents=True)
rate=48000
seconds=87
lead=temp/'lead.wav'
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','24000','-ac','1','-i',temp/'kore/chunk_01.pcm','-af','atempo=1.14,highpass=f=70','-ar',str(rate),lead],check=True)
with wave.open(str(lead)) as w:
    voice=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
audio=np.zeros((seconds*rate,2))
rng=np.random.default_rng(407)
tau=np.pi*2
def mix(start,x,pan=0):
    pos=round(rate*start)
    n=min(len(x),len(audio)-pos)
    if n>0:audio[pos:pos+n]+=x[:n,None]*[1-pan,1+pan]
def tone(start,midi,duration,vol,pan=0,pad=False):
    t=np.arange(round(duration*rate))/rate
    freq=440*2**((midi-69)/12)
    a=t*tau*freq
    if pad:
        wave1=(np.sin(a)+.38*np.sin(a*1.003)+.22*np.sin(2*a+.45*np.sin(4*t)))
        env=np.sin(np.pi*t/duration)**1.4
    else:
        wave1=(np.sin(a)+.36*np.sin(a*2.002)+.13*np.sin(a*3.01)*np.exp(-4*t)+.04*np.sin(5.97*a))
        env=(1-np.exp(-85*t))*np.exp(-1.33*t)*np.minimum(1,(duration-t)*5)
    mix(start,wave1*env*vol,pan)
def air(start,dur,level,pan):
    t=np.arange(round(dur*rate))/rate
    n=rng.normal(size=len(t))
    x=np.convolve(n,np.ones(17)/17,'same')-np.convolve(n,np.ones(97)/97,'same')
    mix(start,x*level*np.sin(np.pi*t/dur)**2,pan)
for j,chord in enumerate([(38,45,53,64),(34,41,53,60),(36,43,52,62),(33,40,48,60),(38,45,53,64),(41,48,57,64),(36,43,52,62),(34,41,50,57),(38,45,53,64),(33,40,52,59),(34,41,50,60),(36,43,52,62),(41,48,57,64),(38,45,53,62)]):
    s=j*6.28
    for i,n in enumerate(chord):
        tone(s+i*.04,n,8.6,[.023,.012,.009,.005][i],[-.12,.2,-.32,.42][i],True)
    for i,n in enumerate([chord[2]+12,chord[3]+7,chord[3]+12]):
        tone(s+[.1,1.66,3.14][i],n,3.2,[.023,.012,.009][i],[-.21,.19,.03][i])
for s in [4.73,12.56,19.85,25.1,31.05,36.9,41.5,48.5,58.5,68.1,74.97,79.8]:
    air(s-.36,1.04,.048,-.32);air(s,.81,.033,.27)
air(13.32,2.16,.068,.05)
for j in range(11):
    for offset,f,level in [(0,81,.091),(.19,105,.054)]:
        t=np.arange(round(.33*rate))/rate
        mix(50.4+.796*j+offset,level*np.sin(tau*(f*t-67*t**2))*np.exp(-16*t)*(1-np.exp(-110*t)))
for s in [.17,76.74,80.9]:
    for i,n in enumerate([79,91,98]):tone(s+i*.009,n,1.51,.015/(i+1),-.21)
mix(.65,voice*.90)
audio[-rate*2:]*=np.linspace(1,0,rate*2)[:,None]
with wave.open(str(media/'mix.wav'),'wb') as w:
    w.setparams((2,2,rate,0,'NONE','NONE'))
    w.writeframes((np.clip(audio,-.98,.98)*32767).astype('<i2').tobytes())
print('voice',len(voice)/rate,'mix peak',np.abs(audio).max())
