"""Render the Last Christmas instrumental arrangement for Christmas Miracle. Python 3 + numpy."""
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
 f=440*2**((key-69)/12)
 t=np.arange(int(sr*(duration+1.3)))/sr
 ph=t*f*2*pi
 x=t*0
 if kind=='strings':
  for i in range(3):
   y=ph*(1+r.normal()*.0029)+.34*np.sin(2*pi*r.uniform(4.3,5.4)*t+r.uniform(0,6))+r.uniform(0,6)
   for j in range(1,6):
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
# D major, two passes of the refrain and a bell interlude.
chords=[(38,54,57,62,64),(35,54,57,59,62),(40,55,59,62,66),(33,52,57,61,64)]
chorus=[
 [(0,76),(1,76),(1.5,74),(3.5,69),(4,76),(4.5,76),(5,78),(5.5,74)],
 [(-.5,71),(0,71),(.5,76),(.75,76),(1,78),(1.5,74),(3.5,71),(4,73),(4.5,74),(5,73),(5.5,71)],
 [(0,78),(1.5,76),(3.5,71),(4,78),(4.5,79),(5,78),(5.5,76)],
 [(-.5,71),(0,73),(.5,74),(1,73),(1.5,73),(2.5,74),(3,73),(3.5,69)]]
def drums(b,gain):
 t=np.arange(int(sr*.36))/sr
 kick=np.sin(2*pi*(53*t+1.86*(1-np.exp(-t*55))))*np.exp(-t*14)
 hiss=r.normal(0,1,len(t))
 snare=(np.convolve(hiss,[.17,.38,.35,.1],'same')+.38*np.sin(2*pi*192*t))*np.exp(-t*20)
 for j in range(8):
  if j in (0,3,4,7):put((b+j*.5)*beat,kick*(.46 if j%2==0 else .19)*gain)
  if j in (2,6):put((b+j*.5)*beat,snare*.24*gain)
  bells(b+j*.5,(.67 if j in [2,6] else .31)*gain)
for section in range(4):
 for i,ch in enumerate(chords):
  b=32*section+8*i
  line=chorus[i]
  if section==2:
   a,z,y=[(76,74,78),(76,74,78),(81,79,81),(78,76,76)][i]
   line=list(zip([0,1,1.5,2,3,3.5,4,4.5,5,5.5,6.5,7],[a,a,a,z,z,z,a,a,a,z,a,y]))
  for j,(pos,n) in enumerate(line):
   length=min(1.25,((line[j+1][0] if j+1<len(line) else 7.6)-pos)*beat*.89)
   tone(b+pos,n,.43,'keys',-.06,length)
   tone(b+pos+.012,n+12,.135 if section!=2 else .22,'box',.14)
   if length>.3:tone(b+pos,n-12,.123,'strings',.21,length*.85)
  for j,n in enumerate(ch[1:]):
   tone(b+j*.01,n,.104,'strings',[-.5,.4,-.24,.6][j],3.45)
  for m in [0,4]:
   drums(b+m,[.72,1,.58,.95][section])
   for j in [0,1.5,2,3.5]:
    tone(b+m+j,ch[0]+(12 if j==1.5 else 0),.34 if int(j)==j else .19,'keys',0,.35)
   for j,k in enumerate([1,2,3,4,2,3,4,3]):
    tone(b+m+j*.5,ch[k]+(12 if section==1 else 0),.094,'pluck',-.44)
   for j in [0,2.5]:
    for n in ch[1:]:tone(b+m+j,n,.083,'keys',.35,.66)
  if section!=2:
   for j,n in enumerate(ch[1:]):tone(b+6.3+j*.32,n+12,.105,'box',.51)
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
out=np.tanh(out*.69)
with wave.open('last-christmas.wav','wb') as w:
 w.setparams((2,2,sr,N,'NONE','NONE'))
 w.writeframes((out*30000).astype('<i2').tobytes())
