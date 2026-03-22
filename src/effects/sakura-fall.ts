interface SakuraConfig {
  petalCount: number;
  colors: string[];
  fallSpeed: number;
  swayAmplitude: number;
  rotationSpeed: number;
}

interface SakuraPetal {
  x: number;
  y: number;
  rotation: number;
  rotationSpeed: number;
  fallSpeed: number;
  swayAmplitude: number;
  swayFrequency: number;
  size: number;
  color: string;
  opacity: number;
  initialX: number;
  time: number;
}

const SAKURA_COLORS = ["#FFB7C5", "#F8BBD0", "#FCE4EC", "#F48FB1", "#EC407A", "#FFCDD2"];

class SakuraFallEffect {
  private container: HTMLElement | null = null;
  private petals: SakuraPetal[] = [];
  private config: SakuraConfig;
  private animationId: number | null = null;
  private isRunning = false;

  constructor(config: Partial<SakuraConfig> = {}) {
    this.config = {
      petalCount: 25,
      colors: SAKURA_COLORS,
      fallSpeed: 1,
      swayAmplitude: 50,
      rotationSpeed: 2,
      ...config,
    };
  }

  public init(container: HTMLElement): void {
    this.container = container;
    this.createPetals();
    this.bindEvents();
  }

  private createPetals(): void {
    if (!this.container) return;
    this.petals = [];
    const width = this.container.offsetWidth || window.innerWidth;

    for (let i = 0; i < this.config.petalCount; i++) {
      this.petals.push(this.createPetal(width, true));
    }
  }

  private createPetal(width: number, randomY = false): SakuraPetal {
    const size = Math.random() * 10 + 8;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * window.innerHeight : -size,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * this.config.rotationSpeed,
      fallSpeed: Math.random() * this.config.fallSpeed + 0.5,
      swayAmplitude: Math.random() * this.config.swayAmplitude + 20,
      swayFrequency: Math.random() * 0.02 + 0.005,
      size: size,
      color: this.config.colors[Math.floor(Math.random() * this.config.colors.length)],
      opacity: Math.random() * 0.4 + 0.4,
      initialX: Math.random() * width,
      time: Math.random() * 100,
    };
  }

  private bindEvents(): void {
    window.addEventListener("resize", () => {
      if (!this.container) return;
      const width = this.container.offsetWidth || window.innerWidth;
      for (const petal of this.petals) {
        petal.initialX = Math.random() * width;
      }
    });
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
    if (this.container) {
      this.container.innerHTML = "";
    }
    this.petals = [];
  }

  private animate(): void {
    if (!this.isRunning || !this.container) return;

    for (const petal of this.petals) {
      this.updatePetal(petal);
      this.drawPetal(petal);
    }

    this.animationId = requestAnimationFrame(() => this.animate());
  }

  private updatePetal(petal: SakuraPetal): void {
    petal.time += petal.swayFrequency;
    petal.y += petal.fallSpeed;
    petal.x = petal.initialX + Math.sin(petal.time) * petal.swayAmplitude;
    petal.rotation += petal.rotationSpeed;

    if (petal.y > window.innerHeight + petal.size) {
      const width = window.innerWidth;
      petal.y = -petal.size;
      petal.x = Math.random() * width;
      petal.initialX = petal.x;
      petal.fallSpeed = Math.random() * this.config.fallSpeed + 0.5;
    }
  }

  private drawPetal(petal: SakuraPetal): void {
    if (!this.container) return;

    const element = document.getElementById(`petal-${this.petals.indexOf(petal)}`);
    if (!element) {
      this.createPetalElement(petal);
      return;
    }

    element.style.transform = `translate3d(${petal.x}px, ${petal.y}px, 0) rotate(${petal.rotation}deg)`;
    element.style.opacity = String(petal.opacity);
  }

  private petalElements: Map<SakuraPetal, HTMLElement> = new Map();

  private createPetalElement(petal: SakuraPetal): void {
    if (!this.container) return;

    const element = document.createElement("div");
    element.id = `petal-${this.petals.indexOf(petal)}`;
    element.className = "sakura-petal";
    element.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: ${petal.size}px;
      height: ${petal.size}px;
      pointer-events: none;
      background: radial-gradient(ellipse at center, ${petal.color} 0%, transparent 70%);
      border-radius: 50% 0 50% 0;
      transform: translate3d(${petal.x}px, ${petal.y}px, 0) rotate(${petal.rotation}deg);
      opacity: ${petal.opacity};
    `;

    this.container.appendChild(element);
    this.petalElements.set(petal, element);
  }

  public updateColors(colors: string[]): void {
    this.config.colors = colors;
    if (this.petalElements.size > 0) {
      this.petalElements.forEach((element, petal) => {
        petal.color = colors[Math.floor(Math.random() * colors.length)];
        element.style.background = `radial-gradient(ellipse at center, ${petal.color} 0%, transparent 70%)`;
      });
    }
  }
}

export default SakuraFallEffect;
export { SakuraFallEffect, SAKURA_COLORS };
