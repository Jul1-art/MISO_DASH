export function randomFrom(seed) {
  let value = seed;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function rect(context, color, left, top, width, height) {
  context.fillStyle = color;
  context.fillRect(Math.round(left), Math.round(top), Math.round(width), Math.round(height));
}

export function layer(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d');
}

export function glow(context, center, middle, size, color) {
  const light = context.createRadialGradient(center, middle, 0, center, middle, size);
  light.addColorStop(0, color);
  light.addColorStop(1, color.slice(0, 7) + '00');
  rect(context, light, center - size, middle - size, size * 2, size * 2);
}

export function glint(context, left, top, size, color) {
  context.fillStyle = color;
  context.fillRect(left - size, top, size * 2 + 1, 1);
  context.fillRect(left, top - size - 1, 1, size * 2 + 3);
  if (size > 2) context.fillRect(left - 1, top - 1, 3, 3);
}

export function wrap(value, span) {
  return (value % span + span) % span;
}

export function scroll(context, canvas, distance) {
  const shift = wrap(Math.round(distance), canvas.width);
  context.drawImage(canvas, -shift, 0);
  if (shift) context.drawImage(canvas, canvas.width - shift, 0);
}
