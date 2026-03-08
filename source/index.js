const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const messageBox = document.getElementById("message");

// Initialize the goal with random position
function initializeGoal() {
    // Set the goal to a random position within the canvas bounds
    goal.x = Math.random() * (canvas.width - goal.size); // Random x position
    goal.y = Math.random() * (canvas.height - goal.size); // Random y position
    goal.visible = false; // Make the goal invisible initially
}


// Initialize the goal
const goal = {
    x: window.innerWidth - 100,
    y: 50,
    size: 40,
    visible: false
};

// Resize canvas
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    goal.x = canvas.width - 100;
    goal.y = 50;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const gameState = {
    health: 100,
    time: 100,
    wifeStatus: "Happy", // Default value for male
    childrenStatus: "Happy",
    gameStarted: false,
    gameOver: false
};

const player = {
    x: 100,
    y: canvas.height - 100,
    size: 30,
    speed: 5
};

const light = {
    x: player.x,
    y: player.y - 50,
    size: 50,
    speed: 2
};

// Colors for different distraction types
const distractionColors = {
    car: "#FF4444",
    alcohol: "#8844FF",
    woman: "#FF44FF", // Woman distraction (will change to man if female selected)
    work: "#44FF44",
    social: "#4444FF"
};

let revealedPath = [];
let distractions = [];

function checkOverlap(x1, y1, size1, x2, y2, size2) {
    return Math.hypot(x1 - x2, y1 - y2) < (size1 + size2) / 2;
}

// Initialize distractions
function initializeDistractions() {
    distractions = [];
    const types = [
        { type: "car", message: "Don't you want a great car to drive?", effect: () => gameState.time -= 0.1 },
        { type: "alcohol", message: "Just one drink won't hurt!", effect: () => gameState.health -= 0.1 },
        {
            type: "woman", message: "She is beautiful, no one will know...", effect: () => {
                gameState.time -= 0.1
                gameState.wifeStatus = "Left"
            }
        },
        {
            type: "work", message: "Work harder, family can wait...", effect: () => {
                gameState.time -= 0.1;
                gameState.childrenStatus = "Troubled"
            }
        },
        { type: "social", message: "Just scroll a bit more...", effect: () => gameState.health -= 0.05 }
    ];

    for (let i = 0; i < 30; i++) {
        let x, y;
        let validPosition = false;
        
        // Keep trying to find a valid position until we find one that doesn't overlap with other distractions or the goal
        while (!validPosition) {
            x = Math.random() * (canvas.width - 60) + 30;
            y = Math.random() * (canvas.height - 60) + 30;
            
            // Check overlap with the goal
            if (checkOverlap(x, y, 30, goal.x, goal.y, goal.size)) {
                continue; // Skip this position if it overlaps with the goal
            }

            // Check overlap with existing distractions
            validPosition = true;
            for (let j = 0; j < distractions.length; j++) {
                if (checkOverlap(x, y, 30, distractions[j].x, distractions[j].y, distractions[j].size)) {
                    validPosition = false;
                    break; // Skip this position if it overlaps with any distraction
                }
            }
        }

        // Now that we have a valid position, create the distraction
        const type = types[Math.floor(Math.random() * types.length)];

        distractions.push({
            x: x,
            y: y,
            size: 30,
            visible: false,
            active: true,
            ...type
        });
    }
}

let gender;
// Gender selection event listeners
document.getElementById("maleButton").addEventListener("click", () => {
    console.log("clicked")
    gameState.wifeStatus = "Happy"; // Default for male
    document.getElementById("wifeStat").textContent = "Wife";
    gender = "male";
    const genderSection = document.getElementById("genderSection");
    genderSection.style.display = "none"
    document.getElementById("startGameButton").style.display = "block"; // Show start game button
});

document.getElementById("femaleButton").addEventListener("click", () => {
    gameState.wifeStatus = "Happy"; // Default for female
    document.getElementById("wifeStatus").innerHTML = `👨 Husband: <span id="wifeStat">Happy</span>`; // Update the stat text
    document.getElementById("startGameButton").style.display = "block"; // Show start game button
    gender = "female";
    const genderSection = document.getElementById("genderSection");
    genderSection.style.display = "none"
});

