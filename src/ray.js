class Ray {
    constructor(pos, angle){
        this.position = pos;
        this.setAngle(angle);
    }

    setAngle(angle){
        this.angle = angle;
        this.direction = p5.Vector.fromAngle(angle);
    }

    looAt(x, y){
        // Vector de dirección del ray
        this.direction.x = x - this.position.x;
        this.direction.y = y - this.position.x;
        this.direction.normalize();
    }

    show(){
        stroke(231, 185, 90, 90);
        strokeWeight(1);
        push();
        translate(this.position.x, this.position.y);
        line(0, 0, this.direction.x * 10, this.direction.y * 10);
        pop();
     }
}
