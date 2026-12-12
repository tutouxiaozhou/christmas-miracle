"""Render the original instrumental arrangement for Christmas Miracle. Python 3 + numpy."""
import numpy as np, wave
from math import pi
r=np.random.default_rng(25)
sr=44100
beat=60/128
N=60*sr
out=np.zeros((N+sr*6,2))
def put(pos,x,pan=0):
 i=max(0,int(pos*sr))
 out[i:i+len(x)]+=x[:,None]*np.sqrt([1-pan,1+pan])
def tone(b,key,vol,kind='keys',pan=0,duration=1.7):
 f=440*2**((key+5-69)/12)
 t=np.arange(int(sr*(duration+1.3)))/sr
 ph=t*f*2*pi
 x=t*0
 if kind=='strings':
  for i in range(5):
   y=ph*(1+r.normal()*.0029)+.34*np.sin(2*pi*r.uniform(4.3,5.4)*t+r.uniform(0,6))+r.uniform(0,6)
   for j in range(1,9):
    x+=np.sin(y*j+r.uniform(0,6))*np.exp(-j*.18)/j**.78
  x*=.42*(1-np.exp(-t*6))*np.exp(-np.maximum(t-duration,0)*5)
 elif kind=='box':
  for a,d,v in [(1,4.6,1),(2.001,5,.21),(3.996,8,.11),(5.41,14,.17),(8.94,28,.07)]:
   x+=np.sin(ph*a)*np.exp(-t*d)*v
  x*=1-np.exp(-t*480)
 elif kind=='pluck':
  x=(np.sin(ph+.6*np.exp(-t*20)*np.sin(ph*2))+.51*np.sin(ph*2)+.2*np.sin(ph*3))*np.exp(-t*10)*(1-np.exp(-t*130))
 else:
  for j,v in enumerate([1,.49,.27,.12,.1,.045,.04,.019],1):
   y=ph*j*(1+.0001*j*j)
   x+=v*(np.sin(y)+np.sin(y*1.0015)*.56)*np.exp(-t*(1.24+j*.6)*(f/390)**.35)
  x*=(1-np.exp(-t*340))*np.exp(-np.maximum(t-duration,0)*10)*.73
 put(b*beat+r.uniform(-.007,.009),x*vol,pan)
def bells(b,vol):
 for i in range(8):
  t=np.arange(int(sr*.18))/sr
  f=r.uniform(3400,8500)
  x=np.sin(2*pi*f*t)+.54*np.sin(2*pi*f*1.47*t)+r.normal(size=len(t))*.25
  x*=np.exp(-t*r.uniform(24,58))*(1-np.exp(-t*1600))
  put(b*beat+r.uniform(-.04,.045),x*.073*vol,r.uniform(-.8,.8))
C=(36,55,60,64,67);A=(33,52,57,60,67);F=(29,53,57,60,64);G=(31,53,55,59,62);D=(38,53,57,60,65);E=(40,55,59,62,67)
# eighth notes; zero sustains
jingle=[
[64,64,64,0,64,64,64,0],[64,67,60,62,64,0,0,0],
[65,65,65,65,65,64,64,64],[64,62,62,64,62,0,67,0],
[64,64,64,0,64,64,64,0],[64,67,60,62,64,0,0,0],
[65,65,65,65,65,64,64,64],[67,67,65,62,60,0,0,0]]
deck=[[67,0,65,64,62,0,60,0],[62,0,64,0,60,0,0,0],[62,64,65,62,64,0,62,60],[59,0,60,0,60,0,0,0]]
bridge=[[62,0,64,65,62,0,64,0],[65,0,67,0,62,0,0,0],[64,66,67,0,69,71,72,0],[71,0,69,0,67,0,0,0]]
for section,(mel,changes) in enumerate([
(jingle,[C,A,C,C,F,C,G,G,C,A,C,E,F,C,G,C]),
(jingle,[C,A,E,A,F,C,D,G,C,A,C,A,D,C,G,C]),
(deck*2,[C,C,G,C,D,A,G,C]*2),
(bridge+deck,[G,G,G,G,E,D,G,G,C,A,G,C,D,A,G,C])]):
 for i,(row) in enumerate(mel):
  b=section*32+i*4
  for j,n in enumerate(row):
   if n:
    amp=(1 if j%2==0 else .85)*r.uniform(.95,1.06)
    tone(b+j/2,n,.38*amp,'keys',-.09,.23)
    tone(b+j/2+.016,n+12,.31*amp,'box',.12)
    if section in [1,3] and j%2==0:tone(b+j/2,n+12,.11,'strings',-.29,.19)
  if i in [1,3,5] and section!=2:
   for j,n in enumerate([67,72,76]):tone(b+2.55+.47*j,n+12,.107,'box',.49)
  for half in range(2):
   h=b+half*2
   chord=changes[i*2+half]
   end=i==7 and half
   tone(h,chord[0],.315,'keys',0,.83)
   for k,n in enumerate(chord[1:]):
    tone(h+.02*k,n,.092 if section!=2 else .083,'strings',[-.56,.42,-.28,.57][k],.77)
    if not end:tone(h+k*.5,n,.115,'keys',-.38,.42)
    if end:tone(h+.075*k,n,.25,'keys',-.27,.77)
   if not end:
    for k in [1,2,3]:tone(h+1,chord[k],.155,'pluck',.43)
    for j,v in enumerate([.57,.21,1,.31]):bells(h+j*.5,v*(.65 if section==2 else 1))
    if section in [1,3]:tone(h+1.49,chord[0]+12,.155,'pluck',-.16)
   else:
    bells(h,1.4)
    for j,n in enumerate([72,76,79,84]):tone(h+j*.275,n,.16,'box',.43)
# stereo chamber with early reflections and a diffuse tail, folded onto the loop
def fold(a):
 a[:len(a)-N]+=a[N:]
 return a[:N]
out=fold(out)
for ch in range(2):
 t=np.arange(int(sr*2.7))/sr
 tail=r.normal(size=len(t))*np.exp(-t*3.7)*(1-np.exp(-t*32))
 tail[:1100]=0
 tail=np.convolve(tail,[.12,.23,.3,.23,.12],'same')
 tail*=.30/np.linalg.norm(tail)
 for delay in [.035,.062,.109,.142]:tail[int((delay+.009*ch)*sr)]+=.085
 def conv(x,y):
  n=len(x)+len(y)
  return np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(y,n),n)
 out[:,ch]+=fold(conv(out[:,ch],tail))
out=np.tanh(out*.58)
with wave.open('sleigh.wav','wb') as w:
 w.setparams((2,2,sr,N,'NONE','NONE'))
 w.writeframes((out*30000).astype('<i2').tobytes())
