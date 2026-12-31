# Fábrica de imóveis: lê a planta (json), levanta as paredes, põe os móveis, calcula a luz e exporta para o jogo.
import bpy,math,json,os,sys,random,numpy as np
from mathutils import Vector as V
R=math.radians;random.seed(3);P=json.load(open(sys.argv[-1] if sys.argv[-1].endswith('.json') else 'planta.json'))
bpy.ops.wm.read_factory_settings(use_empty=True);C=bpy.context;D=bpy.data;H=P['meia'];F=P['fundo'];Z=P['teto'];A,B,VC=[],[],[]
def img(p,cor=True):
    i=D.images.load(os.path.abspath(p),check_existing=True)
    if not cor:i.colorspace_settings.name='Non-Color'
    return i
def mat(n,cor=(.8,.8,.8),rough=.6,metal=0,dif=None,nor=None,rg=None,forca=1,tom=1):
    m=D.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*cor,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    def tex(p,c=True):
        x=t.nodes.new('ShaderNodeTexImage');x.image=img(p,c);return x
    if dif:t.links.new(tex(dif).outputs[0],b.inputs['Base Color'])
    if rg:t.links.new(tex(rg,False).outputs[0],b.inputs['Roughness'])
    if nor:
        q=t.nodes.new('ShaderNodeNormalMap');q.inputs['Strength'].default_value=forca;t.links.new(tex(nor,False).outputs[0],q.inputs['Color']);t.links.new(q.outputs[0],b.inputs['Normal'])
    return m
branco=mat('parede',(.80,.78,.74),.85,nor='t/painted_plaster_wall_nor_gl.jpg',forca=.35);tom=mat('parede_cor',(.30,.36,.36),.8,nor='t/painted_plaster_wall_nor_gl.jpg',forca=.35);areia=mat('parede_areia',(.62,.53,.43),.8,nor='t/painted_plaster_wall_nor_gl.jpg',forca=.35)
teto=mat('teto',(.86,.86,.85),.9);piso=mat('piso',dif='t/laminate_floor_02_Diffuse.jpg',nor='t/laminate_floor_02_nor_gl.jpg',rg='t/laminate_floor_02_Rough.jpg');marm=mat('marmore',dif='t/marble_01_Diffuse.jpg',nor='t/marble_01_nor_gl.jpg',rg='t/marble_01_Rough.jpg',forca=.3)
rod=mat('rodape',(.82,.81,.79),.45);alu=mat('aluminio',(.03,.032,.035),.38,.6);porta=mat('porta',(.36,.23,.13),.45);met=mat('macaneta',(.55,.55,.56),.28,1);tap=mat('tapete',(.62,.56,.47),.95,nor='t/rough_linen_nor_gl.jpg');cort=mat('cortina_linho',(.86,.84,.79),.9);spot=mat('spot',(1,.9,.75));lin=spot.node_tree.nodes['Principled BSDF'];lin.inputs['Emission Color'].default_value=(1,.84,.62,1);lin.inputs['Emission Strength'].default_value=6
# coordenadas do jogo (x direita, y cima, z para dentro) -> Blender
G=lambda x,y,z:(x,-z,y)
def malha(n,vs,fs,m,uv,lista=A):
    me=D.meshes.new(n);me.from_pydata([G(*v) for v in vs],[],fs);o=D.objects.new(n,me);C.collection.objects.link(o);me.materials.append(m);u=me.uv_layers.new(name='UVMap')
    for l in me.loops:u.data[l.index].uv=uv(vs[l.vertex_index])
    lista.append(o);return o
def quad(n,a,b,c,d,m,uv,lista=A,corta=1): # plano visto de frente na ordem a,b,c,d
    return malha(n,[a,b,c,d],[(0,1,2,3)],m,uv,lista)
def caixa(n,c,s,m,lista=A,bev=.004,esc=1.):
    bpy.ops.mesh.primitive_cube_add(size=1,location=G(*c));o=C.object;o.name=n;o.scale=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=True,scale=True)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=2;b.limit_method='ANGLE';bpy.ops.object.modifier_apply(modifier='b')
    u=o.data.uv_layers.active or o.data.uv_layers.new(name='UVMap');u.name='UVMap'
    for p in o.data.polygons:
        k=max(range(3),key=lambda i:abs(p.normal[i]))
        for li in p.loop_indices:
            q=o.data.vertices[o.data.loops[li].vertex_index].co;i,j=[(1,2),(0,2),(0,1)][k];u.data[li].uv=(q[i]*esc,q[j]*esc)
    o.data.materials.append(m);lista.append(o);return o
