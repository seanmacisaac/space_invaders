export class InputHandler {
  private keys: Set<string> = new Set();
  private justPressed: Set<string> = new Set();

  constructor() {
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
  }

  attach(): void {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
  }

  detach(): void {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
  }

  isDown(key: string): boolean {
    return this.keys.has(key);
  }

  isJustPressed(key: string): boolean {
    return this.justPressed.has(key);
  }

  consumeJustPressed(key: string): boolean {
    if (this.justPressed.has(key)) {
      this.justPressed.delete(key);
      return true;
    }
    return false;
  }

  clearFrame(): void {
    this.justPressed.clear();
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (["ArrowLeft", "ArrowRight", " ", "Escape", "Enter", "p", "P"].includes(e.key)) {
      e.preventDefault();
    }
    if (!this.keys.has(e.key)) {
      this.justPressed.add(e.key);
    }
    this.keys.add(e.key);
  }

  private onKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.key);
  }
}
