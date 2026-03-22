"use strict";
var ParticlesEffect = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/effects/particles.ts
  var particles_exports = {};
  __export(particles_exports, {
    ParticlesEffect: () => ParticlesEffect,
    THEME_COLORS: () => THEME_COLORS,
    default: () => particles_default
  });
  var THEME_COLORS = {
    sakura: ["#EC407A", "#F8BBD0", "#F06292", "#F48FB1", "#FFB7C5"],
    purple: ["#818CF8", "#9F7AEA", "#A78BFA", "#C4B5FD"],
    spring: ["#88C0A8", "#A5D5C3", "#FFB5C2", "#B4E1FF"],
    summer: ["#00B4D8", "#90E0EF", "#48CAE4", "#ADE8F4"],
    autumn: ["#E76F51", "#F4A261", "#2A9D8F", "#FAB87F"],
    winter: ["#94A3B8", "#38BDF8", "#E2E8F0", "#7DD3FC"],
    default: ["#818CF8", "#9F7AEA", "#A78BFA"]
  };
  var ParticlesEffect = class {
    canvas = null;
    ctx = null;
    particles = [];
    config;
    animationId = null;
    mouse = { x: 0, y: 0 };
    isRunning = false;
    container = null;
    constructor(config = {}) {
      this.config = {
        count: this.getOptimalParticleCount(),
        colors: THEME_COLORS.default,
        size: 3,
        speed: 0.5,
        interactive: true,
        mouseRadius: 150,
        ...config
      };
    }
    getOptimalParticleCount() {
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      return isMobile ? 20 : 50;
    }
    init(container) {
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
    resize() {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }
    createParticles() {
      if (!this.canvas) return;
      this.particles = [];
      for (let i = 0; i < this.config.count; i++) {
        this.particles.push(this.createParticle());
      }
    }
    createParticle() {
      if (!this.canvas) throw new Error("Canvas not initialized");
      return {
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        z: Math.random() * 1e3,
        vx: (Math.random() - 0.5) * this.config.speed,
        vy: (Math.random() - 0.5) * this.config.speed,
        vz: (Math.random() - 0.5) * 0.5,
        size: Math.random() * this.config.size + 1,
        color: this.config.colors[Math.floor(Math.random() * this.config.colors.length)],
        alpha: Math.random() * 0.5 + 0.3
      };
    }
    bindEvents() {
      if (!this.config.interactive) return;
      window.addEventListener("resize", () => this.resize());
      document.addEventListener("mousemove", (e) => {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
      });
    }
    setThemeColors(theme) {
      this.config.colors = THEME_COLORS[theme] || THEME_COLORS.default;
    }
    start() {
      if (this.isRunning) return;
      this.isRunning = true;
      this.animate();
    }
    stop() {
      this.isRunning = false;
      if (this.animationId !== null) {
        cancelAnimationFrame(this.animationId);
        this.animationId = null;
      }
    }
    destroy() {
      this.stop();
      if (this.canvas && this.container) {
        this.container.removeChild(this.canvas);
      }
      this.canvas = null;
      this.ctx = null;
      this.particles = [];
    }
    animate() {
      if (!this.isRunning || !this.ctx || !this.canvas) return;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      for (const particle of this.particles) {
        this.updateParticle(particle);
        this.drawParticle(particle);
      }
      this.animationId = requestAnimationFrame(() => this.animate());
    }
    updateParticle(particle) {
      if (!this.canvas) return;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.z += particle.vz;
      if (particle.z < 0) particle.z = 1e3;
      if (particle.z > 1e3) particle.z = 0;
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
          particle.vx -= dx / dist * force * 0.2;
          particle.vy -= dy / dist * force * 0.2;
        }
      }
      particle.vx *= 0.99;
      particle.vy *= 0.99;
      particle.alpha = 0.3 + (1e3 - particle.z) / 2e3;
    }
    drawParticle(particle) {
      if (!this.ctx) return;
      const scale = (1e3 - particle.z) / 1e3;
      const size = particle.size * scale;
      const alpha = Math.min(particle.alpha, 1);
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
      this.ctx.fillStyle = this.hexToRgba(particle.color, alpha);
      this.ctx.fill();
    }
    hexToRgba(hex, alpha) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  };
  var particles_default = ParticlesEffect;
  return __toCommonJS(particles_exports);
})();
