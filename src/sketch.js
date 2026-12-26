let walls = []; 
let ray; 
let particle; 

// JavaScript until the WebAssembly engine loads, and for good if it never does.
// Open the page with ?engine=js to stay on JavaScript.
let engine = raycastJs;

// Mover la particula automaticamente
let xoff = 0;
let yoff = 10000; 

const sceneW = 400;
const sceneH = 400;
let sliderFOV;

function setup(){
    createCanvas(800, 400).parent('stage');

    for (let i = 0; i < 5; i++) {
        let x1 = random(sceneW);
        let y1 = random(sceneH);
        let x2 = random(sceneW);
        let y2 = random(sceneH);
        walls[i] = new Boundary(x1, y1, x2, y2);
    }

    // Crear boundarie para los limites del canvas
    walls.push(new Boundary(0, 0, sceneW, 0));
    walls.push(new Boundary(sceneW, 0, sceneW, sceneH));
    walls.push(new Boundary(sceneW, sceneH, 0, sceneH));
    walls.push(new Boundary(0, sceneH, 0, 0));

    if (new URLSearchParams(location.search).get('engine') !== 'js') {
        raycastWasm.load('wasm/raycast.wasm')
            .then(wasm => { engine = wasm; })
            .catch(error => console.warn('WebAssembly unavailable, using JavaScript:', error.message));
    }

    particle = new Particle();
    sliderFOV = createSlider(0, 360, 45);
    sliderFOV.parent('fov-control');
    sliderFOV.id('fov-slider');
    sliderFOV.input(changeFOV);
    updateFOVLabel(sliderFOV.value());
}

function updateFOVLabel(fov){
    const output = document.getElementById('fov-value');
    if (output) {
        output.textContent = `${fov}°`;
    }
}

function changeFOV(){
    const fov = sliderFOV.value();
    particle.updateFOV(fov);
    updateFOVLabel(fov);
}

function keyPressed(){
    if (
        keyCode === UP_ARROW ||
        keyCode === DOWN_ARROW ||
        keyCode === LEFT_ARROW ||
        keyCode === RIGHT_ARROW
    ) {
        return false;
    }
}

function draw(){
    // Rotar la particula a la izquierda
    if(keyIsDown(LEFT_ARROW)){
        particle.rotate(0.05);
    // Rotar la particula a la derecha
    }else if (keyIsDown(RIGHT_ARROW)){
        particle.rotate(-0.05);
    }else if (keyIsDown(UP_ARROW)){
        particle.move(1);
    }else if (keyIsDown(DOWN_ARROW)){
        particle.move(-1);
    }

    background('#0E1520');
    for (let wall of walls) {
        wall.show();
    } 

    // Mover la particula con el mouse
    // particle.update(mouseX, mouseY);
    // particle2.show();
    // particle2.look(walls);
    
    // Mover la particula automaticamente
    // particle.update(noise(xoff) * width, noise(yoff) * height);
    particle.show();
    // xoff += 0.01;
    // yoff += 0.01;

    // Almacenar la distancia de todos los rayos
    const scene = particle.look(walls, engine);
    const w = sceneW/scene.length;
    push();
    translate(sceneW, 0);
    for(let i = 0; i<scene.length; i++){
        noStroke();
        const sq = scene[i] * scene[i];
        const wSq = sceneW * sceneW;  
        const b = map(sq, 0, wSq, 255, 0); 
        const h = map(scene[i], 0, sceneW, sceneH, 0);
        const t = constrain(b / 255, 0, 1);
        fill(lerp(14, 231, t), lerp(21, 185, t), lerp(32, 90, t));
        rectMode(CENTER);
        rect(i*w + w/2, sceneH/2, w+1, h);
    }
    pop();

   
    
}