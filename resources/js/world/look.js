// The finishing of each frame on computers: soft shade in the corners and a gentle colour grade.
// One picture of the shop and one pass over it, so it stays smooth. Phones draw straight to the screen.
import { THREE } from './kit.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

/* Creases and contact points are found from depth alone: on a flat surface 1/depth changes evenly
   across the screen, so only real corners get shade. The grade gives warm highlights, cool shadows,
   a little more colour and darker corners. */
const FRAGMENT = `uniform sampler2D tDiffuse;
uniform sampler2D tDepth;
uniform float near, far, aspect, focal, night, widest;
varying vec2 vUv;
float depthAt(vec2 uv) {
    float d = texture2D(tDepth, uv).x;
    return near * far / (far - d * (far - near));
}
void main() {
    vec4 color = texture2D(tDiffuse, vUv);
    float z = depthAt(vUv);
    float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
    float reach = min(0.42 * focal / z, widest); // the same size in the room at every distance, up to a limit
    float shade = 0.0;
    for (int i = 0; i < 8; i++) {
        float a = spin + float(i) * 2.3999632;
        float r = reach * (0.18 + 0.82 * float(i + 1) / 8.0);
        vec2 o = vec2(cos(a) / aspect, sin(a)) * r;
        float one = depthAt(vUv + o);
        float two = depthAt(vUv - o);
        float dip = z - 2.0 / (1.0 / one + 1.0 / two);
        float inRange = smoothstep(1.1, 0.35, max(abs(z - one), abs(z - two)));
        shade += smoothstep(0.012, 0.2, dip) * inRange;
    }
    shade = clamp(shade / 8.0 * 2.1, 0.0, 0.68) * smoothstep(46.0, 24.0, z);
    gl_FragColor = vec4(color.rgb * mix(vec3(1.0), vec3(0.14, 0.08, 0.1), shade), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    vec3 c = gl_FragColor.rgb;
    float light = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c *= mix(vec3(0.95, 0.98, 1.06), vec3(1.045, 1.0, 0.94), smoothstep(0.1, 0.85, light));
    c = mix(vec3(light), c, 1.1);
    c = mix(c, c * c * (3.0 - 2.0 * c), 0.18);
    vec2 e = vUv - 0.5;
    c *= 1.0 - smoothstep(0.22, 0.75, dot(e, e) * 1.5) * (0.26 + night * 0.1);
    float noise = fract(sin(dot(vUv * 913.7, vec2(12.9898, 78.233))) * 43758.5453);
    gl_FragColor = vec4(c + (noise - 0.5) / 180.0, 1.0);
}`;

export function buildLook(renderer, scene, camera, width, height) {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2, depthTexture: new THREE.DepthTexture(1, 1) });
    const material = new THREE.ShaderMaterial({
        uniforms: {
            tDiffuse: { value: target.texture }, tDepth: { value: target.depthTexture },
            near: { value: camera.near }, far: { value: camera.far }, aspect: { value: 1 }, focal: { value: 1 }, night: { value: 0 }, widest: { value: 9 },
        },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: FRAGMENT,
        depthTest: false,
        depthWrite: false,
    });
    const quad = new FullScreenQuad(material);

    /* The shop is drawn slightly under screen resolution; the difference is hard to see and saves a third of the work. */
    const size = (w, h) => {
        const ratio = Math.min(renderer.getPixelRatio(), 1.3);
        target.setSize(Math.round(w * ratio), Math.round(h * ratio));
        material.uniforms.aspect.value = w / h;
    };
    size(width, height);

    /* Build every shader now, so nothing stalls while the visitor scrolls. */
    renderer.setRenderTarget(target);
    renderer.compile(scene, camera);
    renderer.setRenderTarget(null);

    return {
        size,
        /** Gets things added later ready for the picture this pass draws into, so their first frame does not stall. */
        compile() {
            renderer.setRenderTarget(target);
            const ready = renderer.compileAsync(scene, camera);
            renderer.setRenderTarget(null);
            return ready;
        },
        /** widest caps how far across the picture the shade looks: close-ups would otherwise make it slow. */
        render(night, widest = 9) {
            material.uniforms.widest.value = widest;
            material.uniforms.night.value = night;
            material.uniforms.focal.value = 0.5 / Math.tan((camera.fov * Math.PI) / 360);
            renderer.setRenderTarget(target);
            renderer.render(scene, camera);
            renderer.setRenderTarget(null);
            quad.render(renderer);
        },
        dispose() {
            target.dispose();
            target.depthTexture.dispose();
            material.dispose();
            quad.dispose();
        },
    };
}
