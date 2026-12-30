// The browser host: it loads the WebAssembly game, sends it keys and time, and draws the
// rectangles that it returns. The rules and the drawing live in the .blood files.

const STRIDE = 12 // f32 values per rectangle; see STRIDE in web.blood
const BUTTONS = { ArrowLeft: 0, ArrowRight: 1, Space: 2, Enter: 2, KeyP: 3 }

const VERTEX = `#version 300 es
layout(location = 0) in vec4 rect;
layout(location = 1) in vec4 top;
layout(location = 2) in vec4 bottom;
uniform vec2 size;
out vec4 ink;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec2 at = mix(rect.xy, rect.zw, corner) / size;
  gl_Position = vec4(at.x * 2.0 - 1.0, 1.0 - at.y * 2.0, 0.0, 1.0);
  ink = mix(top, bottom, corner.y);
}`

const FRAGMENT = `#version 300 es
precision highp float;
in vec4 ink;
out vec4 color;
void main() { color = vec4(ink.rgb * ink.a, ink.a); }`

function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false })
  if (!gl) throw new Error('This game needs a browser with WebGL 2.')
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, STRIDE * 4, i * 16)
    gl.vertexAttribDivisor(i, 1)
  }
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const size = gl.getUniformLocation(program, 'size')
  return (rects, count, width, height) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(size, width, height)
    gl.bufferData(gl.ARRAY_BUFFER, rects, gl.DYNAMIC_DRAW)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count)
  }
}

async function start() {
  const canvas = document.getElementById('game')
  const render = createRenderer(canvas)
  const response = await fetch('bloody_invaders.wasm')
  if (!response.ok) throw new Error(`The game did not load (HTTP ${response.status}).`)
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), {})
  const game = instance.exports
  game.__wasm_call_ctors?.()
  const page = game.invaders_open(BigInt(Date.now()))
  if (page === 0n) throw new Error('The game did not start.')

  let buffer = 0
  let capacity = 0
  let last = performance.now()

  const frame = (now) => {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const density = window.devicePixelRatio || 1
    const w = Math.max(1, Math.round(width * density))
    const h = Math.max(1, Math.round(height * density))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const count = game.invaders_frame(page, Math.max(0, now - last) / 1000, width, height) >>> 0
    last = now
    if (count > capacity) {
      if (buffer) game.blood_free(buffer, capacity * STRIDE * 4)
      capacity = count * 2
      buffer = game.blood_alloc(capacity * STRIDE * 4, 16) >>> 0
      if (!buffer) throw new Error('The game ran out of memory.')
    }
    const read = game.invaders_read(page, buffer, count * STRIDE) >>> 0
    // Make the view after the calls: they can grow the memory, which detaches older views.
    render(new Float32Array(game.memory.buffer, buffer, read * STRIDE), read, width, height)
    requestAnimationFrame(frame)
  }

  const key = (event, down) => {
    const button = BUTTONS[event.code]
    if (button === undefined || event.metaKey || event.ctrlKey || event.altKey) return
    event.preventDefault()
    if (!event.repeat) game.invaders_key(page, button, down ? 1 : 0)
  }
  window.addEventListener('keydown', (event) => key(event, true))
  window.addEventListener('keyup', (event) => key(event, false))
  window.addEventListener('blur', () => game.invaders_blur(page))

  document.getElementById('message').hidden = true
  requestAnimationFrame(frame)
}

start().catch((error) => {
  console.error(error)
  document.getElementById('message').textContent = error.message
})
