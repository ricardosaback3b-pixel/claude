exec(open('monta.py').read())
c=D.cameras.new('c');o=D.objects.new('c',c);C.collection.objects.link(o);sc.camera=o;sc.render.resolution_x,sc.render.resolution_y=640,360;sc.cycles.samples=24;sc.cycles.use_denoising=True;sc.view_settings.exposure=.6
for i,(p,a,l) in enumerate((((.7,1.6,6.2),(-2.6,1.0,1.5),18),((-3.9,1.6,.6),(-1,1.0,7),18),((1.7,1.6,4.0),(4.0,.8,.6),18),((-3.9,1.6,-.6),(3.5,1.0,-1.8),18))):
    o.location=G(*p);o.rotation_euler=(V(G(*a))-V(G(*p))).to_track_quat('-Z','Y').to_euler();c.lens=l;sc.render.filepath=os.path.abspath(f'p{i}.png');bpy.ops.render.render(write_still=True)
