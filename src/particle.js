class Particle {
    constructor() {
        this.fov = 45; // Field of view
        this.pos = createVector(sceneW / 2, sceneH / 2);
        this.rays = [];
        this.heading = 0;  
        // Hacer que la particula solo vea hacia enfrente
        // for(let a = 0; a < 360; a += 1){
        for (let a = -this.fov; a < this.fov / 2; a += 1){
            this.rays.push(new Ray(this.pos, radians(a)));
        }
    }

    updateFOV(fov){
        this.fov = fov;
        this.rays = [];
        for (let a = -this.fov; a < this.fov / 2; a += 1){
            this.rays.push(new Ray(this.pos, radians(a) + this.heading));
        }
    }

    // Rotar el angulo de los rayos
    rotate(angle){   
        this.heading += angle;
        let index = 0;
        for(let i = -this.fov; i < this.fov / 2; i++){
            this.rays[index].setAngle(radians(i)+this.heading);
            index++;
        }
    }

    // Mover la particula
    move(amt){
        const vel = p5.Vector.fromAngle(this.heading);
        vel.setMag(amt);
        this.pos.add(vel);
    }

    update(x, y){
        this.pos.set(x, y);
    }

    // engine is raycastJs or the WebAssembly one: both expose castRays().
    look(walls, engine){
        const segments = walls.flatMap(wall => [wall.a.x, wall.a.y, wall.b.x, wall.b.y]);
        const angles = this.rays.map(ray => ray.angle);
        // Holding the mouse button turns the fisheye correction off.
        const hits = engine.castRays(segments, angles, this.pos.x, this.pos.y, this.heading, !mouseIsPressed);

        const scene = [];
        for(let i = 0; i < angles.length; i++){
            const distance = hits[3 * i];
            if(distance !== Infinity){
                stroke(231, 185, 90, 90);
                strokeWeight(1);
                line(this.pos.x, this.pos.y, hits[3 * i + 1], hits[3 * i + 2]);
            }
            scene[i] = distance;
        }
        return scene;
    }

    show(){
        noStroke();
        fill('#E7B95A');
        ellipse(this.pos.x, this.pos.y, 4);
        for(let ray of this.rays){
            ray.show();
        }
    }
}