class Particle {
  constructor(x, y, type) {
    this.pos = createVector(x, y);
    this.vel = createVector(random(-1, 1), random(-1, 1));
    this.acc = createVector(0, 0);
    this.type = type;
    this.maxSpeed = 6;
    
    if (type === 'red') {
      this.c = color(255, 50, 50);
      this.r = 8;
    } else if (type === 'blue') {
      this.c = color(50, 50, 255);
      this.r = 8;
    } else if (type === 'purple') {
      this.c = color(180, 50, 255);
      this.r = 12;
      this.maxSpeed = 3; // Purples move slower
    }
  }

  applyForce(force) {
    this.acc.add(force);
  }

  update() {
    this.vel.add(this.acc);
    this.vel.limit(this.maxSpeed);
    this.pos.add(this.vel);
    
    // Drag/Friction to prevent infinite speed buildup
    this.vel.mult(0.98); 
    this.acc.mult(0);

    // Bounce off walls
    if (this.pos.x < this.r) {
      this.pos.x = this.r;
      this.vel.x *= -1;
    } else if (this.pos.x > width - this.r) {
      this.pos.x = width - this.r;
      this.vel.x *= -1;
    }
    
    if (this.pos.y < this.r) {
      this.pos.y = this.r;
      this.vel.y *= -1;
    } else if (this.pos.y > height - this.r) {
      this.pos.y = height - this.r;
      this.vel.y *= -1;
    }
  }

  show() {
    fill(this.c);
    // Add a glow effect
    if (this.type === 'purple') {
      drawingContext.shadowBlur = 15;
      drawingContext.shadowColor = color(200, 100, 255);
    } else {
      drawingContext.shadowBlur = 0;
    }
    
    ellipse(this.pos.x, this.pos.y, this.r * 2);
    drawingContext.shadowBlur = 0; // Reset
  }
}
