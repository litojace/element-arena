/**
 * Phaser writes each batch over the start of one vertex buffer, about ninety
 * times a frame in a 2v2, while the chip may still be reading the batch
 * before. Some phones' drivers then copy or wait. With this on, each batch
 * gets fresh memory instead: the same picture, another way to send it.
 */
export function freshBuffers(gl: WebGLRenderingContext) {
  const target = gl.ARRAY_BUFFER,
    sub = gl.bufferSubData,
    bind = gl.bindBuffer;
  /** The full size of each buffer that now only holds its last batch. */
  const short = new Map<WebGLBuffer, number>();
  let bound: WebGLBuffer | null = gl.getParameter(gl.ARRAY_BUFFER_BINDING),
    on = false;
  gl.bindBuffer = function (to: number, buffer: WebGLBuffer | null) {
    if (to === target) bound = buffer;
    bind.call(gl, to, buffer);
  };
  const patched = function (to: number, at: number, data: ArrayBufferView) {
    if (to === target && bound) {
      if (on && at === 0) {
        if (!short.has(bound))
          short.set(bound, gl.getBufferParameter(target, gl.BUFFER_SIZE));
        gl.bufferData(target, data, gl.STREAM_DRAW);
        return;
      }
      const full = short.get(bound);
      if (full !== undefined) {
        // Room for a whole batch again.
        gl.bufferData(target, full, gl.DYNAMIC_DRAW);
        short.delete(bound);
      }
    }
    sub.call(gl, to, at, data);
  };
  gl.bufferSubData = patched as typeof gl.bufferSubData;
  return (next: boolean) => {
    on = next;
  };
}
