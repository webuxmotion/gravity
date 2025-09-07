class Rect {
  constructor(x, y, width, height, color = 'red') {
    this.x = x; // bottom-center X
    this.y = y; // bottom-center Y
    this.width = width;
    this.height = height;
    this.color = color;
    this.rotation = 0; // in radians
  }

  draw(ctx) {
    ctx.save(); // save the current state

    // Move the context origin to the pivot (bottom-center)
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    // Draw the rectangle relative to pivot
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.width / 2, -this.height, this.width, this.height);

    ctx.restore(); // restore state
  }

  setRotation(angle) {
    this.rotation = angle; // angle in radians
  }
}