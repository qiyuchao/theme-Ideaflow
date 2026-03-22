import { WALLPAPER_CATEGORIES, Wallpaper, getWallpapersByCategory } from "../data/wallpapers";

class WallpaperSelector {
  private container: HTMLElement | null = null;
  private currentCategory = "none";
  private selectedWallpaper: Wallpaper | null = null;
  private onSelect: ((wallpaper: Wallpaper | null) => void) | null = null;

  constructor(container: HTMLElement, options: { onSelect?: (wallpaper: Wallpaper | null) => void } = {}) {
    this.container = container;
    this.onSelect = options.onSelect || null;
    this.render();
  }

  private render(): void {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="wallpaper-selector">
        <div class="wallpaper-tabs">
          <button class="tab-btn ${this.currentCategory === "none" ? "active" : ""}" data-category="none">
            不使用
          </button>
          ${WALLPAPER_CATEGORIES.map(
            (cat) => `
            <button class="tab-btn ${this.currentCategory === cat.slug ? "active" : ""}" data-category="${cat.slug}">
              ${cat.name}
            </button>
          `
          ).join("")}
        </div>
        <div class="wallpaper-grid" id="wallpaper-grid">
          ${this.currentCategory === "none" ? '<p class="no-wallpaper">请选择一个分类查看壁纸</p>' : ""}
        </div>
      </div>
    `;

    this.bindEvents();
    if (this.currentCategory !== "none") {
      this.renderWallpapers();
    }
  }

  private bindEvents(): void {
    if (!this.container) return;

    const tabs = this.container.querySelectorAll(".tab-btn");
    tabs.forEach((tab) => {
      tab.addEventListener("click", (e) => {
        const target = e.target as HTMLElement;
        const category = target.dataset.category || "none";
        this.setCategory(category);
      });
    });
  }

  public setCategory(category: string): void {
    this.currentCategory = category;
    this.updateTabs();
    this.renderWallpapers();
  }

  private updateTabs(): void {
    if (!this.container) return;

    const tabs = this.container.querySelectorAll(".tab-btn");
    tabs.forEach((tab) => {
      const target = tab as HTMLElement;
      if (target.dataset.category === this.currentCategory) {
        target.classList.add("active");
      } else {
        target.classList.remove("active");
      }
    });
  }

  private renderWallpapers(): void {
    if (!this.container) return;

    const grid = this.container.querySelector("#wallpaper-grid") as HTMLElement;
    if (!grid) return;

    if (this.currentCategory === "none") {
      grid.innerHTML = '<p class="no-wallpaper">请选择一个分类查看壁纸</p>';
      return;
    }

    const wallpapers = getWallpapersByCategory(this.currentCategory);
    grid.innerHTML = wallpapers
      .map(
        (wp) => `
        <div class="wallpaper-item ${this.selectedWallpaper?.id === wp.id ? "selected" : ""}" data-id="${wp.id}">
          <img src="${wp.thumbnail}" alt="${wp.id}" loading="lazy" />
          <div class="wallpaper-overlay">
            <span>查看</span>
          </div>
        </div>
      `
      )
      .join("");

    const items = grid.querySelectorAll(".wallpaper-item");
    items.forEach((item) => {
      item.addEventListener("click", (e) => {
        const target = e.currentTarget as HTMLElement;
        const id = target.dataset.id;
        const wallpaper = wallpapers.find((w) => w.id === id);
        this.selectWallpaper(wallpaper || null);
      });
    });
  }

  public selectWallpaper(wallpaper: Wallpaper | null): void {
    this.selectedWallpaper = wallpaper;
    this.updateSelection();
    if (this.onSelect) {
      this.onSelect(wallpaper);
    }
  }

  private updateSelection(): void {
    if (!this.container) return;

    const items = this.container.querySelectorAll(".wallpaper-item");
    items.forEach((item) => {
      const target = item as HTMLElement;
      if (target.dataset.id === this.selectedWallpaper?.id) {
        target.classList.add("selected");
      } else {
        target.classList.remove("selected");
      }
    });
  }

  public getSelectedWallpaper(): Wallpaper | null {
    return this.selectedWallpaper;
  }

  public destroy(): void {
    if (this.container) {
      this.container.innerHTML = "";
    }
  }
}

export default WallpaperSelector;
export { WallpaperSelector };
