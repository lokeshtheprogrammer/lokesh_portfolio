
const canvas = document.getElementById("bg-canvas");
const ctx = canvas.getContext("2d");

let width, height;

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

// Mouse interaction
let mouse = { x: width / 2, y: height / 2 };
let isMouseMoving = false;

window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    isMouseMoving = true;
    setTimeout(() => { isMouseMoving = false; }, 2000);
});

// 3D Point Class for "Hyper-realistic" depth feel
class Point {
    constructor() {
        this.x = (Math.random() - 0.5) * width * 2; // Spread wider
        this.y = (Math.random() - 0.5) * height * 2;
        this.z = Math.random() * width; // Depth
        this.size = Math.random() * 1.5;
    }

    update(speed) {
        // Move towards viewer (Z decreases)
        this.z -= speed;

        // Reset if passed viewer
        if (this.z <= 1) {
            this.z = width;
            this.x = (Math.random() - 0.5) * width * 2;
            this.y = (Math.random() - 0.5) * height * 2;
        }
    }

    draw() {
        // Project 3D coordinates to 2D screen
        const perspective = 300;
        const scale = perspective / (perspective + this.z);

        // Interaction: slight parallax based on mouse
        const offsetX = (mouse.x - width / 2) * 0.1 * scale;
        const offsetY = (mouse.y - height / 2) * 0.1 * scale;

        const sx = (this.x) * scale + width / 2 - offsetX;
        const sy = (this.y) * scale + height / 2 - offsetY;

        // Draw star/node
        const opacity = 1 - (this.z / width);
        const radius = this.size * scale * 2;

        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99, 102, 241, ${opacity})`;
        ctx.fill();

        return { x: sx, y: sy, z: this.z, opacity }; // Return 2D coords for line connecting
    }
}

// Initialization
const stars = [];
const numStars = 150; // Density
const speed = 2; // Warp speed

for (let i = 0; i < numStars; i++) {
    stars.push(new Point());
}

function animate() {
    ctx.fillStyle = "rgba(5, 8, 22, 0.3)"; // Trail effect (fading previous frames)
    ctx.fillRect(0, 0, width, height);

    const projectedPoints = [];

    // Update and Draw Points
    stars.forEach(star => {
        star.update(speed);
        const p2d = star.draw();
        projectedPoints.push(p2d);
    });

    // Draw Lines between close points (Simulating Neural Network in 3D Space)
    ctx.lineWidth = 0.5;
    for (let i = 0; i < projectedPoints.length; i++) {
        for (let j = i + 1; j < projectedPoints.length; j++) {
            const p1 = projectedPoints[i];
            const p2 = projectedPoints[j];

            // Calculate 2D distance
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Connect if close enough AND visually similar depth to avoid messy cross-lines
            if (dist < 100 && Math.abs(p1.z - p2.z) < 200) {
                const alpha = (1 - dist / 100) * 0.2 * Math.min(p1.opacity, p2.opacity);
                ctx.strokeStyle = `rgba(165, 180, 252, ${alpha})`;
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
            }
        }
    }

    requestAnimationFrame(animate);
}

animate();
