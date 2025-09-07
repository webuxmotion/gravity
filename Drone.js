class Rect {
  constructor(x, y, width, height, color = "red") {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
    this.rotation = 0; // radians
    this.vx = 0; // velocity x (px/s)
    this.vy = 0; // velocity y (px/s)
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.width / 2, -this.height, this.width, this.height);
    ctx.restore();
  }
}