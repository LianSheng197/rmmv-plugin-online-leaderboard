export interface DomButtonDefinition {
  label: string;
  onClick(): void;
}

export class DomButtonBar {
  private readonly element = document.createElement("div");
  private bounds = { x: 0, y: 0, width: 0, height: 0 };

  constructor(buttons: DomButtonDefinition[]) {
    const element = this.element;
    element.className = "cyf-leaderboard-button-bar";
    element.addEventListener("keydown", (event) => {
      event.stopPropagation();
    });

    buttons.forEach(({ label, onClick }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.className = "cyf-leaderboard-button";
      button.addEventListener("click", onClick);
      element.appendChild(button);
    });

    document.body.appendChild(element);
  }

  setBounds(
    x: number,
    y: number,
    width: number,
    height: number
  ): void {
    this.bounds = { x, y, width, height };
    this.updatePosition();
  }

  updatePosition(): void {
    const canvas = Graphics._canvas;
    if (!canvas) return;

    const canvasRect = canvas.getBoundingClientRect();
    const scaleX = canvasRect.width / Graphics.boxWidth;
    const scaleY = canvasRect.height / Graphics.boxHeight;
    const { x, y, width, height } = this.bounds;

    this.element.style.left = `${canvasRect.left + x * scaleX}px`;
    this.element.style.top = `${canvasRect.top + y * scaleY}px`;
    this.element.style.width = `${width * scaleX}px`;
    this.element.style.height = `${height * scaleY}px`;
    this.element.style.gap = `${12 * scaleX}px`;
    this.element.style.fontSize =
      `${20 * Math.min(scaleX, scaleY)}px`;
  }

  destroy(): void {
    this.element.remove();
  }
}
