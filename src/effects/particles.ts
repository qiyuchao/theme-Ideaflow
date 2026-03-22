interface ParticleConfig {
  count: number;
  colors: string[];
  size: number;
  speed: number;
  interactive: boolean;
  mouseRadius: number;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
  alpha: number;
}

const THEME_COLORS: Record<string, string[]> = {
  sakura: ["#EC407A", "#F8BBD0", "#F06292", "#F48FB1", "#FFB7C5"],
  purple: ["#818CF8", "#9F7AEA", "#A78BFA", "#C4B5FD"],
  spring: ["#88C0A8", "#A5D5C3", "#FFB5C2", "#B4E1FF"],
  summer: ["#00B4D8", "#90E0EF", "#48CAE4", "#ADE8F4"],
  autumn: ["#E76F51", "#F4A261", "#2A9D8F", "#FAB87F"],
  winter: ["#94A3B8", "#38BDF8", "#E2E8F0", "#7DD3FC"],
  default: ["#818CF8", "#9F7AEA", "#A78BFA"],
};

class ParticlesEffect {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private particles: Particle[] = [];
  private config: ParticleConfig;
  private animationId: number | null = null;
  private mouse: { x: number; y: number } = { x: 0, y: 0 };
  private isRunning = false;
  private container: HTMLElement | null = null;

  constructor(config: Partial<ParticleConfig> = {}) {
    this.config = {
      count: this.getOptimalParticleCount(),
      colors: THEME_COLORS.default,
      size: 3,
      speed: 0.5,
      interactive: true,
      mouseRadius: 150,
      ...config,
    };
  }

  private getOptimalParticleCount(): number {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    return isMobile ? 20 : 50;
  }

  public init(container: HTMLElement): void {
    this.container = container;
    this.canvas = document.createElement("canvas");
    this.canvas.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 1;
    `;
    this.container.appendChild(this.canvas);

    this.ctx = this.canvas.getContext("2d");
    this.resize();
    this.createParticles();
    this.bindEvents();
  }

  private resize(): void {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  private createParticles(): void {
    if (!this.canvas) return;
    this.particles = [];
    for (let i = 0; i < this.config.count; i++) {
      this.particles.push(this.createParticle());
    }
  }

  private createParticle(): Particle {
    if (!this.canvas) throw new Error("Canvas not initialized");
    return {
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      z: Math.random() * 1000,
      vx: (Math.random() - 0.5) * this.config.speed,
      vy: (Math.random() - 0.5) * this.config.speed,
      vz: (Math.random() - 0.5) * 0.5,
      size: Math.random() * this.config.size + 1,
      color: this.config.colors[Math.floor(Math.random() * this.config.colors.length)],
      alpha: Math.random() * 0.5 + 0.3,
    };
  }

  private bindEvents(): void {
    if (!this.config.interactive) return;

    window.addEventListener("resize", () => this.resize());

    document.addEventListener("mousemove", (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
  }

  public setThemeColors(theme: string): void {
    this.config.colors = THEME_COLORS[theme] || THEME_COLORS.default;
  }

  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.animate();
  }

  public stop(): void {
    this.isRunning = false;
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  public destroy(): void {
    this.stop();
    if (this.canvas && this.container) {
      this.container.removeChild(this.canvas);
    }
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
  }

  private animate(): void {
    if (!this.isRunning || !this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const particle of this.particles) {
      this.updateParticle(particle);
      this.drawParticle(particle);
    }

    this.animationId = requestAnimationFrame(() => this.animate());
  }

  private updateParticle(particle: Particle): void {
    if (!this.canvas) return;

    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.z += particle.vz;

    if (particle.z < 0) particle.z = 1000;
    if (particle.z > 1000) particle.z = 0;

    if (particle.x < 0) particle.x = this.canvas.width;
    if (particle.x > this.canvas.width) particle.x = 0;
    if (particle.y < 0) particle.y = this.canvas.height;
    if (particle.y > this.canvas.height) particle.y = 0;

    if (this.config.interactive) {
      const dx = this.mouse.x - particle.x;
      const dy = this.mouse.y - particle.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < this.config.mouseRadius) {
        const force = (this.config.mouseRadius - dist) / this.config.mouseRadius;
        particle.vx -= (dx / dist) * force * 0.2;
        particle.vy -= (dy / dist) * force * 0.2;
      }
    }

    particle.vx *= 0.99;
    particle.vy *= 0.99;

    particle.alpha = 0.3 + (1000 - particle.z) / 2000;
  }

  private drawParticle(particle: Particle): void {
    if (!this.ctx) return;

    const scale = (1000 - particle.z) / 1000;
    const size = particle.size * scale;
    const alpha = Math.min(particle.alpha, 1);

    this.ctx.beginPath();
    this.ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
    this.ctx.fillStyle = this.hexToRgba(particle.color, alpha);
    this.ctx.fill();
  }

  private hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
}

export default ParticlesEffect;
export { ParticlesEffect, THEME_COLORS };
