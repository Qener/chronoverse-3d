#!/usr/bin/env python3
"""Buduje tekstury Ziemi: dzisiejszą mapę, nocne światła i uproszczone lądy sprzed 66 i 200 mln lat.

Użycie: python3 tools/tekstury.py <three-globe/example/img> <ne_50m_admin_0_countries.geojson> <src/tekstury>
Lądy z przeszłości to obroty dzisiejszych kontynentów wokół biegunów Eulera. To poglądowa rekonstrukcja.
"""
import json, sys, os, numpy as np, cv2
img, geo, out = sys.argv[1:4]
W, H = 2048, 1024
os.makedirs(out, exist_ok=True)

def vec(lat, lon):
    a, o = np.radians(lat), np.radians(lon)
    return np.array([np.cos(a)*np.cos(o), np.cos(a)*np.sin(o), np.sin(a)])
def euler(lat, lon, ang):
    x, y, z = vec(lat, lon); t = np.radians(ang); c, s = np.cos(t), np.sin(t); C = 1-c
    return np.array([[c+x*x*C, x*y*C-z*s, x*z*C+y*s], [y*x*C+z*s, c+y*y*C, y*z*C-x*s], [z*x*C-y*s, z*y*C+x*s, c+z*z*C]])
def place(la0, lo0, la1, lo1, tw=0):
    """Przesuwa punkt (la0, lo0) do (la1, lo1) i skręca płytę o tw stopni w lewo."""
    a, b = vec(la0, lo0), vec(la1, lo1)
    ax = np.cross(a, b); n = np.linalg.norm(ax)
    R = np.eye(3) if n < 1e-9 else euler(np.degrees(np.arcsin(ax[2]/n)), np.degrees(np.arctan2(ax[1], ax[0])), np.degrees(np.arctan2(n, a@b)))
    return euler(la1, lo1, tw) @ R

S_AM = {'South America'}
def plate(p, ring):
    n, c = p['ADMIN'], p['CONTINENT']
    lon = np.mean([q[0] for q in ring]); lat = np.mean([q[1] for q in ring])
    if n == 'Greenland': return 'GRL'
    if n in ('India', 'Sri Lanka', 'Bangladesh'): return 'IND'
    if n == 'Madagascar': return 'MAD'
    if n in ('Saudi Arabia','Yemen','Oman','United Arab Emirates','Qatar','Kuwait','Iraq','Syria','Jordan','Israel','Lebanon','Palestine','Bahrain'): return 'ARA'
    if c == 'Antarctica': return 'ANT'
    if c == 'Oceania' or n in ('Papua New Guinea',): return 'AUS' if lon > 100 and lon < 155 and lat < 0 else None
    if c == 'South America': return 'SAM' if lon < -30 else None
    if c == 'Africa': return 'AFR'
    if c == 'North America': return 'NAM' if lat > 14 else None
    if c in ('Europe', 'Asia'):
        if lon < -25 or (n == 'France' and lat < 30): return None
        if n in ('Indonesia', 'Philippines', 'Japan'): return None
        return 'EUR'
    return None

masks = {}
for f in json.load(open(geo))['features']:
    g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    for poly in polys:
        k = plate(f['properties'], poly[0])
        if not k: continue
        m = masks.setdefault(k, np.zeros((H, W), np.uint8))
        cv2.fillPoly(m, [np.int32([[(x+180)/360*W, (90-y)/180*H] for x, y in poly[0]])], 255)
for k in masks: masks[k] = cv2.morphologyEx(masks[k], cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))

masks['ANT'][int(H*172/180):] = 255

lon = (np.arange(W)+.5)/W*2*np.pi-np.pi; lat = np.pi/2-(np.arange(H)+.5)/H*np.pi
LO, LA = np.meshgrid(lon, lat)
P = np.stack([np.cos(LA)*np.cos(LO), np.cos(LA)*np.sin(LO), np.sin(LA)], -1)
def render(rots, glob):
    acc = np.zeros((H, W), np.float32)
    for k, m in masks.items():
        if k not in rots: continue
        q = P @ (glob @ rots[k])          # R^-1 = R^T, czyli mnożenie z prawej
        u = (np.arctan2(q[..., 1], q[..., 0])+np.pi)/(2*np.pi)*W-.5
        v = (np.pi/2-np.arcsin(np.clip(q[..., 2], -1, 1)))/np.pi*H-.5
        acc = np.maximum(acc, cv2.remap(m, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP).astype(np.float32))
    b = cv2.copyMakeBorder(cv2.copyMakeBorder(acc, 0, 0, 30, 30, cv2.BORDER_WRAP), 30, 30, 0, 0, cv2.BORDER_REPLICATE)
    b = cv2.morphologyEx(b, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    # rozmyty brzeg koduje odległość od wybrzeża: shader robi z niego szelf i linię brzegową
    return cv2.GaussianBlur(b, (0, 0), 5)[30:-30, 30:-30]
I = np.eye(3)
def pang():
    nam = euler(66, -12, 74)
    eur = nam @ euler(88, 27, -38)
    return dict(AFR=I, ARA=euler(30, 25, 5), NAM=nam, GRL=nam @ euler(70, -94, -14), EUR=eur, SAM=euler(44, -30.6, 57),
                MAD=place(-19, 46.5, -6, 43), IND=place(22, 79, -18, 52, 52),
                ANT=place(-80, 60, -50, 41, 0), AUS=place(-25, 134, -50, 88, 55))
def kt():
    nam = euler(72, -20, 25)
    return dict(AFR=I, ARA=I, NAM=nam, GRL=nam @ euler(70, -94, -9), EUR=nam @ euler(80, 60, -14) if 0 else euler(40, -10, -6), SAM=euler(61, -33, 23),
                MAD=I, IND=place(22, 79, -14, 66, -28), ANT=place(-88, 0, -80, 20), AUS=place(-25, 134, -42, 122, 8))
a = render(kt(), place(0, 15, -10, 8, 0)); b = render(pang(), place(5, 5, -22, 0, -24))
now = render({k: I for k in masks}, I)
cv2.imwrite(out+'/lady.webp', cv2.resize(np.dstack([now, b, a]).astype(np.uint8), (1024, 512), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 88])
cv2.imwrite(out+'/ziemia.webp', cv2.resize(cv2.imread(img+'/earth-blue-marble.jpg'), (W, H), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 74])
n = cv2.imread(img+'/earth-night.jpg').astype(np.float32)
l = np.clip(n[..., 2]-n[..., 0]*.2-4, 0, 255)          # światła są ciepłe, tło mapy niebieskie
l = cv2.resize(l, (W, H), interpolation=cv2.INTER_AREA)
l = np.clip((cv2.GaussianBlur(l, (0, 0), .8)/120)**.75*255, 0, 255).astype(np.uint8)
cv2.imwrite(out+'/noc.webp', l, [cv2.IMWRITE_WEBP_QUALITY, 60])
if len(sys.argv) > 4: cv2.imwrite(sys.argv[4], cv2.resize(np.vstack([a, b, l]).astype(np.uint8), (1024, 1536)))
