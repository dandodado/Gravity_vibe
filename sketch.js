let redSystem = [];
let blueSystem = [];
let purpleSystem = [];
let explosions = [];

function setup() {
  createCanvas(800, 600);
  noStroke();
}

function draw() {
  background(20, 20, 30, 100); // Slight trail effect

  // Spawn particles
  if (frameCount % 10 === 0) {
    if (redSystem.length < 50) {
      redSystem.push(new Particle(random(width * 0.1), random(height), 'red'));
    }
    if (blueSystem.length < 50) {
      blueSystem.push(new Particle(random(width * 0.9, width), random(height), 'blue'));
    }
  }

  // --- Physics & Interactions ---

  // 1. Attraction: Red <-> Blue
  for (let r of redSystem) {
    for (let b of blueSystem) {
      let force = p5.Vector.sub(b.pos, r.pos);
      let d = force.mag();
      d = constrain(d, 5, 800);
      force.normalize();
      
      // Force strength
      let strength = (150) / (d * d); 
      force.mult(strength);
      
      r.applyForce(force);
      force.mult(-1); // Newtons 3rd law
      b.applyForce(force);
    }
  }

  // 2. Attraction: Purple <-> Purple
  for (let i = 0; i < purpleSystem.length; i++) {
    for (let j = i + 1; j < purpleSystem.length; j++) {
      let p1 = purpleSystem[i];
      let p2 = purpleSystem[j];
      
      let force = p5.Vector.sub(p2.pos, p1.pos);
      let d = force.mag();
      d = constrain(d, 5, 800);
      force.normalize();
      
      let strength = (100) / (d * d); 
      force.mult(strength);
      
      p1.applyForce(force);
      force.mult(-1);
      p2.applyForce(force);
    }
  }

  // 3. Movement and Wall Boundaries
  updateAndDrawSystem(redSystem);
  updateAndDrawSystem(blueSystem);
  updateAndDrawSystem(purpleSystem);

  // 4. Collision: Red + Blue = Purple
  for (let i = redSystem.length - 1; i >= 0; i--) {
    let r = redSystem[i];
    let hit = false;
    for (let j = blueSystem.length - 1; j >= 0; j--) {
      let b = blueSystem[j];
      
      let d = p5.Vector.dist(r.pos, b.pos);
      if (d < (r.r + b.r)) {
        // Merge
        let midPos = p5.Vector.add(r.pos, b.pos).div(2);
        // Conserve momentum partially
        let newVel = p5.Vector.add(r.vel, b.vel).div(2);
        
        purpleSystem.push(new Particle(midPos.x, midPos.y, 'purple'));
        purpleSystem[purpleSystem.length-1].vel = newVel;

        blueSystem.splice(j, 1);
        hit = true;
        break; // Red particle is used up
      }
    }
    if (hit) {
      redSystem.splice(i, 1);
    }
  }

  // 5. Destruction: 3 Purples meet
  // We check if a purple particle has at least 2 close neighbors
  let toRemove = new Set();
  
  for (let i = 0; i < purpleSystem.length; i++) {
    let neighbors = [];
    for (let j = 0; j < purpleSystem.length; j++) {
      if (i !== j) {
        let d = p5.Vector.dist(purpleSystem[i].pos, purpleSystem[j].pos);
        if (d < purpleSystem[i].r * 2.5) { // Check slightly larger than touch radius
          neighbors.push(j);
        }
      }
    }
    
    // If this particle touches 2 others (forming a group of 3+)
    if (neighbors.length >= 2) {
      toRemove.add(i);
      neighbors.forEach(n => toRemove.add(n));
    }
  }

  // Process removals and create explosions
  let newPurpleSystem = [];
  for (let i = 0; i < purpleSystem.length; i++) {
    if (toRemove.has(i)) {
      explosions.push(new Explosion(purpleSystem[i].pos.x, purpleSystem[i].pos.y));
    } else {
      newPurpleSystem.push(purpleSystem[i]);
    }
  }
  purpleSystem = newPurpleSystem;

  // Draw explosions
  for (let i = explosions.length - 1; i >= 0; i--) {
    explosions[i].update();
    explosions[i].show();
    if (explosions[i].finished()) {
      explosions.splice(i, 1);
    }
  }
}

function updateAndDrawSystem(system) {
  for (let p of system) {
    p.update();
    p.show();
  }
}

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

class Explosion {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.particles = [];
    this.lifespan = 255;
    for (let i = 0; i < 10; i++) {
      this.particles.push({
        pos: this.pos.copy(),
        vel: p5.Vector.random2D().mult(random(1, 4)),
        size: random(2, 6)
      });
    }
  }

  update() {
    this.lifespan -= 10;
    for (let p of this.particles) {
      p.pos.add(p.vel);
    }
  }

  show() {
    noStroke();
    fill(255, 200, 255, this.lifespan);
    for (let p of this.particles) {
      ellipse(p.pos.x, p.pos.y, p.size);
    }
  }

  finished() {
    return this.lifespan < 0;
  }
}