def parede(n,eixo,pos,a,b,m1,m2,vaos=(),esp=.14,z1=Z): # parede com vãos [ini,fim,alt0,alt1]; vira caixas inteiras entre os vãos
    ps=[];x=a
    for i,f,h0,h1 in sorted(vaos):
        ps.append((x,i,0,z1));
        if h0>0:ps.append((i,f,0,h0))
        if h1<z1:ps.append((i,f,h1,z1))
        x=f
    ps.append((x,b,0,z1))
    for k,(i,f,h0,h1) in enumerate(ps):
        if f-i<.01:continue
        o=caixa(f'{n}{k}',((i+f)/2,(h0+h1)/2,pos) if eixo=='x' else (pos,(h0+h1)/2,(i+f)/2),(f-i,h1-h0,esp) if eixo=='x' else (esp,h1-h0,f-i),m1,A,0,.5)
        if m2:
            o.data.materials.append(m2)
            for p in o.data.polygons:
                nn=p.normal;v=(-nn.y if eixo=='x' else nn.x)
                if v>.9:p.material_index=1
SA=(-3.9,.6,0,2.4);QU=(1.7,4.05,0,2.4);BAL=-2.57
uvp=lambda v:(v[0]/2.2,v[2]/2.2)
quad('piso',(-H,0,F),(H,0,F),(H,0,0),(-H,0,0),piso,lambda v:(v[2]/2.2,v[0]/2.2));quad('teto',(-H,Z,0),(H,Z,0),(H,Z,F),(-H,Z,F),teto,uvp)
quad('v_piso',(-H,-.02,0),(H,-.02,0),(H,-.02,BAL),(-H,-.02,BAL),marm,lambda v:(v[0]/1.6,v[2]/1.6));quad('v_teto',(-H,Z,BAL),(H,Z,BAL),(H,Z,0),(-H,Z,0),teto,uvp)
quad('esq',(-H,0,F),(-H,0,0),(-H,Z,0),(-H,Z,F),tom,lambda v:(v[2]/2,v[1]/2));quad('dir',(H,0,0),(H,0,4.9),(H,Z,4.9),(H,Z,0),areia,lambda v:(v[2]/2,v[1]/2));quad('fundo',(1.1,0,F),(-H,0,F),(-H,Z,F),(1.1,Z,F),branco,lambda v:(v[0]/2,v[1]/2))
quad('v_esq',(-H,-.02,0),(-H,-.02,BAL),(-H,Z,BAL),(-H,Z,0),branco,lambda v:(v[2]/2,v[1]/2));quad('v_dir',(H,-.02,BAL),(H,-.02,0),(H,Z,0),(H,Z,BAL),branco,lambda v:(v[2]/2,v[1]/2))
parede('frente','x',0,-H,H,branco,branco,[SA,QU],.16);PO=(3.5,4.36,0,2.12);PB=(5.5,6.3,0,2.12);parede('meio','z',1.17,.08,F,branco,branco,[PO],.14);parede('qfundo','x',4.97,1.24,H,branco,branco,(),.14)
# faixa da cozinha: pedra entre os armários, balcão e ilha
quad('pedra',(-.66,.9,F-.004),(-3.68,.9,F-.004),(-3.68,1.5,F-.004),(-.66,1.5,F-.004),marm,lambda v:(v[0]/1.2,v[1]/1.2));caixa('ilha',(-2.5,.44,7.2),(2.5,.88,.62),porta,A,.004,.6);caixa('ilha_t',(-2.5,.9,7.17),(2.62,.04,.82),marm,A,.004,.8)
for n,c,s in(('t1',(-2.35,.006,2.3),(2.5,.012,3.0)),('t2',(3.0,.006,2.4),(2.3,.012,2.7))):caixa(n,c,s,tap,A,.004,2)
# rodapés, batentes, portas e esquadrias: luz por vértice
def fina(n,c,s,m,bev=.003):
    o=caixa(n,c,s,m,VC,bev);d=max(s)
    if d>.4:
        i=[s[0],s[2],s[1]].index(max(s));bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');ax=[(1,0,0),(0,1,0),(0,0,1)][i];a=min(v.co[i] for v in o.data.vertices)
        for k in range(1,int(d/.3)+1):
            p=[0,0,0];p[i]=a+d*k/(int(d/.3)+1);bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.bisect(plane_co=p,plane_no=ax)
        bpy.ops.object.mode_set(mode='OBJECT')
    return o
