"""Offscreen OpenGL on Windows. No browser, service or custom driver required."""
import ctypes as c, sys, os, pathlib, time
from ctypes import wintypes as w
i,u,p,s,f=c.c_int,c.c_uint,c.c_void_p,c.c_char_p,c.c_float
def fn(lib,n,r,*a):
    x=getattr(lib,n); x.argtypes=a;x.restype=r;return x
g,win=c.windll.opengl32,c.windll.user32
def start(W,H):
    # Unshown native surface, render into our own FBO.
    h=fn(win,'CreateWindowExW',p,u,c.c_wchar_p,c.c_wchar_p,u,i,i,i,i,p,p,p,p)(0,'STATIC','',0x80000000,0,0,16,16,None,None,None,None)
    dc=fn(win,'GetDC',p,p)(h)
    import struct
    fmt=c.create_string_buffer(struct.pack('<HHIBB',40,1,0x04|0x20,0,32)+bytes(30))
    d=c.windll.gdi32
    ix=fn(d,'ChoosePixelFormat',i,p,p)(dc,fmt)
    assert fn(d,'SetPixelFormat',i,p,i,p)(dc,ix,fmt)
    ctx=fn(g,'wglCreateContext',p,p)(dc)
    assert fn(g,'wglMakeCurrent',i,p,p)(dc,ctx)
    get=fn(g,'glGetString',s,u)
    print(get(0x1f01),get(0x1f02),file=sys.stderr)
    addr=fn(g,'wglGetProcAddress',p,s)
    def gl(n,r,*args):
        key='gl'+n
        return fn(g,key,r,*args) if hasattr(g,key) else c.WINFUNCTYPE(r,*args)(addr(key.encode()))
    prog=gl('CreateProgram',u)()
    for kind,code in [(35633,'#version 330\nvoid main(){vec2 v=vec2((gl_VertexID << 1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.); }'),(35632,pathlib.Path(__file__).with_name('chapter.frag').read_text())]:
        sh=gl('CreateShader',u,u)(kind)
        gl('ShaderSource',None,u,i,p,p)(sh,1,c.byref(s(code.encode())),None)
        gl('CompileShader',None,u)(sh)
        ok=i()
        gl('GetShaderiv',None,u,u,p)(sh,35713,c.byref(ok))
        buf=c.create_string_buffer(4096)
        gl('GetShaderInfoLog',None,u,i,p,p)(sh,4096,None,buf)
        if not ok.value: raise ValueError(buf.value)
        gl('AttachShader',None,u,u)(prog,sh)
    gl('LinkProgram',None,u)(prog)
    gl('UseProgram',None,u)(prog)
    tex=u();fb=u()
    gl('GenTextures',None,i,p)(1,c.byref(tex))
    gl('BindTexture',None,u,u)(3553,tex)
    gl('TexImage2D',None,u,i,i,i,i,i,u,u,p)(3553,0,32856,W,H,0,6408,5121,None)
    gl('GenFramebuffers',None,i,p)(1,c.byref(fb))
    gl('BindFramebuffer',None,u,u)(36160,fb)
    gl('FramebufferTexture2D',None,u,u,u,u,i)(36160,36064,3553,tex,0)
    assert gl('CheckFramebufferStatus',u,u)(36160)==36053
    gl('Viewport',None,i,i,i,i)(0,0,W,H)
    draw=gl('DrawArrays',None,u,i,i)
    read=gl('ReadPixels',None,i,i,i,i,u,u,p)
    loc=gl('GetUniformLocation',i,u,s)(prog,b'info')
    set4=gl('Uniform4f',None,i,f,f,f,f)
    data=c.create_string_buffer(4*W*H)
    def render(t,aa=1):
        set4(loc,W,H,t,aa)
        draw(4,0,3)
        read(0,0,W,H,6408,5121,data)
        assert gl('GetError',u)()==0
        return data.raw
    return render
if __name__=='__main__':
    from PIL import Image
    render=start(960,540)
    for arg in sys.argv[1:]:
        t=time.time()
        img=Image.frombytes('RGBA',(960,540),render(float(arg),2))
        img.convert('RGB').save('test'+arg+'.jpg',quality=96)
        print(arg,round(time.time()-t,3))
