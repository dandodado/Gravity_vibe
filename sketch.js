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


