import numpy as np,cv2
N=256;F=[np.fromfile(f'f{k}.bin','f4').reshape(N,N,4)[...,:3] for k in range(6)];print([f.mean((0,1)).round(2) for f in F])
W,H=1024,512;th=(np.arange(H)+.5)/H*np.pi;ph=(np.arange(W)+.5)/W*2*np.pi
# direção em coordenadas do jogo local do apartamento: X direita, Y cima, Z para dentro (mar = -Z). mundo: x=-(-Z)... mar=-x
T,Ph=np.meshgrid(th,ph,indexing='ij')
# Blender equiretangular: u=0.5 em +X? dir=( cos(phi)*sin, sin(phi)*sin, cos ), phi = pi-2pi*u... usa a convenção direction->uv: u=-atan2(y,x)/(2pi)+.5
phi=(0.5-(np.arange(W)+.5)/W)*2*np.pi;P=np.meshgrid(th,phi,indexing='ij')[1]
bx,by,bz=np.sin(T)*np.cos(P),np.sin(T)*np.sin(P),np.cos(T) # blender
lx,ly,lz=bx,bz,-by # jogo local
wx,wy,wz=lz,ly,-lx # mundo: +X local -> -z, +Z local -> +x
D=np.stack([wx,wy,wz],-1).reshape(-1,3);im=np.zeros((H*W,3),'f4');best=np.full(H*W,-1.)
for k,(f,u) in enumerate((((1,0,0),(0,1,0)),((-1,0,0),(0,1,0)),((0,1,0),(0,0,-1)),((0,-1,0),(0,0,1)),((0,0,1),(0,1,0)),((0,0,-1),(0,1,0)))):
    f,u=np.array(f,float),np.array(u,float);r=np.cross(f,u);c=D@f;q=c>best+1e-9;best[q]=c[q];s_=(D[q]@r)/c[q].clip(1e-6);t_=(D[q]@u)/c[q].clip(1e-6);im[q]=F[k][np.clip((-t_*.5+.5)*N,0,N-1).astype(int),np.clip((-s_*.5+.5)*N,0,N-1).astype(int)]
im=np.minimum(im,6).reshape(H,W,3);cv2.imwrite('ceu.hdr',im[...,::-1]);cv2.imwrite('ceu.png',np.clip(im[...,::-1]/(1+im[...,::-1])*300,0,255).astype('u1'))
