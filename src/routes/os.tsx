/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as RKeyboardEvent,
  type PointerEvent as RPointerEvent,
  type ReactNode,
} from "react";
import {
  Box,
  Database,
  ExternalLink,
  FileCode,
  FileSymlink,
  Folder,
  FolderGit2,
  Home,
  GitBranch,
  Layout,
  Minus,
  Monitor,
  Move,
  RefreshCw,
  ShieldCheck,
  Square,
  Terminal as TerminalIcon,
  Trophy,
  User,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import capturedCSS from "../styles/site.css?raw";
import { projectsData, profile, type ModelType, type Project } from "@/lib/portfolio";
import { loadThree, type ThreeLib } from "@/lib/three-loader";

const SITE_TITLE = "IssamOS — Issam Ahmad's Interactive 3D Desktop";
const SITE_DESCRIPTION =
  "Boot into IssamOS: a virtual desktop with Issam Ahmad's hackathon projects, a working terminal and interactive 3D WebGL scenes.";

export const Route = createFileRoute("/os")({
  head: () => ({
    meta: [
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:title", content: SITE_TITLE },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: SITE_TITLE },
      { name: "twitter:description", content: SITE_DESCRIPTION },
    ],
  }),
  staticData: { importedDocument: { html: { lang: "en" } } },
  component: Index,
});

const CATEGORIES = (["Award Winners", "Hackathons", "Systems", "Web Apps", "Game Dev"] as const).filter((c) =>
  projectsData.some((p) => p.category === c),
);

type AppId = "profile" | "projects" | "terminal" | "viewer";
const APPS: Record<AppId, { title: string; Icon: LucideIcon }> = {
  profile: { title: "profile.exe", Icon: User },
  projects: { title: "collaborations", Icon: FolderGit2 },
  terminal: { title: "terminal.exe", Icon: TerminalIcon },
  viewer: { title: "3d_sandbox.sys", Icon: Box },
};

function createCircularParticleTexture(THREE: any) {
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.3, "rgba(255, 107, 53, 0.8)");
  grad.addColorStop(0.7, "rgba(232, 67, 147, 0.2)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 16);
  return new THREE.CanvasTexture(canvas);
}

/** Shared renderer/camera/controls setup for window canvases; resizes with its container. */
function startCanvasScene(
  lib: ThreeLib,
  canvas: HTMLCanvasElement,
  container: HTMLElement,
  cameraZ: number,
) {
  const { THREE, OrbitControls } = lib;
  const w = Math.max(container.clientWidth, 1);
  const h = Math.max(container.clientHeight, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  camera.position.z = cameraZ;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  const ro = new ResizeObserver(() => {
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    if (!cw || !ch) return;
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    renderer.setSize(cw, ch);
  });
  ro.observe(container);
  return {
    scene,
    camera,
    renderer,
    controls,
    dispose: () => {
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
    },
  };
}

function buildProjectModel(THREE: any, scene: any, modelType: ModelType) {
  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const dirLight = new THREE.DirectionalLight(0xff6b35, 0.8);
  dirLight.position.set(5, 5, 5);
  scene.add(dirLight);
  const dirLight2 = new THREE.DirectionalLight(0xe84393, 0.8);
  dirLight2.position.set(-5, -5, -5);
  scene.add(dirLight2);

  const mainObject = new THREE.Group();
  scene.add(mainObject);

  if (modelType === "globe") {
    mainObject.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(2, 24, 24),
        new THREE.MeshBasicMaterial({ color: 0xff6b35, wireframe: true, transparent: true, opacity: 0.15 }),
      ),
    );
    mainObject.add(
      new THREE.Points(
        new THREE.SphereGeometry(2.02, 16, 16),
        new THREE.PointsMaterial({
          size: 0.15,
          map: createCircularParticleTexture(THREE),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          color: 0xff6b35,
        }),
      ),
    );
    const arcGroup = new THREE.Group();
    const dotGroup = new THREE.Group();
    const dots: { mesh: any; curve: any; progress: number; speed: number }[] = [];
    const rand = () =>
      new THREE.Vector3((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4)
        .normalize()
        .multiplyScalar(2);
    for (let i = 0; i < 8; i++) {
      const v1 = rand();
      const v2 = rand();
      const mid = new THREE.Vector3().addVectors(v1, v2).multiplyScalar(0.5);
      const len = mid.length();
      mid.normalize().multiplyScalar(len + 0.8 + Math.random() * 0.4);
      const curve = new THREE.QuadraticBezierCurve3(v1, mid, v2);
      arcGroup.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(30)),
          new THREE.LineBasicMaterial({ color: 0xe84393, transparent: true, opacity: 0.4 }),
        ),
      );
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      dotGroup.add(dot);
      dots.push({ mesh: dot, curve, progress: Math.random(), speed: 0.005 + Math.random() * 0.008 });
    }
    mainObject.add(arcGroup);
    mainObject.add(dotGroup);
    return () => {
      mainObject.rotation.y += 0.006;
      mainObject.rotation.x += 0.002;
      dots.forEach((d) => {
        d.progress += d.speed;
        if (d.progress > 1) d.progress = 0;
        d.mesh.position.copy(d.curve.getPointAt(d.progress));
      });
    };
  }

  if (modelType === "nodes") {
    const nodeCount = 20;
    const nodeGeom = new THREE.SphereGeometry(0.12, 12, 12);
    const nodeMat = new THREE.MeshPhongMaterial({ color: 0xe84393, emissive: 0x4a0f2e, shininess: 30 });
    const nodes: any[] = [];
    for (let i = 0; i < nodeCount; i++) {
      const node = new THREE.Mesh(nodeGeom, nodeMat);
      node.position.set((Math.random() - 0.5) * 4.5, (Math.random() - 0.5) * 4.5, (Math.random() - 0.5) * 4.5);
      node.userData = {
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.015,
          (Math.random() - 0.5) * 0.015,
          (Math.random() - 0.5) * 0.015,
        ),
      };
      mainObject.add(node);
      nodes.push(node);
    }
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xff6b35, transparent: true, opacity: 0.35 });
    let lineSegments: any = null;
    return () => {
      nodes.forEach((n) => {
        n.position.add(n.userData.velocity);
        if (Math.abs(n.position.x) > 2.2) n.userData.velocity.x *= -1;
        if (Math.abs(n.position.y) > 2.2) n.userData.velocity.y *= -1;
        if (Math.abs(n.position.z) > 2.2) n.userData.velocity.z *= -1;
      });
      if (lineSegments) {
        mainObject.remove(lineSegments);
        lineSegments.geometry.dispose();
      }
      const pos: number[] = [];
      for (let i = 0; i < nodeCount; i++) {
        for (let j = i + 1; j < nodeCount; j++) {
          if (nodes[i].position.distanceTo(nodes[j].position) < 1.8) {
            pos.push(
              nodes[i].position.x, nodes[i].position.y, nodes[i].position.z,
              nodes[j].position.x, nodes[j].position.y, nodes[j].position.z,
            );
          }
        }
      }
      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      lineSegments = new THREE.LineSegments(geom, lineMaterial);
      mainObject.add(lineSegments);
      mainObject.rotation.y += 0.003;
    };
  }

  // core
  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.2, 0.35, 100, 16),
    new THREE.MeshPhongMaterial({ color: 0xe84393, emissive: 0x3a0a22, shininess: 80, wireframe: true }),
  );
  mainObject.add(knot);
  const rings = [0xff6b35, 0x6c5ce7].map((color, i) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.3 + i * 0.2, 0.03, 8, 64),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6 }),
    );
    ring.rotation.x = Math.random() * Math.PI;
    ring.rotation.y = Math.random() * Math.PI;
    mainObject.add(ring);
    return { mesh: ring, speedX: 0.01 + i * 0.005, speedY: 0.005 + i * 0.008 };
  });
  return () => {
    knot.rotation.x += 0.012;
    knot.rotation.y += 0.008;
    rings.forEach((r) => {
      r.mesh.rotation.x += r.speedX;
      r.mesh.rotation.y += r.speedY;
    });
  };
}

