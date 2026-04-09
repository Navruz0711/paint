// Global variables
const canvas = document.querySelector("canvas");
const toolBtns = document.querySelectorAll(".tool");
const fillColor = document.querySelector("#fill-color");
const sizeSlider = document.querySelector("#size-slider");
const colorBtns = document.querySelectorAll(".colors .option");
const colorPicker = document.querySelector("#color-picker");
const clearCanvasBtn = document.querySelector(".clear-canvas");
const saveImgBtn = document.querySelector(".save-img");

// Variables
let ctx = canvas.getContext("2d");
let isDrawing = false;
let brushWidth = 5;
let selectedTool = "brush";
let selectedColor = "#000";
let prevMouseX;
let prevMouseY;
let snapshot;

// Set canvas width and height
window.addEventListener("load", () => {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
});

// Resize canvas when window resizes (keeps proportions on rotate)
window.addEventListener("resize", () => {
  // Save current drawing
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  ctx.putImageData(imgData, 0, 0);
});

/* ─────────────────────────────────────────
   Helpers: unify Mouse & Touch coordinates
───────────────────────────────────────── */
const getPos = (e) => {
  const rect = canvas.getBoundingClientRect();
  // Touch event
  if (e.touches && e.touches.length > 0) {
    return {
      offsetX: e.touches[0].clientX - rect.left,
      offsetY: e.touches[0].clientY - rect.top,
    };
  }
  // Mouse event
  return {
    offsetX: e.offsetX,
    offsetY: e.offsetY,
  };
};

/* ─────────────────────────────────────────
   Drawing functions
───────────────────────────────────────── */
const startDraw = (e) => {
  e.preventDefault(); // prevent scroll on touch
  isDrawing = true;
  const { offsetX, offsetY } = getPos(e);
  prevMouseX = offsetX;
  prevMouseY = offsetY;
  ctx.beginPath();
  ctx.lineWidth = brushWidth;
  ctx.strokeStyle = selectedColor;
  ctx.fillStyle = selectedColor;
  snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
};

const drawRectangle = ({ offsetX, offsetY }) => {
  fillColor.checked
    ? ctx.fillRect(offsetX, offsetY, prevMouseX - offsetX, prevMouseY - offsetY)
    : ctx.strokeRect(offsetX, offsetY, prevMouseX - offsetX, prevMouseY - offsetY);
};

const drawCircle = ({ offsetX, offsetY }) => {
  ctx.beginPath();
  const radius = Math.sqrt(
    Math.pow(prevMouseX - offsetX, 2) + Math.pow(prevMouseY - offsetY, 2)
  );
  ctx.arc(prevMouseX, prevMouseY, radius, 0, 2 * Math.PI);
  fillColor.checked ? ctx.fill() : ctx.stroke();
};

const drawTriangle = ({ offsetX, offsetY }) => {
  ctx.beginPath();
  ctx.moveTo(prevMouseX, prevMouseY);
  ctx.lineTo(offsetX, offsetY);
  ctx.lineTo(prevMouseX * 2 - offsetX, offsetY);
  ctx.closePath();
  fillColor.checked ? ctx.fill() : ctx.stroke();
};

const drawing = (e) => {
  if (!isDrawing) return;
  e.preventDefault(); // prevent scroll while drawing
  ctx.putImageData(snapshot, 0, 0);
  const pos = getPos(e);

  switch (selectedTool) {
    case "brush":
      ctx.strokeStyle = selectedColor;
      ctx.lineTo(pos.offsetX, pos.offsetY);
      ctx.stroke();
      break;
    case "rectangle":
      drawRectangle(pos);
      break;
    case "circle":
      drawCircle(pos);
      break;
    case "triangle":
      drawTriangle(pos);
      break;
    case "eraser":
      ctx.strokeStyle = "#fff";
      ctx.lineTo(pos.offsetX, pos.offsetY);
      ctx.stroke();
      break;
    default:
      break;
  }
};

const stopDraw = (e) => {
  if (e) e.preventDefault();
  isDrawing = false;
};

/* ─────────────────────────────────────────
   Canvas event listeners  (Mouse + Touch)
───────────────────────────────────────── */
// Mouse
canvas.addEventListener("mousedown", startDraw);
canvas.addEventListener("mousemove", drawing);
canvas.addEventListener("mouseup", stopDraw);
canvas.addEventListener("mouseleave", stopDraw);

// Touch — { passive: false } needed so preventDefault() works
canvas.addEventListener("touchstart", startDraw, { passive: false });
canvas.addEventListener("touchmove", drawing, { passive: false });
canvas.addEventListener("touchend", stopDraw, { passive: false });
canvas.addEventListener("touchcancel", stopDraw, { passive: false });

/* ─────────────────────────────────────────
   Tool buttons
───────────────────────────────────────── */
toolBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector(".options .active").classList.remove("active");
    btn.classList.add("active");
    selectedTool = btn.id;
  });
});

// Brush size
sizeSlider.addEventListener("input", () => (brushWidth = sizeSlider.value));

// Color buttons
colorBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector(".options .selected").classList.remove("selected");
    btn.classList.add("selected");
    selectedColor = window.getComputedStyle(btn).getPropertyValue("background-color");
  });
});

// Color picker
colorPicker.addEventListener("change", () => {
  colorPicker.parentElement.style.background = colorPicker.value;
  colorPicker.parentElement.click();
});

// Clear canvas
clearCanvasBtn.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
});

// Save image
saveImgBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = `Navruz-paint-${Date.now()}.jpg`;
  link.href = canvas.toDataURL();
  link.click();
});