for n,a,b,pos,ex in(('e',0.08,F,-H+.007,'z'),('d',.08,4.9,H-.007,'z'),('m1',.08,PO[0]-.05,1.093,'z'),('m2',PO[1]+.05,PB[0]-.05,1.093,'z'),('m3',PB[1]+.05,F,1.093,'z'),('q1',.08,PO[0]-.05,1.247,'z'),('q2',PO[1]+.05,4.9,1.247,'z'),('f1',-.62,-.2,F-.007,'x'),('f2',.72,1.1,F-.007,'x'),('g1',1.24,H,4.893,'x'),('h1',SA[1]+.03,1.1,.087,'x')):
    fina('rod_'+n,((a+b)/2,.05,pos) if ex=='x' else (pos,.05,(a+b)/2),(b-a,.1,.014) if ex=='x' else (.014,.1,b-a),rod)
def batente(n,ex,pos,a,b,folha,abre=0):
    for lado in(-1,1):
        for q in(a-.03,b+.03):fina(f'bat_{n}{lado}{q}',(q,1.06,pos+lado*.078) if ex=='x' else (pos+lado*.078,1.06,q),(.07,2.12,.02) if ex=='x' else (.02,2.12,.07),rod)
        fina(f'bat_{n}{lado}t',((a+b)/2,2.155,pos+lado*.078) if ex=='x' else (pos+lado*.078,2.155,(a+b)/2),(b-a+.13,.07,.02) if ex=='x' else (.02,.07,b-a+.13),rod)
    if folha:
        w=b-a-.01
        if abre: o=caixa(f'folha_{n}',(pos+.07+w/2,1.055,b-.03),(w,2.1,.04),porta,B,.003,.8);k=(pos+.07+w-.08,1.02,b-.065);caixa(f'mac_{n}',k,(.12,.018,.02),met,VC,.006)
        else:
            caixa(f'folha_{n}',((a+b)/2,1.055,pos) if ex=='x' else (pos,1.055,(a+b)/2),(w,2.1,.155) if ex=='x' else (.155,2.1,w),porta,B,.003,.8);q=b-.09;s=-1;caixa(f'mac_{n}',(q-.04,1.02,pos+s*.105) if ex=='x' else (pos+s*.105,1.02,q-.04),(.13,.018,.018) if ex=='x' else (.018,.018,.13),met,VC,.006)
batente('q','z',1.17,PO[0],PO[1],True,1);batente('b','z',1.17,PB[0],PB[1],True);batente('e','x',F-.02,-.15,.68,True)
def esquadria(n,a,b,h,k,aberto):
    L=(b-a)/k
    for z in(.012,h-.02):fina(f'esq_{n}{z}',((a+b)/2,z,0),(b-a,.04 if z>1 else .024,.12),alu,.002)
    for i in range(k):
        q=a+L*i;zz=.028 if i%2 else -.028
        if i==aberto:q=a+L*(i-1);zz=.028 if i%2 else -.028
        for x in(q+.022,q+L-.022):fina(f'esq_{n}{i}{x}',(x,h/2,zz),(.044,h-.06,.035),alu,.002)
        for z in(.05,h-.06):fina(f'esq_{n}{i}h{z}',(q+L/2,z,zz),(L,.05,.035),alu,.002)
esquadria('s',SA[0],SA[1],2.4,3,2);esquadria('q',QU[0],QU[1],2.4,2,None)
# guarda-corpo de vidro (o vidro entra no jogo)
fina('gc_t',(0,1.1,BAL+.07),(2*H,.045,.06),alu);fina('gc_b',(0,.03,BAL+.07),(2*H,.06,.05),alu)
for i in range(5):fina(f'gc{i}',(-H+.04+(2*H-.08)*i/4,.55,BAL+.07),(.045,1.1,.045),alu)
for i,(x,z) in enumerate(P['spots']):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=.055,depth=.012,location=G(x,Z-.004,z));o=C.object;o.name=f'spot{i}';o.data.uv_layers.active.name='UVMap';o.data.materials.append(spot);VC.append(o)
    l=D.lights.new('l','AREA');l.shape='DISK';l.size=.1;l.energy=16;l.color=(1,.80,.56);q=D.objects.new('l',l);C.collection.objects.link(q);q.location=G(x,Z-.02,z)
