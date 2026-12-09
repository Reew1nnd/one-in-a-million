import math
r=math.radians
def sols(fn, lo=-720, hi=720, step=1):
    return [v for v in range(lo,hi+1,step) if abs(fn(v))<1e-9]
print("1.1-01", sols(lambda v: math.sin(r(v))+math.sqrt(2)/2))
print("1.1-02", sols(lambda v: math.cos(r(v))+0.5))
print("1.1-03", sols(lambda v: math.tan(r(v))+1 if v%180!=90 else 1))
print("1.1-04", sols(lambda x: math.sin(r(3*x))-math.sqrt(3)/2,-360,360))
def count(k, n=200000):  # 1.1-05: solutions of sin(kx)=1/2, 0<=x<360 (exact via t=kx list)
    ts=[30+360*m for m in range(20)]+[150+360*m for m in range(20)]
    return sum(1 for t in ts if t/k<360)
for k in [29/12, 29/12+1e-6, 2.5, 3, math.e, 37/12, 37/12+1e-6, 2, 4]: print("1.1-05 k=%.6f"%k, count(k))
print("1.2-03", sols(lambda x: math.sin(r(2*x))-math.cos(r(x)),-360,360))
print("1.2-04", sols(lambda v: math.sin(r(v))*math.cos(r(v))-0.25,-360,360))
print("1.2-05", sols(lambda v: math.cos(r(v))-(math.sqrt(6)+math.sqrt(2))/4,-720,720))
m=max(math.sin(r(x))*math.cos(r(x)) for x in range(0,3600)); print("1.2-06 max sinxcosx", m)
f=lambda x: 3*math.sin(r(3*x))+1
xs=[i/10 for i in range(-7200,7201)]
print("1.3-05 f(30),f(90),max,min", f(30), f(90), max(map(f,xs)), min(map(f,xs)))
g=lambda x: 3*math.sin(r(9*x-180))+1; print("   B=9", g(30), g(90))
print("1.3-04", sols(lambda C: math.sin(r(50+C))-1,-720,720))
h=lambda t: 3+1.5*math.sin(math.pi*t/6)
print("1.4-03", [t for t in range(0,49) if abs(h(t)-3.75)<1e-9])
def cnt(k): return sum(1 for n in range(0,100) if n*math.pi/k <= math.pi+1e-12)
for k in [3.99,4,4.5,4.999,5]: print("1.4-05 k=",k,cnt(k))
print("1.4-01", [n for n in range(-60,61) if abs(math.sin(n*math.pi/6)-0.5)<1e-9])  # in units pi/6
print("1.4-02", [n for n in range(-30,31) if n%3!=0 or True if abs(math.cos(n*math.pi/3))>1e-9 and abs(math.tan(n*math.pi/3)-math.sqrt(3))<1e-9])
print("1.4-04", [n for n in range(-16,17) if abs(math.cos(2*n*math.pi/4))<1e-9])  # units pi/4
