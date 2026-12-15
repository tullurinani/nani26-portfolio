import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import "./hero-art.css";
import {Halo,Sound} from "./Orbit";

const nodes = [
  { label: "Identity", pos: [-1.87, .51, .05], color: "#4ee3cd", shape: "octahedron" },
  { label: "Account", pos: [1.93, -.10, -.12], color: "#a399ff", shape: "cube" },
  { label: "Entitlement", pos: [-1.34, -1.26, .38], color: "#80abff", shape: "octahedron" },
  { label: "Application", pos: [1.25, -1.29, -.28], color: "#65f7dc", shape: "cube" },
];
const hubs = [[0,-.73,.18], [-.3,1.62,-.48]];
const links = [[0,4],[1,4],[2,4],[3,4],[0,5],[1,5],[2,3]];
const points = [...nodes.map(node => node.pos), ...hubs];
const fallbackPositions = [[14,39], [88,50], [25,76], [74,77], [50,65], [46,16]];

function Blueprint() {
  return <div className="nt-blueprint" aria-hidden="true">
    {links.map(([a,b]) => {
      const [x,y] = fallbackPositions[a];
      const [toX,toY] = fallbackPositions[b];
      const angle = Math.atan2(toY-y,toX-x) * 180 / Math.PI;
      return <i key={a + "-" + b} className="nt-wire" style={{left:x+"%",top:y+"%",width:Math.hypot(toX-x,toY-y)+"%",transform:"rotate("+angle+"deg)"}}/>;
    })}
    {nodes.map((node,i) => <span className="nt-node" key={node.label} style={{left:fallbackPositions[i][0]+"%",top:fallbackPositions[i][1]+"%", "--node-color":node.color}}>
      <i/>{node.label}
    </span>)}
  </div>;
}

class GraphicsBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed:true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

