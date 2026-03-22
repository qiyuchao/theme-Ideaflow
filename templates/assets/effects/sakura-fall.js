"use strict";
var SakuraFallEffect = (() => {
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

  // src/effects/sakura-fall.ts
  var sakura_fall_exports = {};
  __export(sakura_fall_exports, {
    SAKURA_COLORS: () => SAKURA_COLORS,
    SakuraFallEffect: () => SakuraFallEffect,
    default: () => sakura_fall_default
  });
  var SAKURA_COLORS = ["#FFB7C5", "#F8BBD0", "#FCE4EC", "#F48FB1", "#EC407A", "#FFCDD2"];
  var SakuraFallEffect = class {
    container = null;
    petals = [];
    config;
    animationId = null;
    isRunning = false;
    constructor(config = {}) {
      this.config = {
        petalCount: 25,
        colors: SAKURA_COLORS,
        fallSpeed: 1,
        swayAmplitude: 50,
        rotationSpeed: 2,
        ...config
      };
    }
    init(container) {
      this.container = container;
      this.createPetals();
      this.bindEvents();
    }
    createPetals() {
      if (!this.container) return;
      this.petals = [];
      const width = this.container.offsetWidth || window.innerWidth;
      for (let i = 0; i < this.config.petalCount; i++) {
        this.petals.push(this.createPetal(width, true));
      }
    }
    createPetal(width, randomY = false) {
      const size = Math.random() * 10 + 8;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * window.innerHeight : -size,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * this.config.rotationSpeed,
        fallSpeed: Math.random() * this.config.fallSpeed + 0.5,
        swayAmplitude: Math.random() * this.config.swayAmplitude + 20,
        swayFrequency: Math.random() * 0.02 + 5e-3,
        size,
        color: this.config.colors[Math.floor(Math.random() * this.config.colors.length)],
        opacity: Math.random() * 0.4 + 0.4,
        initialX: Math.random() * width,
        time: Math.random() * 100
      };
    }
    bindEvents() {
      window.addEventListener("resize", () => {
        if (!this.container) return;
        const width = this.container.offsetWidth || window.innerWidth;
        for (const petal of this.petals) {
          petal.initialX = Math.random() * width;
        }
      });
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
      if (this.container) {
        this.container.innerHTML = "";
      }
      this.petals = [];
    }
    animate() {
      if (!this.isRunning || !this.container) return;
      for (const petal of this.petals) {
        this.updatePetal(petal);
        this.drawPetal(petal);
      }
      this.animationId = requestAnimationFrame(() => this.animate());
    }
    updatePetal(petal) {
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
    drawPetal(petal) {
      if (!this.container) return;
      const element = document.getElementById(`petal-${this.petals.indexOf(petal)}`);
      if (!element) {
        this.createPetalElement(petal);
        return;
      }
      element.style.transform = `translate3d(${petal.x}px, ${petal.y}px, 0) rotate(${petal.rotation}deg)`;
      element.style.opacity = String(petal.opacity);
    }
    petalElements = /* @__PURE__ */ new Map();
    createPetalElement(petal) {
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
    updateColors(colors) {
      this.config.colors = colors;
      if (this.petalElements.size > 0) {
        this.petalElements.forEach((element, petal) => {
          petal.color = colors[Math.floor(Math.random() * colors.length)];
          element.style.background = `radial-gradient(ellipse at center, ${petal.color} 0%, transparent 70%)`;
        });
      }
    }
  };
  var sakura_fall_default = SakuraFallEffect;
  return __toCommonJS(sakura_fall_exports);
})();
