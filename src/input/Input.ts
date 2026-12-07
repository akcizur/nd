import * as THREE from 'three';

export class Input {
  readonly move = new THREE.Vector2();
  readonly look = new THREE.Vector2();
  lookMode: 'mouse' | 'touch' = 'mouse';
  run = false;
  crouch = false;

  private keys = new Set<string>();
  private jumpQueued = false;
  private resetQueued = false;
  private menuQueued = false;
  private pointerLocked = false;
  private mouseDragging = false;
  private lastPointer = new THREE.Vector2();
  private mouseLook = new THREE.Vector2();
  private touchMove = new THREE.Vector2();
  private touchLook = new THREE.Vector2();
  private touchRun = false;
  private movePointerId: number | null = null;
  private lookPointerId: number | null = null;

  constructor(private readonly canvas: HTMLElement) {
    const moveEl = document.querySelector<HTMLElement>('[data-stick="move"]');
    const lookEl = document.querySelector<HTMLElement>('[data-stick="look"]');
    const moveKnob = moveEl?.querySelector<HTMLElement>('.stick-knob') ?? null;
    const lookKnob = lookEl?.querySelector<HTMLElement>('.stick-knob') ?? null;

    window.addEventListener('keydown', e => this.key(e, true));
    window.addEventListener('keyup', e => this.key(e, false));
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.touchRun = false;
      this.crouch = false;
      this.touchMove.set(0, 0);
      this.touchLook.set(0, 0);
      this.mouseLook.set(0, 0);
    });

    canvas.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse' && event.button === 0) {
        this.mouseDragging = true;
        this.lastPointer.set(event.clientX, event.clientY);
      }
    });
    window.addEventListener('pointermove', event => {
      if (!this.mouseDragging || this.pointerLocked || event.pointerType !== 'mouse') return;
      this.mouseLook.x += event.clientX - this.lastPointer.x;
      this.mouseLook.y += event.clientY - this.lastPointer.y;
      this.lastPointer.set(event.clientX, event.clientY);
    });
    window.addEventListener('pointerup', () => { this.mouseDragging = false; });
    window.addEventListener('blur', () => { this.mouseDragging = false; });
    canvas.addEventListener('click', () => {
      if (window.matchMedia('(pointer:fine)').matches && document.pointerLockElement !== canvas) {
        try {
          const request = canvas.requestPointerLock?.();
          if (request && typeof request.catch === 'function') void request.catch(() => undefined);
        } catch {
          // Pointer lock is unavailable in some embedded previews; dragging still orbits.
        }
      }
    });
    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === canvas;
    });
    document.addEventListener('mousemove', e => {
      if (this.pointerLocked || this.mouseDragging) {
        this.mouseLook.x += e.movementX;
        this.mouseLook.y += e.movementY;
      }
    });

    this.stick(moveEl, moveKnob, 'move');
    this.stick(lookEl, lookKnob, 'look');

    document.querySelector('[data-touch="jump"]')?.addEventListener('pointerdown', () => {
      this.jumpQueued = true;
    });

    const crouch = document.querySelector<HTMLElement>('[data-touch="crouch"]');
    crouch?.addEventListener('pointerdown', () => { this.crouch = true; });
    crouch?.addEventListener('pointerup', () => { this.crouch = false; });
    crouch?.addEventListener('pointercancel', () => { this.crouch = false; });
    crouch?.addEventListener('pointerleave', () => { this.crouch = false; });

    const run = document.querySelector<HTMLElement>('[data-touch="run"]');
    run?.addEventListener('pointerdown', () => { this.touchRun = true; });
    run?.addEventListener('pointerup', () => { this.touchRun = false; });
    run?.addEventListener('pointercancel', () => { this.touchRun = false; });
    run?.addEventListener('pointerleave', () => { this.touchRun = false; });

    document.querySelectorAll('[data-action="reset"]').forEach(el => {
      el.addEventListener('click', () => { this.resetQueued = true; });
    });
    document.querySelectorAll('[data-action="resume"], [data-action="close-menu"]').forEach(el => {
      el.addEventListener('click', () => { this.menuQueued = true; });
    });
  }

  update() {
    this.move.set(
      (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
        (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0),
      (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
        (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0)
    );
    if (this.move.lengthSq() > 1) this.move.normalize();
    this.move.add(this.touchMove).clampLength(0, 1);

    if (this.mouseLook.lengthSq() > 0) {
      this.look.copy(this.mouseLook).multiplyScalar(0.9);
      this.lookMode = 'mouse';
    } else {
      this.look.copy(this.touchLook);
      this.lookMode = 'touch';
    }
    this.mouseLook.set(0, 0);
    this.run = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchRun;
  }

  consumeJump() {
    if (!this.jumpQueued) return false;
    this.jumpQueued = false;
    return true;
  }

  consumeReset() {
    if (!this.resetQueued) return false;
    this.resetQueued = false;
    return true;
  }

  consumeMenu() {
    if (!this.menuQueued) return false;
    this.menuQueued = false;
    return true;
  }

  private key(e: KeyboardEvent, down: boolean) {
    if (down) {
      if (e.code === 'Escape' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      this.keys.add(e.code);
    } else {
      this.keys.delete(e.code);
    }
    if (down && e.code === 'Space' && !e.repeat) this.jumpQueued = true;
    if (down && e.code === 'KeyC' && !e.repeat) this.crouch = !this.crouch;
    if (down && e.code === 'KeyR' && !e.repeat) this.resetQueued = true;
    if (down && e.code === 'Escape' && !e.repeat) this.menuQueued = true;
  }

  private stick(el: HTMLElement | null, knob: HTMLElement | null, kind: 'move' | 'look') {
    if (!el) return;
    const radius = 43;
    const set = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      let x = (e.clientX - (rect.left + rect.width / 2)) / radius;
      let y = (e.clientY - (rect.top + rect.height / 2)) / radius;
      const length = Math.hypot(x, y);
      if (length > 1) {
        x /= length;
        y /= length;
      }
      if (kind === 'move') this.touchMove.set(x, -y);
      else this.touchLook.set(x * 0.85, y * 0.85);
      if (knob) knob.style.transform = `translate3d(${x * radius}px,${y * radius}px,0)`;
    };
    const reset = () => {
      if (kind === 'move') {
        this.touchMove.set(0, 0);
        this.movePointerId = null;
      } else {
        this.touchLook.set(0, 0);
        this.lookPointerId = null;
      }
      if (knob) knob.style.transform = 'translate3d(0,0,0)';
    };
    el.addEventListener('pointerdown', e => {
      if (kind === 'move' && this.movePointerId !== null) return;
      if (kind === 'look' && this.lookPointerId !== null) return;
      if (kind === 'move') this.movePointerId = e.pointerId;
      else this.lookPointerId = e.pointerId;
      el.setPointerCapture(e.pointerId);
      set(e);
    });
    el.addEventListener('pointermove', e => {
      if ((kind === 'move' ? this.movePointerId : this.lookPointerId) !== e.pointerId) return;
      set(e);
    });
    el.addEventListener('pointerup', reset);
    el.addEventListener('pointercancel', reset);
  }
}