let rendererPromise;
function loadRenderer() {
  if (!rendererPromise) {
    rendererPromise = Promise.all([
      import("@react-three/fiber"), import("@react-three/drei/web/Html.js"),
      import("@react-three/drei/core/Line.js"), import("three"),
    ])
      .then(([{Canvas, useFrame}, {Html}, {Line}, THREE]) => {
        function Network({input, light}) {
          const group = useRef();
          const particles = useRef([]);
          const field = useRef();
          // Fibonacci sphere, one draw call and no per-frame geometry allocation.
          const dust = useMemo(() => {
            const xyz = new Float32Array(480 * 3);
            for(let i=0;i<480;i++){
              const y=1-2*(i+.5)/480, r=Math.sqrt(1-y*y), a=i*2.399963;
              xyz.set([2.24*r*Math.cos(a),2.24*y,1.28*r*Math.sin(a)],i*3);
            }
            return xyz;
          },[]);
          const markers = useRef([]);
          const hovered = useRef(-1);
          const elapsed = useRef(0);
          const curves = useMemo(() => links.map(([a,b]) => {
            const start = new THREE.Vector3(...points[a]);
            const end = new THREE.Vector3(...points[b]);
            const middle = start.clone().lerp(end,.5);
            middle.y += .17;
            middle.z += .13;
            return new THREE.QuadraticBezierCurve3(start, middle, end);
          }), []);
          const paths = useMemo(() => curves.map(curve => curve.getPoints(24)), [curves]);
          useFrame(({camera, size}, delta) => {
            const dt = Math.min(delta, .06);
            const motion = input.current;
            elapsed.current += dt;
            const time = elapsed.current;
            const smooth = 1 - Math.exp(-4*dt);
            // Keep the four labeled nodes in frame as viewport proportions change.
            const distance = Math.max(5.9, 6.3 * size.height / size.width);
            camera.position.z = distance + motion.scroll * .65 + Math.exp(-time*2.6)*1.5;
            field.current.rotation.y = time*.055 + group.current.rotation.y * 3;
            field.current.rotation.x = group.current.rotation.x * 4;
            camera.position.x += (motion.x * .10 - camera.position.x) * smooth;
            camera.position.y += (motion.scroll * .28 - camera.position.y) * smooth;
            camera.lookAt(0,0,0);
            group.current.rotation.y += ((motion.x * .095 + motion.scroll * .12) - group.current.rotation.y) * smooth;
            group.current.rotation.x += ((motion.y * .055 - motion.scroll * .04) - group.current.rotation.x) * smooth;
            particles.current.forEach((mesh,i) => {
              if (!mesh) return;
              const active = links[i].includes(hovered.current);
              curves[i].getPoint((time * .17 + i * .271 + motion.scroll * .48) % 1,mesh.position);
              mesh.scale.setScalar(active ? 1.9 : 1 + .22*Math.sin(time*2+i) + motion.scroll*.5);
            });
            markers.current.forEach((mesh,i) => {
              if (!mesh) return;
              mesh.rotation.y = time * .24 + i;
              mesh.position.y = nodes[i].pos[1] + Math.sin(time + i) * .027;
              const scale = i === hovered.current ? 1.28 : 1;
              mesh.scale.setScalar(mesh.scale.x + (scale-mesh.scale.x)*smooth);
            });
          });
          return <group ref={group}>
            <points ref={field}>
              <bufferGeometry><bufferAttribute attach="attributes-position" args={[dust,3]}/></bufferGeometry>
              <pointsMaterial size={.017} color={light?'#17629d':'#7af5e2'} transparent opacity={.74} depthWrite={false}/>
            </points>
            {paths.map((path,i) => <group key={i}>
              <Line points={path} lineWidth={1.15} color={light ? "#687082" : "#84b5ff"} opacity={light ? .55 : .52} transparent/>
              <mesh ref={el => { particles.current[i] = el; }}><sphereGeometry args={[.028,8,6]}/><meshBasicMaterial color={light ? "#00685e" : "#74f4d7"}/></mesh>
            </group>)}
            {nodes.map(({pos,label},i) => <group key={label} position={pos}>
              <mesh position={[0,0,0]} onPointerOver={() => { hovered.current=i; }} onPointerOut={() => { hovered.current=-1; }}>
                <sphereGeometry args={[.32,8,6]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
              </mesh>
              <Html center position={[0,-.24,0]} style={{pointerEvents:"none"}} zIndexRange={[2,1]}>
                <span className="nt-render-label">{label}</span>
              </Html>
            </group>)}
            {nodes.map(({pos,label,color,shape},i) => <group position={pos} key={label} ref={el => { markers.current[i]=el; }}
                onPointerOver={() => { hovered.current=i; }} onPointerOut={() => { hovered.current=-1; }}>
              <mesh rotation={[.48,.3,.4]}>
                {shape==="cube" ? <boxGeometry args={[.20,.20,.20]}/> : <octahedronGeometry args={[.16]}/>}
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={light ? .08 : .32} metalness={.32} roughness={.34}/>
              </mesh>
              <mesh scale={1.32} rotation={[.48,.3,.4]}>
                {shape==="cube" ? <boxGeometry args={[.20,.20,.20]}/> : <octahedronGeometry args={[.16]}/>}
                <meshBasicMaterial color={light ? "#475569" : color} wireframe transparent opacity={.44}/>
              </mesh>
            </group>)}
          </group>;
        }
        return function Renderer({input, visible, light, onReady, onFailure}) {
          return <GraphicsBoundary onFailure={onFailure}>
            <Canvas frameloop={visible ? "always" : "never"} dpr={[1,1.5]} camera={{position:[0,0,6],fov:42,near:.1,far:18}} gl={{alpha:true, antialias:true, powerPreference:"low-power"}}
              onCreated={({gl}) => {
                gl.setClearColor(0,0);
                gl.domElement.addEventListener("webglcontextlost",onFailure,{once:true});
                onReady();
              }}>
              <ambientLight intensity={1.35}/><directionalLight position={[1,3,4]} intensity={2}/>
              <Network input={input} light={light}/>
            </Canvas>
          </GraphicsBoundary>;
        };
      });
  }
  return rendererPromise;
}

function canRenderPortfolio3D() {
  if (!window.WebGL2RenderingContext) return false;
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    if (!context) return false;
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export default function HeroArt({light = false}) {
  const root = useRef();
  const input = useRef({x:0, y:0, scroll:0});
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [Renderer, setRenderer] = useState(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const media = matchMedia("(min-width: 860px) and (prefers-reduced-motion: no-preference)");
    const update = () => {
      const eligible = media.matches && !(navigator.deviceMemory && navigator.deviceMemory < 4)
        && !navigator.connection?.saveData && Boolean(window.WebGL2RenderingContext && window.IntersectionObserver);
      setAllowed(eligible);
      if (!eligible) {
        setPlaying(false);
        setReady(false);
        tilt(0,0);
      }
    };
    navigator.connection?.addEventListener?.('change', update);
    update();
    media.addEventListener("change",update);
    const el = root.current;
    let inView = false;
    const scroll = () => {
      if (!inView || document.hidden || !media.matches) return;
      const bounds = el.getBoundingClientRect();
      input.current.scroll = Math.min(1, Math.max(0,-bounds.top / Math.max(1,bounds.height)));
    };
    const sync = () => { setVisible(inView && !document.hidden); scroll(); };
    const watcher = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    watcher?.observe(el);
    window.addEventListener("scroll",scroll,{passive:true});
    document.addEventListener("visibilitychange",sync);
    return () => {
      navigator.connection?.removeEventListener?.('change', update);
      watcher?.disconnect();
      window.removeEventListener("scroll",scroll);
      document.removeEventListener("visibilitychange",sync);
      media.removeEventListener("change",update);
    };
  }, []);
  useEffect(() => {
    if (!playing || !allowed || !visible || Renderer || failed) return;
    let mounted = true;
    loadRenderer().then(view => { if(mounted) setRenderer(() => view); }).catch(() => { if(mounted) setFailed(true); });
    return () => { mounted=false; };
  }, [playing,allowed,visible,Renderer,failed]);
  function tilt(x,y) {
    input.current.x=x; input.current.y=y;
    root.current.style.setProperty("--nt-rx",(-y*4)+"deg");
    root.current.style.setProperty("--nt-ry",(x*5)+"deg");
  }
  const active = playing && allowed && Renderer && !failed;
  return <div ref={root} className={"nt-art" + (light ? " nt-art-light" : "")}
    onPointerMove={event => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || event.pointerType==="touch") return;
      const box=root.current.getBoundingClientRect();
      tilt((event.clientX-box.left)/box.width*2-1,(event.clientY-box.top)/box.height*2-1);
    }} onPointerLeave={() => tilt(0,0)}>
    {allowed && <div className="nt-play">
      {!failed && <button type="button" onClick={() => {
        if (!playing && !canRenderPortfolio3D()) return setFailed(true);
        setReady(false);
        tilt(0,0);
        setPlaying(!playing);
      }}>{playing ? 'Stop 3D' : 'Play 3D'}</button>}
      <span role="status">{failed ? '3D unavailable' : playing && !ready ? 'Loading…' : ''}</span>
    </div>}
    <Sound/><div className="nt-aura"/><div className="nt-grid"/>
    <div className="nt-board" role="img" aria-label="Nani Tulluri surrounded by an identity access network connecting identity, account, entitlement and application nodes.">
      <Halo/><div className="nt-scope"/><div className="nt-scope-inner"/>
      {(!active || !ready) && <Blueprint/>}
      {active && <div className="nt-canvas" aria-hidden="true"><Renderer input={input} visible={visible} light={light} onReady={() => setReady(true)} onFailure={() => setFailed(true)}/></div>}
      <div className="nt-id">
        <div className="nt-frame"><img width="640" height="640" src="./assets/img/nani-portrait.webp" alt="" fetchPriority="high"/></div>
      </div>
    </div>
  </div>;
}