# móveis da nossa coleção
antes=set(D.objects);bpy.ops.import_scene.gltf(filepath='/home/claude/cen/cru-casa.glb');nov=[o for o in D.objects if o not in antes];raiz={};nq=0;ARTE=[mat('arte1',dif='arte1.jpg',rough=.6),mat('arte2',dif='arte2.jpg',rough=.6)]
for o in nov:
    q=o
    while q.parent and q.parent.type!='SCENE' and q.parent in nov and q.parent.name.split('.')[0] not in('Scene','cena','Collection'):q=q.parent
    raiz.setdefault(q.name.split('.')[0],[]).append(o)
print('PECAS',{k:len(v) for k,v in raiz.items()});C.view_layer.update()
from mathutils import Matrix as Mx
def poe(id,x,z,g=0,y=0,esc=(1,1,1)):
    for o in raiz[id]:
        if o.type!='MESH':continue
        q=o.copy();q.data=o.data.copy();C.collection.objects.link(q);q.parent=None;q.matrix_world=Mx.Translation(G(x,y,z))@Mx.Rotation(R(g),4,'Z')@Mx.Diagonal((esc[0],esc[2],esc[1],1))@o.matrix_world
        bpy.ops.object.select_all(action='DESELECT');q.select_set(True);C.view_layer.objects.active=q;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        if q.data.uv_layers:q.data.uv_layers[0].name='UVMap'
        else:q.data.uv_layers.new(name='UVMap')
        for a in list(q.data.color_attributes):q.data.color_attributes.remove(a)
        r={'planta_a':.45,'cadeira_jantar':.7}.get(id)
        if r:
            d=q.modifiers.new('d','DECIMATE');d.ratio=r;bpy.ops.object.modifier_apply(modifier='d')
        if id=='quadro':
            global nq;nq+=1;k=[i for i,s in enumerate(q.material_slots) if s.material.name.startswith('foto')]
            q.material_slots[k[0]].material=ARTE[nq%2];u=q.data.uv_layers['UVMap'];ps=[p for p in q.data.polygons if p.material_index==k[0]];co=np.array([q.data.vertices[v].co for p in ps for v in p.vertices]);a,b=co.min(0),co.max(0);h=0 if b[0]-a[0]>b[1]-a[1] else 1;inv=g in(90,)
            for p in ps:
                for li in p.loop_indices:
                    c=q.data.vertices[q.data.loops[li].vertex_index].co;x_=(c[h]-a[h])/(b[h]-a[h]);u.data[li].uv=(x_,(c[2]-a[2])/(b[2]-a[2]))
        (VC if id.startswith(('planta','cortina','lustre','sofa','cama','poltrona','cadeira','pufe','banqueta','vaso','tigela')) else B).append(q) # tecido e forma redonda: luz por ponto, sem emenda
