import * as T from './assets/three/three.module.min.js';

const stage = document.querySelector('.orbit-stage');
const panels = Array.from(stage.querySelectorAll('.orbit-panel'));

function mount() {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  stage.prepend(canvas);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  camera.position.z = 1;
  const geometry = new T.PlaneGeometry(1, 1, 32, 1);
  const items = new Map();
  let width = 0, height = 0, disposed = false;

  // Screen coordinates keep the cards parallel and the gaps constant.
  // Evaluate the arch at each vertex so it continues across card boundaries.
  const vertexShader = `
    uniform vec2 viewport;
    uniform vec2 size;
    uniform float offsetX;
    uniform float bend;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      float x = 2.0 * (offsetX + position.x * size.x) / viewport.x;
      float y = 2.0 * position.y * size.y / viewport.y;
      gl_Position = vec4(x, y * (1.0 + bend * x * x), 0.0, 1.0);
    }
  `;
  const fragmentShader = `
    uniform sampler2D photo;
    uniform vec2 size;
    uniform vec2 crop;
    uniform float radius;
    varying vec2 vUv;
    void main() {
      vec2 d = abs(vUv - 0.5) * size - 0.5 * size + radius;
      float dist = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - radius;
      float aa = max(fwidth(dist), 0.001);
      vec3 rgb = texture2D(photo, (vUv - 0.5) * crop + 0.5).rgb;
      gl_FragColor = vec4(rgb, 1.0 - smoothstep(-aa, aa, dist));
      #include <colorspace_fragment>
    }
  `;
  function create(button) {
    const img = button.firstElementChild;
    const texture = new T.Texture(img);
    texture.colorSpace = T.SRGBColorSpace;
    texture.needsUpdate = true;
    const ratio = img.naturalWidth / img.naturalHeight / .75;
    const material = new T.ShaderMaterial({
      vertexShader, fragmentShader, transparent: true, depthWrite: false,
      uniforms: {
        viewport:{value:new T.Vector2()}, size:{value:new T.Vector2()},
        offsetX:{value:0}, bend:{value:0}, radius:{value:0},
        photo:{value:texture}, crop:{value:new T.Vector2(Math.min(1,1/ratio),Math.min(1,ratio))}
      }
    });
    const mesh = new T.Mesh(geometry,material);
    mesh.frustumCulled = false;
    items.set(button,mesh);
    scene.add(mesh);
    return mesh;
  }
  function remove(button,mesh) {
    button.classList.remove('is-rendered');
    scene.remove(mesh);
    mesh.material.uniforms.photo.value.dispose();
    mesh.material.dispose();
    items.delete(button);
  }
  function draw() {
    if (disposed || document.hidden) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    if (width !== w || height !== h) {
      width = w;
      height = h;
      renderer.setSize(w,h,false);
    }
    for (const [button,mesh] of items) {
      if (!button.orbitFrame) remove(button,mesh);
    }
    for (const button of panels) {
      const frame = button.orbitFrame, img = button.firstElementChild;
      if (!frame || !img.complete || !img.naturalWidth) continue;
      const mesh = items.get(button) || create(button);
      const uniforms = mesh.material.uniforms;
      uniforms.viewport.value.set(w,h);
      uniforms.size.value.set(frame.card,frame.height);
      uniforms.offsetX.value = frame.x;
      uniforms.bend.value = frame.bend;
      uniforms.radius.value = frame.radius;
    }
    renderer.render(scene,camera);
    for (const button of items.keys()) button.classList.add('is-rendered');
  }
  function fallback() {
    disposed = true;
    stage.removeEventListener('orbitframe',draw);
    stage.removeEventListener('load',draw,true);
    for (const [button,mesh] of items) remove(button,mesh);
    geometry.dispose();
    renderer.dispose();
    canvas.remove();
  }
  canvas.addEventListener('webglcontextlost', fallback, {once:true});
  stage.addEventListener('orbitframe',draw);
  stage.addEventListener('load',draw,true);
  try { draw(); } catch (error) { fallback(); throw error; }
}

if (panels.length) {
  try { mount(); } catch (error) { console.warn('Galería en CSS',error); }
}