/* --------------------------------------------------
   App: project 3D visualizer
-------------------------------------------------- */
function ProjectModelCanvas({ project }: { project: Project }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let stopped = false;
    let raf = 0;
    let dispose = () => {};
    loadThree()
      .then((lib) => {
        if (stopped || !canvasRef.current || !containerRef.current) return;
        const s = startCanvasScene(lib, canvasRef.current, containerRef.current, 8);
        s.controls.enableZoom = true;
        s.controls.maxDistance = 15;
        s.controls.minDistance = 3;
        const update = buildProjectModel(lib.THREE, s.scene, project.modelType);
        const animate = () => {
          raf = requestAnimationFrame(animate);
          s.controls.update();
          update();
          s.renderer.render(s.scene, s.camera);
        };
        animate();
        dispose = s.dispose;
      })
      .catch((err) => console.warn("IssamOS: 3D visualizer unavailable", err));
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      dispose();
    };
  }, [project.modelType]);

  return (
    <div className="project-canvas-container" id={`canvas-container-${project.id}`} ref={containerRef}>
      <canvas id={`canvas-${project.id}`} ref={canvasRef} />
    </div>
  );
}

/* --------------------------------------------------
   App: profile.exe
-------------------------------------------------- */
const SKILLS = [
  {
    title: "Frontend & Design",
    Icon: Layout,
    fill: "fill-cyan",
    items: [
      ["JavaScript (ES6+)", "85%"],
      ["HTML5 / CSS3", "90%"],
      ["3D / WebGL / Three.js", "70%"],
    ],
  },
  {
    title: "Backend & Scripting",
    Icon: Database,
    fill: "fill-magenta",
    items: [
      ["Python (Automation & Bots)", "90%"],
      ["TypeScript / Node.js", "80%"],
      ["Databases & SQLite", "75%"],
    ],
  },
] as const;

const METRICS: [string, string, string, string?][] = [
  ["[17:52:00]", "[SYSTEM]", "Booting IssamOS kernel...", "SUCCESS"],
  ["[17:52:01]", "[GPU]", "WebGL core graphics initialized.", "ONLINE"],
  ["[17:52:02]", "[GITHUB]", "Querying profile: api.github.com/users/krazi-codes", "SUCCESS"],
  ["[17:52:03]", "[REPOS]", `Linked repositories: ${projectsData.length} active projects.`, "ONLINE"],
  ["[17:52:04]", "[AWARD]", "Hack Canada 2026: Dubbify — Best Project Built with ElevenLabs.", "WINNER"],
  ["[17:52:05]", "[BEAR]", "BearHacks 2026 LLM context proxy active (Autonomy)."],
  ["[17:52:06]", "[CASE]", "CASE HACKS 2026 frontend shipped (SENIC)."],
  ["[17:52:07]", "[STATUS]", `${projectsData.length} repositories compiled: ${projectsData.map((p) => p.id).join(", ")}.`],
];