for m in P['moveis']:poe(*m)
# edredom: um pano de verdade solto sobre a cama
LENCOL='lencol'
cama=[q for q in VC if q.name.startswith('cama')]
if cama:
    cs=[]
    for q in cama: # o lençol do modelo tem pontas penduradas nos pés; recolhe para dentro do colchão
        ms=[m.name for m in q.data.materials];dono={}
        for p in q.data.polygons:
            for v in p.vertices:dono.setdefault(v,set()).add(p.material_index)
        W=q.matrix_world;I=W.inverted();pe=[(v,W@v.co) for v in q.data.vertices];print('CAMAMAT',ms,{m:round(min([c.z for v,c in pe if i in dono.get(v.index,())] or [9]),2) for i,m in enumerate(ms)},flush=True)
        for v,c in pe:
            if any(ms[i]==LENCOL for i in dono.get(v.index,())) and c.z<.36:c.z=.36+(c.z-.36)*.08;v.co=I@c
    for q in cama:
        k=q.copy();k.data=q.data.copy();C.collection.objects.link(k);cs.append(k);bpy.context.view_layer.objects.active=k;k.modifiers.new('col','COLLISION');k.collision.thickness_outer=.012;k.collision.cloth_friction=14
    xs=[(q.matrix_world@v.co) for q in cama for v in q.data.vertices];topo=.62;NX,NY=110,120
    X0,X1=2.14,3.62;Z0,Z1=1.30,3.50;RC=.52;print('CAMA',[round(f([p[k] for p in xs]),2) for k in (0,1,2) for f in (min,max)],flush=True)
    def canto(x,y,z): # cantos do pé arredondados: no canto reto sobra pano e ele embola
        a=X0+RC-x;b=max(Z0+RC-z,z-Z1+RC)
        if a<=0 or b<=0:return (x,y,z)
        k=max(a,b)/math.hypot(a,b);return (x+a*(1-k),y,z+b*(1-k)*(1 if z<(Z0+Z1)/2 else -1))
    vs=[(X0+(X1-X0)*i/NX,topo+.10+.012*math.sin(i*.35+j*.21)*math.sin(j*.17),Z0+(Z1-Z0)*j/NY) for j in range(NY+1) for i in range(NX+1)];vs=[canto(*v) for v in vs];fs=[(j*(NX+1)+i,j*(NX+1)+i+1,(j+1)*(NX+1)+i+1,(j+1)*(NX+1)+i) for j in range(NY) for i in range(NX)]
    ed=malha('edredom',vs,fs,mat('edredom',(.42,.47,.46),.95,nor='t/rough_linen_nor_gl.jpg',forca=.7),lambda v:(v[0]*2.2,v[2]*2.2),VC);bpy.ops.object.select_all(action='DESELECT');ed.select_set(True);C.view_layer.objects.active=ed
    m=ed.modifiers.new('cl','CLOTH');c=m.settings;c.quality=8;c.mass=.45;c.bending_model='ANGULAR';c.bending_stiffness=9;c.bending_damping=2;c.tension_stiffness=c.compression_stiffness=12;c.air_damping=2;c.shrink_min=-.012;m.collision_settings.distance_min=.008;m.collision_settings.use_self_collision=True;m.collision_settings.self_distance_min=.006
    piso_c=[o for o in A if o.name.startswith('piso')][0].copy();piso_c.data=piso_c.data.copy();C.collection.objects.link(piso_c);piso_c.modifiers.new('col','COLLISION')
    C.scene.frame_start,C.scene.frame_end=1,70;m.point_cache.frame_start,m.point_cache.frame_end=1,70
    for f in range(1,71):C.scene.frame_set(f)
    dg=C.evaluated_depsgraph_get();me=D.meshes.new_from_object(ed.evaluated_get(dg));ed.modifiers.clear();ed.data=me;s_=ed.modifiers.new('sm','SMOOTH');s_.factor=.5;s_.iterations=5;C.view_layer.objects.active=ed;bpy.ops.object.modifier_apply(modifier='sm')
    for q in cs+[piso_c]:D.objects.remove(q)
    C.scene.frame_set(1);s_=ed.modifiers.new('so','SOLIDIFY');s_.thickness=.018;s_.offset=1;C.view_layer.objects.active=ed;bpy.ops.object.modifier_apply(modifier='so');[setattr(p,'use_smooth',True) for p in ed.data.polygons];z=[v.co.z for v in ed.data.vertices];print('EDREDOM',min(z),max(z),flush=True)
for x,z,w in P['cortinas']:poe('cortina',x,z,0,2.58,(w,2.55,1.1))
for o in nov:D.objects.remove(o)
# luz: sol do jogo às 16h40 e o céu copiado da própria praia
w=D.worlds.new('w');C.scene.world=w;w.use_nodes=True;t=w.node_tree;e=t.nodes.new('ShaderNodeTexEnvironment');e.image=D.images.load(os.path.abspath('ceu.hdr'));t.links.new(e.outputs[0],t.nodes['Background'].inputs[0]);t.nodes['Background'].inputs[1].default_value=1.35
s=D.lights.new('sol','SUN');s.energy=7.4;s.color=(1,.60,.32);s.angle=R(.9);o=D.objects.new('sol',s);C.collection.objects.link(o);d=V((.74,.62,.27)).normalized();o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
sc=C.scene;sc.render.engine='CYCLES';sc.cycles.max_bounces=8;sc.cycles.diffuse_bounces=6;sc.cycles.sample_clamp_indirect=6;sc.view_settings.view_transform='AgX'
