exec(open('monta.py').read())
import time
def sel(l):
    bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in l];C.view_layer.objects.active=l[0]
b=sc.render.bake;b.use_pass_direct=b.use_pass_indirect=True;b.use_pass_color=False;b.margin=8;QL=float(os.environ.get('Q','1'))
def junta(l,n):
    sel(l);bpy.ops.object.join();o=C.object;o.name=o.data.name=n+'_grupo';return o
def luz(l,nome,N,sp):
    # agrupa antes para um só desenrolar
    o=junta(l,nome[-1]);u=o.data.uv_layers.new(name='LM');o.data.uv_layers.active=u;sel([o])
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=R(66),island_margin=.001);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(margin=.0018,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
    im=D.images.new(nome,N,N,float_buffer=True);ms={s.material for s in o.material_slots}
    for m in ms:
        t=m.node_tree;n=t.nodes.new('ShaderNodeTexImage');n.image=im;n.name='ASSA';t.nodes.active=n;[setattr(q,'select',q==n) for q in t.nodes]
    sc.cycles.samples=max(1,int(sp*QL));a=time.time();bpy.ops.object.bake(type='DIFFUSE',target='IMAGE_TEXTURES',use_clear=True);print('T',nome,round(time.time()-a),flush=True)
    x=np.empty(N*N*4,'f4');im.pixels.foreach_get(x);np.save(nome+'.npy',x.reshape(N,N,4)[::-1])
    json.dump([[tuple(round(v,5) for v in u.uv) for u in [o.data.uv_layers['LM'].data[i] for i in p.loop_indices]] for p in o.data.polygons],open('uv'+nome[-1]+'.json','w'))
    for m in ms:m.node_tree.nodes.remove(m.node_tree.nodes['ASSA'])
    o.data.uv_layers.active=o.data.uv_layers['UVMap'];return o
if os.environ.get('SO_MOVEIS'): # paredes e piso não mudaram: aproveita a luz já calculada
    TA=A
else:a=luz(A,'lmA',2048,48)
bb=luz(B,'lmB',2048,40);v=junta(VC,'V');c=v.data.color_attributes.new(name='LUZ',type='FLOAT_COLOR',domain='POINT');v.data.color_attributes.active_color=c;sel([v]);sc.cycles.samples=max(4,int(300*QL));bpy.ops.object.bake(type='DIFFUSE',target='VERTEX_COLORS')
x=np.empty(len(c.data)*4,'f4');c.data.foreach_get('color',x);x=x.reshape(-1,4);x[:,:3]=np.sqrt(np.clip(np.maximum(x[:,:3],.02)/8,0,1));x[:,3]=1;c.data.foreach_set('color',x.ravel())
if os.environ.get('SO_MOVEIS'):
    for o in TA:D.objects.remove(o)
    with D.libraries.load(os.path.abspath('assado-velho.blend')) as (de,para):para.objects=['A_grupo']
    C.collection.objects.link(para.objects[0])
for o in list(D.objects):
    if o.type!='MESH':D.objects.remove(o)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('assado.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.abspath('cru.glb'),export_format='GLB',export_yup=True,export_apply=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_active_vertex_color_when_no_material=True,export_image_format='AUTO',export_cameras=False,export_lights=False);print('PRONTO',flush=True)