function ProfileApp() {
  const [tab, setTab] = useState<"bio" | "skills" | "metrics">("bio");
  const [skillsFilled, setSkillsFilled] = useState(false);
  useEffect(() => {
    if (tab !== "skills" || skillsFilled) return;
    const t = setTimeout(() => setSkillsFilled(true), 100);
    return () => clearTimeout(t);
  }, [tab, skillsFilled]);

  const tabs = [
    { id: "bio", label: "Bio.txt", Icon: User },
    { id: "skills", label: "Skills.sys", Icon: ShieldCheck },
    { id: "metrics", label: "Metrics.log", Icon: TerminalIcon },
  ] as const;

  return (
    <div className="profile-container">
      <div className="profile-sidebar" role="tablist">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`tab-btn${tab === id ? " active" : ""}`}
            data-tab={id}
            onClick={() => setTab(id)}
          >
            <Icon /> <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="profile-body">
        <div className={`profile-tab-content${tab === "bio" ? " active" : ""}`} id="profile-bio">
          <div className="bio-header">
            <div className="profile-avatar-circle">I</div>
            <div className="bio-title">
              <h2>{profile.name} ({profile.handle})</h2>
              <p>{profile.title}</p>
            </div>
          </div>
          <div className="bio-text">
            <p>
              Hey there! I&apos;m Issam, known online as <b>{profile.handle}</b> — a Computer Science student at
              Wilfrid Laurier University building real-time systems, AI tools and cloud apps.
            </p>
            <p>
              My team&apos;s <b>Dubbify</b> won <b>Best Project Built with ElevenLabs</b> at Hack Canada 2026 — a 911
              translation platform that streams speech in under 500ms. I also lead community at the AWS Student
              Builders Group and host on Radio Laurier.
            </p>
            <p>
              Open the <b>collaborations</b> file on the desktop to inspect each project and spin its 3D visualizer,
              or try <b>help</b> in the terminal.
            </p>
          </div>
        </div>

        <div className={`profile-tab-content${tab === "skills" ? " active" : ""}`} id="profile-skills">
          <div className="skills-grid">
            {SKILLS.map(({ title, Icon, fill, items }) => (
              <div className="skill-card" key={title}>
                <h4>
                  <Icon /> {title}
                </h4>
                <div className="skill-list">
                  {items.map(([name, val]) => (
                    <div className="skill-item" key={name}>
                      <div className="skill-info">
                        <span>{name}</span>
                        <span>{val}</span>
                      </div>
                      <div className="skill-bar-bg">
                        <div
                          className={`skill-bar-fill ${fill}`}
                          data-val={val}
                          style={skillsFilled ? { width: val } : undefined}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`profile-tab-content${tab === "metrics" ? " active" : ""}`} id="profile-metrics">
          <div className="metrics-logs">
            {METRICS.map(([time, tag, msg, ok]) => (
              <div className="log-line" key={time}>
                <span className="log-time">{time}</span> <span className="log-tag">{tag}</span>{" "}
                <span className="log-msg">{msg}</span>
                {ok ? (
                  <>
                    {" "}
                    <span className="log-success">{ok}</span>
                  </>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------
   App: collaborations
-------------------------------------------------- */
function ProjectsApp() {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const project = projectsData.find((p) => p.id === activeId) ?? null;

  return (
    <div className="projects-container">
      <div className="projects-explorer">
        <div className="explorer-title">COLLABORATIONS</div>
        <div className="folder-tree">
          {CATEGORIES.map((cat) => {
            const key = `folder-${cat.replace(/\s+/g, "")}`;
            const isCollapsed = !!collapsed[key];
            return (
              <div className="tree-folder" key={cat}>
                <div
                  className="folder-header"
                  data-target={key}
                  role="button"
                  tabIndex={0}
                  aria-expanded={!isCollapsed}
                  aria-controls={key}
                  onClick={() => setCollapsed((c) => ({ ...c, [key]: !c[key] }))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setCollapsed((c) => ({ ...c, [key]: !c[key] }));
                    }
                  }}
                >
                  <Folder />
                  <span>{cat}</span>
                </div>
                <div className={`folder-contents${isCollapsed ? " hidden" : ""}`} id={key}>
                  {projectsData
                    .filter((p) => p.category === cat)
                    .map((p) => (
                      <div
                        key={p.id}
                        className={`tree-file${activeId === p.id ? " active" : ""}`}
                        data-project-id={p.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setActiveId(p.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setActiveId(p.id);
                          }
                        }}
                      >
                        <FileCode />
                        <span>{p.id}.sys</span>
                      </div>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="projects-viewer" id="project-viewer-content">
        {project ? (
          <div className="project-details" id={`details-${project.id}`}>
            <div className="project-content-grid">
              <div className="project-info-panel">
                <h2>{project.name}</h2>
                {project.award ? (
                  <div className="collab-tag-box" style={{ color: "#f7931e", borderColor: "rgba(247, 147, 30, 0.4)", background: "rgba(247, 147, 30, 0.1)" }}>
                    <Trophy /> <span>{project.award}{project.event ? ` · ${project.event}` : ""}</span>
                  </div>
                ) : null}
                <div className="collab-tag-box">
                  <Users /> <span>Collaborators: {project.teamSize} members</span>
                </div>
                <div className="project-description">
                  <p>{project.description}</p>
                </div>
                <div className="project-meta-item">
                  <h4>Role in Collaboration</h4>
                  <p style={{ fontSize: 13, color: "var(--magenta)", fontWeight: 600 }}>{project.role}</p>
                </div>
                <div className="project-meta-item">
                  <h4>Technology Stack</h4>
                  <div className="project-badge-list">
                    {project.techStack.map((t) => (
                      <span className="project-badge" key={t}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="project-links">
                  <a href={project.live} target="_blank" rel="noopener noreferrer" className="btn-project">
                    <ExternalLink /> <span>Launch System</span>
                  </a>
                  <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn-project">
                    <GitBranch /> <span>Source Code</span>
                  </a>
                </div>
              </div>
              <div className="project-3d-panel">
                <ProjectModelCanvas key={project.id} project={project} />
                <div className="project-3d-hint">
                  <Move /> <span>Drag to orbit 3D model</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="project-view-placeholder">
            <FileSymlink />
            <p>
              Double-click a project file in the explorer side-bar to view collaboration details and interact with the
              3D visualizer.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------
   App: terminal.exe
-------------------------------------------------- */
type TermLine = { id: number; className?: string | undefined; content: ReactNode };
let termLineId = 0;
const line = (content: ReactNode, className?: string): TermLine => ({ id: ++termLineId, content, className });

const MATRIX_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZアイウエオカキクケコサシスセソタチツテト".split("");
const NEOFETCH_ART = `
      /\\_/\\
     ( o.o )
      > ^ <
     /     \\
    /  | |  \\
   ( _ | | _ )
    `;

function TerminalApp() {
  const [lines, setLines] = useState<TermLine[]>(() => [
    line("IssamOS [Version 1.0.3]"),
    line("Type 'help' to view available system terminal shell commands."),
    line(""),
  ]);
  const [value, setValue] = useState("");
  const [matrixOn, setMatrixOn] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 150);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const c = containerRef.current;
    if (c) c.scrollTop = c.scrollHeight;
  }, [lines]);

  const stopMatrix = useCallback(() => {
    setMatrixOn(false);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    if (!matrixOn) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const fontSize = 12;
    const columns = Math.floor(canvas.width / fontSize);
    const drops = Array.from({ length: columns }, () => Math.random() * -100);
    const id = setInterval(() => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#f7931e";
      ctx.font = `${fontSize}px monospace`;
      for (let i = 0; i < drops.length; i++) {
        const text = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)] ?? "0";
        const y = (drops[i] ?? 0) * fontSize;
        ctx.fillText(text, i * fontSize, y);
        drops[i] = y > canvas.height && Math.random() > 0.975 ? 1 : (drops[i] ?? 0) + 1;
      }
    }, 33);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") stopMatrix();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearInterval(id);
      document.removeEventListener("keydown", onKey);
    };
  }, [matrixOn, stopMatrix]);

  const execute = (raw: string) => {
    const cmd = raw.toLowerCase().split(" ")[0];
    const out: TermLine[] = [];
    switch (cmd) {
      case "help":
        out.push(
          line("Available commands:"),
          line(<>  <b>about</b>     - Display information about Issam</>),
          line(<>  <b>projects</b>  - List collaborative project items</>),
          line(<>  <b>neofetch</b>  - Fetch simulated system hardware statistics</>),
          line(<>  <b>matrix</b>    - Boot into the falling core code matrix screen</>),
          line(<>  <b>clear</b>     - Clean up terminal history logs</>),
          line(<>  <b>reboot</b>    - Reboot the simulated system</>),
        );
        break;
      case "about":
        out.push(
          line(`${profile.name} - ${profile.title}.`, "icon-cyan"),
          line("Wilfrid Laurier University - B.Sc. Computer Science (expected 2029)."),
          line(profile.summary),
          line(`Contact: ${profile.email} | ${profile.github} | ${profile.linkedin}`),
        );
        break;
      case "projects":
        out.push(
          line("Active Repositories (krazi-codes):"),
          ...projectsData.map((p) =>
            line(
              <>
                {"  - "}
                <b>{p.id}</b> [{p.category}]: {p.tagline}.{p.award ? ` Award: ${p.award}.` : ""}
              </>,
            ),
          ),
          line("To explore detailed specs and spin the 3D models, open 'collaborations' on the desktop."),
        );
        break;
      case "neofetch": {
        const stats: [string, ReactNode][] = [
          ["OS:", "IssamOS v1.0.3"],
          ["Kernel:", "WebGL 2.0 / Three.js ESM"],
          ["Shell:", "JavaScript ES6 Modules"],
          ["Uptime:", `${Math.floor(performance.now() / 1000)}s`],
          ["Resolution:", `${window.innerWidth}x${window.innerHeight}`],
          ["Terminal:", "HTML-VT100 (CRT enabled)"],
          ["CPU:", "Virtual-V8 Core"],
        ];
        out.push({
          id: ++termLineId,
          content: (
            <div className="neofetch-container">
              <pre className="neofetch-logo">{NEOFETCH_ART}</pre>
              <div className="neofetch-info">
                <div>
                  <span className="neofetch-field">guest@issamos</span>
                </div>
                <div>-------------------</div>
                {stats.map(([k, v]) => (
                  <div key={k}>
                    <span className="neofetch-field">{k}</span> <span className="neofetch-val">{v}</span>
                  </div>
                ))}
                <div>
                  <span className="neofetch-field">Palette:</span> <span style={{ color: "#ff6b35" }}>■</span>{" "}
                  <span style={{ color: "#e84393" }}>■</span> <span style={{ color: "#f7931e" }}>■</span>{" "}
                  <span style={{ color: "#6c5ce7" }}>■</span>
                </div>
              </div>
            </div>
          ),
          className: "__raw",
        });
        break;
      }
      case "matrix":
        setMatrixOn(true);
        break;
      case "clear":
        return "clear" as const;
      case "reboot":
        out.push(line("Initializing reboot protocols...", "log-success"));
        setTimeout(() => window.location.reload(), 800);
        break;
      default:
        out.push(
          line(
            <>
              Command not found: <b>{cmd}</b>. Type 'help' to review shell options.
            </>,
            "icon-red",
          ),
        );
    }
    return out;
  };

  const onKeyDown = (e: RKeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    const v = value.trim();
    const echo = line(`guest@issamos:~$ ${v}`, "terminal-prompt");
    const result = v !== "" ? execute(v) : [];
    if (result === "clear") setLines([]);
    else setLines((prev) => [...prev, echo, ...result]);
    setValue("");
  };

  return (
    <div className="terminal-container" ref={containerRef} onClick={() => inputRef.current?.focus()}>
      <div className="terminal-history">
        {lines.map((l) =>
          l.className === "__raw" ? (
            <div key={l.id}>{l.content}</div>
          ) : (
            <div key={l.id} className={`terminal-output-line ${l.className ?? ""}`}>
              {l.content}
            </div>
          ),
        )}
      </div>
      <div className="terminal-input-row" style={matrixOn ? { display: "none" } : undefined}>
        <span className="terminal-prompt">guest@issamos:~$</span>
        <input
          ref={inputRef}
          type="text"
          className="terminal-input"
          aria-label="Terminal command"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
        />
      </div>
      {matrixOn ? (
        <canvas
          ref={canvasRef}
          className="matrix-canvas"
          onClick={(e) => {
            e.stopPropagation();
            stopMatrix();
          }}
        />
      ) : null}
    </div>
  );
}

/* --------------------------------------------------
   App: 3d_sandbox.sys
-------------------------------------------------- */
type SandboxState = { geomType: string; renderMode: string; speedMultiplier: number; colorCode: string; autoOrbit: boolean };

function SandboxApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<SandboxState>({
    geomType: "torusKnot",
    renderMode: "glowing",
    speedMultiplier: 1,
    colorCode: "#ff6b35",
    autoOrbit: true,
  });
  const stateRef = useRef(state);
  stateRef.current = state;
  const apiRef = useRef<{ updateModel: () => void; reset: () => void } | null>(null);

  useEffect(() => {
    let stopped = false;
    let raf = 0;
    let dispose = () => {};
    loadThree()
      .then((lib) => {
        if (stopped || !canvasRef.current || !wrapperRef.current) return;
        const { THREE } = lib;
        const s = startCanvasScene(lib, canvasRef.current, wrapperRef.current, 6);
        s.scene.add(new THREE.AmbientLight(0xffffff, 0.3));
        const mainLight = new THREE.PointLight(0xffffff, 1.5, 100);
        mainLight.position.set(5, 5, 5);
        s.scene.add(mainLight);

        let activeMesh: any = null;
        const getGeometry = (type: string) => {
          if (type === "torusKnot") return new THREE.TorusKnotGeometry(1.0, 0.3, 120, 16);
          if (type === "sphere") return new THREE.SphereGeometry(1.3, 32, 32);
          if (type === "box") return new THREE.BoxGeometry(1.6, 1.6, 1.6, 10, 10, 10);
          if (type === "octahedron") return new THREE.OctahedronGeometry(1.4, 0);
          return new THREE.TorusKnotGeometry(1, 0.3, 100, 16);
        };
        const getMaterial = (mode: string, color: string) => {
          const col = new THREE.Color(color);
          if (mode === "glowing")
            return new THREE.MeshPhongMaterial({
              color: col,
              emissive: col.clone().multiplyScalar(0.2),
              shininess: 100,
              specular: 0xffffff,
            });
          if (mode === "wireframe") return new THREE.MeshBasicMaterial({ color: col, wireframe: true });
          return new THREE.PointsMaterial({ size: 0.05, color: col, transparent: true, blending: THREE.AdditiveBlending });
        };
        const updateModel = () => {
          const st = stateRef.current;
          if (activeMesh) {
            s.scene.remove(activeMesh);
            activeMesh.geometry.dispose();
            activeMesh.material.dispose?.();
          }
          const geom = getGeometry(st.geomType);
          const mat = getMaterial(st.renderMode, st.colorCode);
          activeMesh = st.renderMode === "points" ? new THREE.Points(geom, mat) : new THREE.Mesh(geom, mat);
          s.scene.add(activeMesh);
        };
        updateModel();
        apiRef.current = {
          updateModel,
          reset: () => {
            s.controls.reset();
            s.camera.position.set(0, 0, 6);
          },
        };
        const animate = () => {
          raf = requestAnimationFrame(animate);
          s.controls.update();
          if (activeMesh) {
            const speed = 0.008 * stateRef.current.speedMultiplier;
            activeMesh.rotation.y += speed;
            activeMesh.rotation.x += speed * 0.5;
          }
          s.renderer.render(s.scene, s.camera);
        };
        animate();
        dispose = () => {
          if (activeMesh) {
            activeMesh.geometry.dispose();
            activeMesh.material.dispose?.();
          }
          s.dispose();
        };
      })
      .catch((err) => console.warn("IssamOS: 3D sandbox unavailable", err));
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      apiRef.current = null;
      dispose();
    };
  }, []);

  useEffect(() => {
    apiRef.current?.updateModel();
  }, [state.geomType, state.renderMode, state.colorCode]);

  return (
    <div className="sandbox-container">
      <div className="sandbox-canvas-wrapper" ref={wrapperRef}>
        <canvas id="sandbox-canvas" ref={canvasRef} />
        <div className="project-3d-hint">
          <Move /> <span>Drag to rotate | Scroll to zoom</span>
        </div>
      </div>

      <div className="sandbox-controls">
        <div className="control-title">Render Config</div>
        <div className="control-group">
          <label htmlFor="sandbox-geom">
            <span>Mesh Geometry</span>
          </label>
          <select
            id="sandbox-geom"
            value={state.geomType}
            onChange={(e) => setState((s) => ({ ...s, geomType: e.target.value }))}
          >
            <option value="torusKnot">Torus Knot</option>
            <option value="sphere">Sphere (Wireframe)</option>
            <option value="box">Box (Complex)</option>
            <option value="octahedron">Octahedron</option>
          </select>
        </div>
        <div className="control-group">
          <label htmlFor="sandbox-mode">
            <span>Render Mode</span>
          </label>
          <select
            id="sandbox-mode"
            value={state.renderMode}
            onChange={(e) => setState((s) => ({ ...s, renderMode: e.target.value }))}
          >
            <option value="glowing">Neon Solid</option>
            <option value="wireframe">Vector Wireframe</option>
            <option value="points">Point Cloud</option>
          </select>
        </div>
        <div className="control-group">
          <label htmlFor="sandbox-speed">
            <span>Speed</span> <span id="val-speed">{state.speedMultiplier.toFixed(1)}x</span>
          </label>
          <input
            type="range"
            id="sandbox-speed"
            min="0"
            max="4"
            step="0.1"
            value={state.speedMultiplier}
            onChange={(e) => setState((s) => ({ ...s, speedMultiplier: parseFloat(e.target.value) }))}
          />
        </div>
        <div className="control-group">
          <label htmlFor="sandbox-color">
            <span>Primary Color</span>
          </label>
          <select
            id="sandbox-color"
            value={state.colorCode}
            onChange={(e) => setState((s) => ({ ...s, colorCode: e.target.value }))}
          >
            <option value="#ff6b35">Neon Cyan</option>
            <option value="#e84393">Electric Purple</option>
            <option value="#f7931e">Green Matrix</option>
            <option value="#6c5ce7">Orange Grid</option>
          </select>
        </div>
        <button
          type="button"
          className={`sandbox-btn${state.autoOrbit ? "" : " active"}`}
          id="sandbox-auto-rotate"
          aria-pressed={state.autoOrbit}
          onClick={() => setState((s) => ({ ...s, autoOrbit: !s.autoOrbit }))}
        >
          {state.autoOrbit ? "Auto Orbit: ON" : "Auto Orbit: OFF"}
        </button>
        <button
          type="button"
          className="sandbox-btn"
          id="sandbox-reset"
          onClick={() => {
            apiRef.current?.reset();
            setState((s) => ({ ...s, speedMultiplier: 1 }));
          }}
        >
          Reset Camera
        </button>
      </div>
    </div>
  );
}

const APP_CONTENT: Record<AppId, () => ReactNode> = {
  profile: () => <ProfileApp />,
  projects: () => <ProjectsApp />,
  terminal: () => <TerminalApp />,
  viewer: () => <SandboxApp />,
};

/* --------------------------------------------------
   Window manager + desktop
-------------------------------------------------- */
type Anim = "in" | "restore" | "minimize" | "close" | null;
type Win = {
  id: AppId;
  top: number;
  left: number;
  width?: number;
  height?: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  anim: Anim;
};
type DragMode = "move" | "r" | "b" | "rb";

function formatClock(date: Date) {
  let hours = date.getHours();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${hours}:${mm}:${ss} ${ampm}`;
}

function Index() {
  const [wins, setWins] = useState<Win[]>([]);
  const [focused, setFocused] = useState<AppId | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const [crtOn, setCrtOn] = useState(true);
  const [selectedIcon, setSelectedIcon] = useState<AppId | null>(null);
  const [clock, setClock] = useState("12:00:00 PM");

  const winsRef = useRef(wins);
  winsRef.current = wins;
  const zRef = useRef(100);
  const openCountRef = useRef(0);
  const dragRef = useRef<{
    app: AppId;
    mode: DragMode;
    sx: number;
    sy: number;
    left: number;
    top: number;
    w: number;
    h: number;
  } | null>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const startBtnRef = useRef<HTMLButtonElement>(null);
  const startMenuRef = useRef<HTMLDivElement>(null);

  const patch = useCallback((app: AppId, p: Partial<Win>) => {
    setWins((prev) => prev.map((w) => (w.id === app ? { ...w, ...p } : w)));
  }, []);

  const focusWindow = useCallback(
    (app: AppId) => {
      const z = ++zRef.current;
      patch(app, { z });
      setFocused(app);
    },
    [patch],
  );

  const openWindow = useCallback(
    (app: AppId) => {
      const existing = winsRef.current.find((w) => w.id === app);
      const z = ++zRef.current;
      if (existing && existing.anim !== "close") {
        if (existing.minimized) patch(app, { minimized: false, anim: "restore", z });
        else patch(app, { z });
        setFocused(app);
        return;
      }
      const offset = openCountRef.current * 30;
      openCountRef.current++;
      const top = 60 + (offset % (window.innerHeight - 560));
      const left = 100 + (offset % (window.innerWidth - 750));
      setWins((prev) => [
        ...prev.filter((w) => w.id !== app),
        { id: app, top, left, z, minimized: false, maximized: false, anim: "in" },
      ]);
      setFocused(app);
    },
    [patch],
  );

  const minimizeRestore = useCallback(
    (app: AppId) => {
      const w = winsRef.current.find((x) => x.id === app);
      if (!w) return;
      if (w.minimized) {
        const z = ++zRef.current;
        patch(app, { minimized: false, anim: "restore", z });
        setFocused(app);
      } else {
        patch(app, { anim: "minimize" });
      }
    },
    [patch],
  );

  const closeWindow = useCallback((app: AppId) => patch(app, { anim: "close" }), [patch]);

  const toggleMaximize = useCallback(
    (app: AppId) => {
      const w = winsRef.current.find((x) => x.id === app);
      if (w) patch(app, { maximized: !w.maximized });
    },
    [patch],
  );

  const onWindowAnimationEnd = (app: AppId, anim: Anim, target: EventTarget, current: EventTarget) => {
    if (target !== current) return; // ignore animations bubbling from window contents
    if (anim === "minimize") patch(app, { minimized: true, anim: null });
    else if (anim === "close") {
      setWins((prev) => prev.filter((w) => w.id !== app));
      setFocused((f) => (f === app ? null : f));
    } else if (anim) patch(app, { anim: null });
  };

  const beginDrag = (e: RPointerEvent<HTMLElement>, app: AppId, mode: DragMode) => {
    const w = winsRef.current.find((x) => x.id === app);
    if (!w || w.maximized || e.button !== 0) return;
    if (mode === "move" && (e.target as HTMLElement).closest(".win-btn")) return;
    const el = e.currentTarget.closest(".window") as HTMLElement | null;
    if (!el) return;
    dragRef.current = {
      app,
      mode,
      sx: e.clientX,
      sy: e.clientY,
      left: w.left,
      top: w.top,
      w: el.offsetWidth,
      h: el.offsetHeight,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    focusWindow(app);
    e.preventDefault();
    if (mode !== "move") e.stopPropagation();
  };

  const moveDrag = (e: RPointerEvent<HTMLElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (d.mode === "move") {
      patch(d.app, { left: d.left + dx, top: Math.max(0, d.top + dy) });
    } else {
      const p: Partial<Win> = {};
      if (d.mode.includes("r")) p.width = Math.max(350, d.w + dx);
      if (d.mode.includes("b")) p.height = Math.max(250, d.h + dy);
      patch(d.app, p);
    }
  };

  const endDrag = (e: RPointerEvent<HTMLElement>) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  // Boot sequence: auto-open profile and collaborations like the source site.
  useEffect(() => {
    const a = setTimeout(() => openWindow("profile"), 400);
    const b = setTimeout(() => openWindow("projects"), 900);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [openWindow]);

  // System clock
  useEffect(() => {
    const tick = () => setClock(formatClock(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Start menu: Escape closes and returns focus to the Start button.
  useEffect(() => {
    if (!startOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setStartOpen(false);
        startBtnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    startMenuRef.current?.querySelector<HTMLElement>(".start-item")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [startOpen]);

  // Background starfield (Three.js)
  useEffect(() => {
    let stopped = false;
    let raf = 0;
    let dispose = () => {};
    loadThree()
      .then(({ THREE }) => {
        const canvas = bgCanvasRef.current;
        if (stopped || !canvas) return;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 30;
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        const count = 1500;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const cyan = new THREE.Color("#ff6b35");
        const magenta = new THREE.Color("#e84393");
        const white = new THREE.Color("#ffffff");
        for (let i = 0; i < count * 3; i += 3) {
          positions[i] = (Math.random() - 0.5) * 100;
          positions[i + 1] = (Math.random() - 0.5) * 100;
          positions[i + 2] = (Math.random() - 0.5) * 100;
          const c = white.clone();
          const r = Math.random();
          if (r < 0.3) c.lerp(cyan, Math.random());
          else if (r < 0.5) c.lerp(magenta, Math.random());
          colors[i] = c.r;
          colors[i + 1] = c.g;
          colors[i + 2] = c.b;
        }
        const geom = new THREE.BufferGeometry();
        geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        const stars = new THREE.Points(
          geom,
          new THREE.PointsMaterial({
            size: 0.25,
            map: createCircularParticleTexture(THREE),
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            vertexColors: true,
          }),
        );
        scene.add(stars);

        let mouseX = 0;
        let mouseY = 0;
        const onMove = (e: MouseEvent) => {
          mouseX = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
          mouseY = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
        };
        const onResize = () => {
          camera.aspect = window.innerWidth / window.innerHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(window.innerWidth, window.innerHeight);
          if (reduceMotion) renderer.render(scene, camera);
        };
        document.addEventListener("mousemove", onMove);
        window.addEventListener("resize", onResize);

        const animate = () => {
          raf = requestAnimationFrame(animate);
          stars.rotation.y += 0.0008;
          stars.rotation.x += 0.0003;
          camera.position.x += (mouseX * 3 - camera.position.x) * 0.05;
          camera.position.y += (-mouseY * 3 - camera.position.y) * 0.05;
          camera.lookAt(scene.position);
          renderer.render(scene, camera);
        };
        if (reduceMotion) renderer.render(scene, camera);
        else animate();

        dispose = () => {
          document.removeEventListener("mousemove", onMove);
          window.removeEventListener("resize", onResize);
          geom.dispose();
          renderer.dispose();
        };
      })
      .catch((err) => console.warn("IssamOS: starfield unavailable", err));
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      dispose();
    };
  }, []);

  const iconKey = (app: AppId) => (e: RKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter") openWindow(app);
    if (e.key === " ") {
      e.preventDefault();
      setSelectedIcon(app);
    }
  };

  const desktopIcons: { app: AppId; iconClass: string }[] = [
    { app: "profile", iconClass: "icon-cyan" },
    { app: "projects", iconClass: "icon-magenta" },
    { app: "terminal", iconClass: "icon-green" },
    { app: "viewer", iconClass: "icon-orange" },
  ];
  const iconIds: Record<AppId, string> = {
    profile: "icon-profile",
    projects: "icon-projects",
    terminal: "icon-terminal",
    viewer: "icon-viewer",
  };

  const startItems: { app: AppId; label: string }[] = [
    { app: "profile", label: "About Developer" },
    { app: "projects", label: "My Collaborations" },
    { app: "terminal", label: "Command Shell" },
    { app: "viewer", label: "3D Sandbox" },
  ];

  return (
    <div style={{ display: "contents" }} onClick={() => setStartOpen(false)}>
      <style>{capturedCSS}</style>

      <canvas id="bg-canvas" ref={bgCanvasRef} />

      <div id="crt-overlay" className={crtOn ? "crt-on" : "crt-off"} />
      <div id="scanlines" className={crtOn ? "crt-on" : "crt-off"} />

      <div id="desktop" onClick={() => setSelectedIcon(null)}>
        <div className="desktop-icons">
          {desktopIcons.map(({ app, iconClass }) => {
            const { Icon, title } = APPS[app];
            return (
              <div
                key={app}
                className={`desktop-icon${selectedIcon === app ? " selected" : ""}`}
                id={iconIds[app]}
                data-app={app}
                role="button"
                tabIndex={0}
                aria-label={`Open ${title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIcon(app);
                }}
                onDoubleClick={() => openWindow(app)}
                onKeyDown={iconKey(app)}
              >
                <div className="icon-wrapper">
                  <Icon className={iconClass} />
                </div>
                <span className="icon-label">{title}</span>
              </div>
            );
          })}
        </div>

        <div id="window-container">
          {wins.map((w) => {
            const { Icon, title } = APPS[w.id];
            const cls = [
              "window",
              focused === w.id ? "focus" : "",
              w.minimized ? "minimized" : "",
              w.maximized ? "maximized" : "",
              w.anim ? `anim-${w.anim}` : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <div
                key={w.id}
                className={cls}
                id={`win-${w.id}`}
                data-app={w.id}
                role="dialog"
                aria-label={title}
                style={{ top: w.top, left: w.left, width: w.width, height: w.height, zIndex: w.z }}
                onPointerDown={() => focusWindow(w.id)}
                onAnimationEnd={(e) => onWindowAnimationEnd(w.id, w.anim, e.target, e.currentTarget)}
              >
                <div
                  className="window-header"
                  onPointerDown={(e) => beginDrag(e, w.id, "move")}
                  onPointerMove={moveDrag}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  onDoubleClick={(e) => {
                    if (!(e.target as HTMLElement).closest(".win-btn")) toggleMaximize(w.id);
                  }}
                >
                  <div className="window-title-area">
                    <Icon className="window-title-icon" />
                    <span className="window-title">{title}</span>
                  </div>
                  <div className="window-controls">
                    <button
                      type="button"
                      className="win-btn minimize-btn"
                      title="Minimize"
                      aria-label={`Minimize ${title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        minimizeRestore(w.id);
                      }}
                    >
                      <Minus />
                    </button>
                    <button
                      type="button"
                      className="win-btn maximize-btn"
                      title="Maximize"
                      aria-label={`${w.maximized ? "Restore" : "Maximize"} ${title}`}
                      aria-pressed={w.maximized}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMaximize(w.id);
                      }}
                    >
                      <Square />
                    </button>
                    <button
                      type="button"
                      className="win-btn close-btn"
                      title="Close"
                      aria-label={`Close ${title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        closeWindow(w.id);
                      }}
                    >
                      <X />
                    </button>
                  </div>
                </div>

                <div className="window-content">{APP_CONTENT[w.id]()}</div>

                {(["r", "b", "rb"] as const).map((dir) => (
                  <div
                    key={dir}
                    className={`resize-handle resizer-${dir}`}
                    onPointerDown={(e) => beginDrag(e, w.id, dir)}
                    onPointerMove={moveDrag}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <div id="taskbar">
        <div className="taskbar-left">
          <button
            id="start-btn"
            ref={startBtnRef}
            type="button"
            aria-haspopup="menu"
            aria-expanded={startOpen}
            aria-controls="start-menu"
            onClick={(e) => {
              e.stopPropagation();
              setStartOpen((o) => !o);
            }}
          >
            <TerminalIcon className="start-icon" />
            <span>IssamOS</span>
          </button>
          <div id="running-apps">
            {wins
              .filter((w) => w.anim !== "close")
              .map((w) => {
                const { Icon, title } = APPS[w.id];
                const active = focused === w.id && !w.minimized && w.anim !== "minimize";
                const onTab = () => {
                  if (w.minimized) minimizeRestore(w.id);
                  else if (focused === w.id) minimizeRestore(w.id);
                  else focusWindow(w.id);
                };
                return (
                  <div
                    key={w.id}
                    id={`tab-${w.id}`}
                    className={`running-tab${active ? " active" : ""}${w.minimized ? " minimized" : ""}`}
                    role="button"
                    tabIndex={0}
                    aria-pressed={active}
                    onClick={onTab}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onTab();
                      }
                    }}
                  >
                    <Icon /> <span>{title}</span>
                  </div>
                );
              })}
          </div>
        </div>

        <div className="taskbar-right">
          <button
            id="crt-toggle"
            type="button"
            title="Toggle CRT Scanline Effect"
            aria-pressed={crtOn}
            onClick={() => setCrtOn((v) => !v)}
          >
            <Monitor />
            <span>{crtOn ? "CRT: ON" : "CRT: OFF"}</span>
          </button>
          <div id="system-clock">
            <span id="time-display" suppressHydrationWarning>
              {clock}
            </span>
          </div>
        </div>
      </div>

      <div
        id="start-menu"
        ref={startMenuRef}
        role="menu"
        aria-label="IssamOS start menu"
        className={startOpen ? "" : "hidden"}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="start-header">
          <div className="avatar">I</div>
          <div className="user-info">
            <h3>Issam</h3>
            <p>System Administrator</p>
          </div>
        </div>
        <div className="start-items">
          {startItems.map(({ app, label }) => {
            const { Icon } = APPS[app];
            const activate = () => {
              openWindow(app);
              setStartOpen(false);
            };
            return (
              <div
                key={app}
                className="start-item"
                data-app={app}
                role="menuitem"
                tabIndex={startOpen ? 0 : -1}
                onClick={activate}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    activate();
                  }
                }}
              >
                <Icon />
                <span>{label}</span>
              </div>
            );
          })}
          <hr />
          <Link to="/" className="start-item" role="menuitem" tabIndex={startOpen ? 0 : -1} style={{ textDecoration: "none", color: "inherit" }}>
            <Home />
            <span>Back to Homepage</span>
          </Link>
          <div
            className="start-item"
            id="reboot-btn"
            role="menuitem"
            tabIndex={startOpen ? 0 : -1}
            onClick={() => window.location.reload()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                window.location.reload();
              }
            }}
          >
            <RefreshCw className="icon-red" />
            <span>System Reboot</span>
          </div>
        </div>
      </div>
    </div>
  );
}