// Start game event listener
document.getElementById("startGameButton").addEventListener("click", () => {
    messageBox.textContent = "Use the arrow keys to move.";
    messageBox.style.display = "block";
    gameState.gameStarted = true;
    initializeDistractions(); // Initialize distractions
    initializeGoal(); // Initialize goal with random position
    if (gender === "female") {
        distractions.forEach(distraction => {
            if (distraction.type === "woman") {
                distraction.message = "He's charming, no one will know..."; // Change message
            }
        });
    }
    document.getElementById("menu").style.display = "none"; // Hide gender selection
});

// Key controls
const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false
};

window.addEventListener('keydown', (e) => {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = true;
        if (!gameState.gameStarted) {
            gameState.gameStarted = true;
            initializeDistractions();
        }
    }
});

window.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = false;
    }
});

// Draw game elements (player, distractions, etc.)
function drawShape(type, x, y, size) {
    ctx.fillStyle = distractionColors[type] || "#FFFFFF";
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2;

    switch (type) {
        case "car":
            // Draw the car body (rectangle with white border)
            ctx.beginPath();
            ctx.rect(x - size / 2, y - size / 4, size, size / 2); // Main body of the car
            ctx.fillStyle = "#FF4444"; // Car body color (blue)
            ctx.fill();
            ctx.strokeStyle = "#FFFFFF"; // White border
            ctx.lineWidth = 4; // Thicker border for visibility
            ctx.stroke();

            // Draw the roof of the car (smaller rectangle)
            ctx.beginPath();
            ctx.rect(x - size / 4, y - size / 2, size / 2, size / 4); // Roof of the car
            ctx.fillStyle = "#FF4444"; // Same blue color
            ctx.fill();
            ctx.strokeStyle = "#FFFFFF"; // White border for roof
            ctx.lineWidth = 2; // Standard border thickness
            ctx.stroke();

            // Draw wheels (circles)
            ctx.beginPath();
            ctx.arc(x - size / 4, y + size / 4, size / 8, 0, Math.PI * 2); // Left wheel
            ctx.arc(x + size / 4, y + size / 4, size / 8, 0, Math.PI * 2); // Right wheel
            ctx.fillStyle = "#000000"; // Black wheels
            ctx.fill();
            ctx.strokeStyle = "#FFFFFF"; // White border for wheels
            ctx.lineWidth = 2; // Thinner border for wheels
            ctx.stroke();

            break;


        case "alcohol":
            ctx.beginPath();
            ctx.moveTo(x - size / 4, y - size / 2);
            ctx.lineTo(x + size / 4, y - size / 2);
            ctx.lineTo(x + size / 3, y + size / 2);
            ctx.lineTo(x - size / 3, y + size / 2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            break;

        case "woman":
            ctx.beginPath();
            ctx.moveTo(x, y + size / 4);
            ctx.bezierCurveTo(x - size / 2, y - size / 2, x - size / 2, y + size / 2, x, y + size / 4);
            ctx.bezierCurveTo(x + size / 2, y + size / 2, x + size / 2, y - size / 2, x, y + size / 4);
            ctx.fill();
            ctx.stroke();
            break;

        case "work":
            ctx.fillRect(x - size / 2, y - size / 3, size, size * 2 / 3);
            ctx.strokeRect(x - size / 2, y - size / 3, size, size * 2 / 3);
            ctx.fillRect(x - size / 4, y - size / 2, size / 2, size / 6);
            ctx.strokeRect(x - size / 4, y - size / 2, size / 2, size / 6);
            break;

        case "social":
            ctx.beginPath();
            // Phone body with #4444FF color and sharp corners
            ctx.rect(x - size / 3, y - size / 2, size * 2 / 3, size); // Sharp corners for the phone body
            ctx.fillStyle = "#4444FF"; // Color for the phone body (blue)
            ctx.fill();
            ctx.strokeStyle = "#FFFFFF"; // White outline for the phone
            ctx.lineWidth = 4; // Thicker border to make sure it's visible
            ctx.stroke();

            // Screen inside the phone (white screen)
            ctx.beginPath();
            ctx.rect(x - size / 3 + 10, y - size / 2 + 10, size * 2 / 3 - 20, size - 20); // Smaller screen with sharp corners
            ctx.fillStyle = "#FFFFFF"; // White color for the screen
            ctx.fill();
            ctx.strokeStyle = "#FFFFFF"; // White outline for the screen
            ctx.lineWidth = 2; // Standard border thickness for the screen
            ctx.stroke();

            break;

        default:
            ctx.beginPath();
            ctx.arc(x, y, size / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
    }
}

// Main game loop
function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw revealed path
    ctx.fillStyle = "rgba(255, 255, 150, 0.1)";
    revealedPath.forEach(pos => {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 30, 0, Math.PI * 2);
        ctx.fill();
    });

    // Draw light effect
    const gradient = ctx.createRadialGradient(light.x, light.y, 10, light.x, light.y, 150);
    gradient.addColorStop(0, "rgba(255, 255, 150, 0.3)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0.95)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw player
    ctx.fillStyle = "#4488FF";
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (gameState.health < 10) {
        gameState.gameOver = true;
        messageBox.textContent = "Game Over❌ You are six feet under!⚰️ You will never see the promised land🌌";
        messageBox.style.display = "block";
        setTimeout(() => {
            messageBox.style.display = "none";
            document.getElementById("restartPrompt").style.display = "block";
        }, 5000);
    }

    if (gameState.time < 10 && gameState.wifeStatus === "Left" && gameState.childrenStatus === "Troubled") {
        gameState.gameOver = true;
        messageBox.textContent = "Game Over❌ You wasted your time on useless things, you cheated and you neglected your children. You will never reach your destination📍";
        messageBox.style.display = "block";
        setTimeout(() => {
            messageBox.style.display = "none";
            document.getElementById("restartPrompt").style.display = "block";
        }, 5000);
    } else if (gameState.time < 10 && gameState.wifeStatus === "Left" && gameState.childrenStatus !== "Troubled") {
        gameState.gameOver = true;
        messageBox.textContent = "Game Over❌ You wasted your time on useless things, and you cheated.You will never reach your destination📍";
        messageBox.style.display = "block";
        setTimeout(() => {
            messageBox.style.display = "none";
            document.getElementById("restartPrompt").style.display = "block";
        }, 5000);
    } else if (gameState.time < 10 && gameState.wifeStatus !== "Left" && gameState.childrenStatus === "Troubled") {
        gameState.gameOver = true;
        messageBox.textContent = "Game Over❌ You wasted your time on useless things, and you neglected your children. You will never reach your destination📍";
        messageBox.style.display = "block";
        setTimeout(() => {
            messageBox.style.display = "none";
            document.getElementById("restartPrompt").style.display = "block";
        }, 5000);
    } else if (gameState.time < 10 && gameState.wifeStatus !== "Left" && gameState.childrenStatus !== "Troubled") {
        gameState.gameOver = true;
        messageBox.textContent = "Game Over❌ You wasted your time on useless things. You are six feet under!⚰️";
        messageBox.style.display = "block";
        setTimeout(() => {
            messageBox.style.display = "none";
            document.getElementById("restartPrompt").style.display = "block";
        }, 5000);
    }


    // Check goal collision
    if (Math.hypot(player.x - goal.x, player.y - goal.y) < player.size) {
        gameState.gameOver = true;
        let finalMessage = "Congratulations! You've reached the light!\n";
        let losses = [];

        if (gameState.health < 100) losses.push("Lost health");
        if (gameState.time < 100) losses.push("Lost time on meaningless things");
        if (gameState.wifeStatus === "Left") gender === "male" ? losses.push("Lost your wife") : losses.push("Lost your husband");
        if (gameState.childrenStatus === "Troubled") losses.push("Your children are troubled");

        if (losses.length > 0) {
            finalMessage += "But on the way, you:\n" + losses.join(", ") + ".";
        } else {
            finalMessage += "You reached the promised land without losing anything!";
        }
        messageBox.textContent = finalMessage;
        messageBox.style.display = "block";
        setTimeout(() => {
            messageBox.style.display = "none";
            document.getElementById("restartPrompt").style.display = "block";
        }, 5000);

    }

    // Draw distractions
    let activeDistraction = null;
    distractions.forEach(distraction => {
        if (!distraction.visible && Math.hypot(light.x - distraction.x, light.y - distraction.y) < 100) {
            distraction.visible = true;
            messageBox.textContent = distraction.message;
            messageBox.style.display = "block";
            setTimeout(() => {
                messageBox.style.display = "none";
            }, 3000);
        }

        if (distraction.visible && distraction.active) {
            drawShape(distraction.type, distraction.x, distraction.y, distraction.size);

            if (Math.hypot(player.x - distraction.x, player.y - distraction.y) < player.size) {
                activeDistraction = distraction;

                if (distraction.active) {
                    if (distraction.type === "car") {
                        gameState.time = Math.max(0, gameState.time - 20); // Deduct time for the car distraction
                    }
                    if (distraction.type === "alcohol" || distraction.type === "social") {
                        gameState.health = Math.max(0, gameState.health - 20); // Deduct health for alcohol and social media distractions
                    }
                    if (distraction.type === "work") {
                        gameState.time = Math.max(0, gameState.time - 20); // Deduct time for work distraction
                        gameState.childrenStatus = "Troubled"; // Children are troubled
                    }
                    if (distraction.type === "woman") {
                        gameState.time = Math.max(0, gameState.time - 20); // Deduct time for the woman distraction
                        gameState.wifeStatus = "Left"; // Wife leaves
                    }

                    distraction.active = false;
                }
            }
        }
    });

    // Check if the goal should be revealed ONLY when the light gets close to it
    if (!goal.visible && Math.hypot(light.x - goal.x, light.y - goal.y) < 100) {
        goal.visible = true; // Reveal the goal
    }

    // Draw the goal ONLY if it is visible
    if (goal.visible) {
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#FFFF00";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(goal.x, goal.y, goal.size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    // Update stats
    document.getElementById("healthStat").textContent = Math.max(0, Math.round(gameState.health));
    document.getElementById("timeStat").textContent = Math.max(0, Math.round(gameState.time));
    document.getElementById("wifeStat").textContent = gameState.wifeStatus;
    document.getElementById("childrenStat").textContent = gameState.childrenStatus;

};

// Detect mobile devices
const isMobile = window.innerWidth <= 768 || 'ontouchstart' in window;
// Touch controls: Movement zones

// Initialize touch zones for continuous movement
const touchZones = {
    up: { x: canvas.width / 2 - 40, y: canvas.height - 120, width: 80, height: 60 },
    down: { x: canvas.width / 2 - 40, y: canvas.height - 60, width: 80, height: 60 },
    left: { x: canvas.width / 2 - 120, y: canvas.height - 60, width: 60, height: 60 },
    right: { x: canvas.width / 2 + 60, y: canvas.height - 60, width: 60, height: 60 }
};

// Store the initial positions of the player and light when dragging starts
let dragStart = { x: 0, y: 0 };

// Handle touchstart: Store the starting touch position
canvas.addEventListener('touchstart', (e) => {
    const touchX = e.touches[0].clientX;
    const touchY = e.touches[0].clientY;

    // Store the initial touch position when dragging starts
    dragStart = { x: touchX, y: touchY };

    dragging = true;  // Start dragging
});

// Handle touchmove: Update player and light position while dragging
canvas.addEventListener('touchmove', (e) => {
    if (!dragging) return;  // If not dragging, do nothing

    const touchX = e.touches[0].clientX;
    const touchY = e.touches[0].clientY;

    // Calculate the movement difference (delta)
    const deltaX = touchX - dragStart.x;
    const deltaY = touchY - dragStart.y;

    // Update player and light position based on the delta
    player.x += deltaX;
    player.y += deltaY;
    light.x += deltaX;
    light.y += deltaY;

    // Optionally, constrain player and light within canvas bounds
    player.x = Math.max(player.size / 2, Math.min(canvas.width - player.size / 2, player.x));
    player.y = Math.max(player.size / 2, Math.min(canvas.height - player.size / 2, player.y));

    light.x = Math.max(light.size / 2, Math.min(canvas.width - light.size / 2, light.x));
    light.y = Math.max(light.size / 2, Math.min(canvas.height - light.size / 2, light.y));

    // Update the dragStart position to the current touch position
    dragStart = { x: touchX, y: touchY };
});


// For mouse (drag)
canvas.addEventListener('mousedown', (e) => {
    const mouseX = e.clientX;
    const mouseY = e.clientY;

    // Store the initial mouse position when dragging starts
    dragStart = { x: mouseX, y: mouseY };
    dragging = true;  // Start dragging
});

// For mousemove (mouse)
canvas.addEventListener('mousemove', (e) => {
    if (!dragging) return;  // If not dragging, do nothing

    const mouseX = e.clientX;
    const mouseY = e.clientY;

    // Calculate the movement difference (delta)
    const deltaX = mouseX - dragStart.x;
    const deltaY = mouseY - dragStart.y;

    // Update player and light position based on the delta
    player.x += deltaX;
    player.y += deltaY;
    light.x += deltaX;
    light.y += deltaY;

    // Optionally, constrain player and light within canvas bounds
    player.x = Math.max(player.size / 2, Math.min(canvas.width - player.size / 2, player.x));
    player.y = Math.max(player.size / 2, Math.min(canvas.height - player.size / 2, player.y));

    light.x = Math.max(light.size / 2, Math.min(canvas.width - light.size / 2, light.x));
    light.y = Math.max(light.size / 2, Math.min(canvas.height - light.size / 2, light.y));

    // Update the dragStart position to the current mouse position
    dragStart = { x: mouseX, y: mouseY };
});

let dragging;
// For mouseup (mouse)
canvas.addEventListener('mouseup', () => {
    dragging = false;  // Stop dragging when mouse is released
});

canvas.addEventListener('touchend', () => {
    dragging = false;  // Stop dragging when mouse is released
});


// Update player movement based on touch controls
function updatePlayer() {
    if (keys.ArrowUp) player.y -= player.speed;
    if (keys.ArrowDown) player.y += player.speed;
    if (keys.ArrowLeft) player.x -= player.speed;
    if (keys.ArrowRight) player.x += player.speed;

    player.x = Math.max(player.size / 2, Math.min(canvas.width - player.size / 2, player.x));
    player.y = Math.max(player.size / 2, Math.min(canvas.height - player.size / 2, player.y));

    light.x += (player.x - light.x) * 0.1;
    light.y += (player.y - light.y - 50) * 0.1;

    revealedPath.push({ x: light.x, y: light.y });
    if (revealedPath.length > 50) revealedPath.shift();
}

// Main game loop
function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!gameState.gameOver) {
        updatePlayer();
        drawGame();
    } else {
        showGameOverMessage();
    }
    requestAnimationFrame(gameLoop);
}

gameLoop();

function showGameOverMessage() {
    // Show the game over message immediately
    messageBox.style.display = "block";

    // Hide the message after 5 seconds and show the restart prompt
    setTimeout(() => {
        messageBox.style.display = "none";
        document.getElementById("restartPrompt").style.display = "block";
    }, 5000);
}

let restartTimeout; // Store timeout ID to clear it if needed

// Function to restart the game
function restartGame() {
    window.location.reload();
}

// Set up the restart button event listener
document.getElementById("restartButton").addEventListener("click", restartGame);