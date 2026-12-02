<script lang="ts">
	import { onMount } from 'svelte';

	import vertexSource from '$shaders/sdf.vert';
	import fragmentSource from '$shaders/sdf-iterations.frag';

	let canvas = $state<HTMLCanvasElement>();

	const targetFrameTime = 1 / 60;
	const frameTimeTolerance = 0.002; // rAF intervals jitter around 16.7 ms
	const mouseFollowSpeed = 3;

	function compileShader(gl: WebGL2RenderingContext, type: number, source: string) {
		const shader = gl.createShader(type);
		if (!shader) return null;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
			console.warn('Hero shader failed to compile:', gl.getShaderInfoLog(shader));
			gl.deleteShader(shader);
			return null;
		}
		return shader;
	}

	function createProgram(gl: WebGL2RenderingContext) {
		const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
		const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
		const program = gl.createProgram();
		if (!vertex || !fragment || !program) return null;

		gl.attachShader(program, vertex);
		gl.attachShader(program, fragment);
		gl.linkProgram(program);
		gl.deleteShader(vertex);
		gl.deleteShader(fragment);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
			console.warn('Hero shader failed to link:', gl.getProgramInfoLog(program));
			gl.deleteProgram(program);
			return null;
		}
		return program;
	}

	onMount(() => {
		if (!canvas) return;
		const el = canvas;

		// The background is decorative: without WebGL2 the hero simply has no animation.
		const gl = el.getContext('webgl2');
		if (!gl) return;

		const program = createProgram(gl);
		if (!program) return;

		// One triangle that covers the whole viewport
		const vao = gl.createVertexArray();
		const buffer = gl.createBuffer();
		gl.bindVertexArray(vao);
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
		const positionLocation = gl.getAttribLocation(program, 'position');
		gl.enableVertexAttribArray(positionLocation);
		gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
		gl.bindVertexArray(null);

		const uTime = gl.getUniformLocation(program, 'uTime');
		const uResolution = gl.getUniformLocation(program, 'uResolution');
		const uMouse = gl.getUniformLocation(program, 'uMouse');

		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const mouse = { x: 0, y: 0 };
		const attraction = { x: 0, y: 0 };
		let time = 0;
		let visible = false;
		let frame = 0;
		let lastTimestamp = 0;
		let accumulated = 0;

		function resize() {
			const width = el.clientWidth;
			const height = el.clientHeight;
			if (width === 0 || height === 0) return;
			if (el.width !== width || el.height !== height) {
				el.width = width;
				el.height = height;
			}
		}

		function draw() {
			if (!gl) return;
			gl.viewport(0, 0, el.width, el.height);
			gl.clearColor(0, 0, 0, 0);
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.useProgram(program);
			gl.bindVertexArray(vao);
			gl.uniform1f(uTime, time);
			gl.uniform2f(uResolution, el.width, el.height);
			gl.uniform2f(uMouse, attraction.x, attraction.y);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		}

		function tick(timestamp: number) {
			frame = requestAnimationFrame(tick);

			accumulated += (timestamp - lastTimestamp) / 1000;
			lastTimestamp = timestamp;
			if (accumulated < targetFrameTime - frameTimeTolerance) return; // fps cap

			const deltaTime = Math.min(accumulated, 0.1); // Avoid too large deltas
			accumulated = 0;

			const t = Math.min(mouseFollowSpeed * deltaTime, 1);
			attraction.x += (mouse.x - attraction.x) * t;
			attraction.y += (mouse.y - attraction.y) * t;
			time += deltaTime;

			draw();
		}

		function start() {
			if (frame) return;
			lastTimestamp = performance.now();
			accumulated = 0;
			frame = requestAnimationFrame(tick);
		}

		function stop() {
			cancelAnimationFrame(frame);
			frame = 0;
		}

		// Only render while the hero is on screen. This also covers mobile, where the
		// canvas is hidden with display: none and never intersects.
		const intersection = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			if (!visible) return stop();

			resize();
			if (reducedMotion) draw();
			else start();
		});
		intersection.observe(el);

		const resizeObserver = new ResizeObserver(() => {
			resize();
			if (visible) draw();
		});
		resizeObserver.observe(el);

		const onMouseMove = (event: MouseEvent) => {
			const rect = el.getBoundingClientRect();
			const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
			const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
			mouse.x = Math.min(Math.max(x, -1), 1);
			mouse.y = Math.min(Math.max(y, -1), 1);
		};
		if (!reducedMotion) window.addEventListener('mousemove', onMouseMove);

		return () => {
			stop();
			intersection.disconnect();
			resizeObserver.disconnect();
			window.removeEventListener('mousemove', onMouseMove);
			gl.deleteBuffer(buffer);
			gl.deleteVertexArray(vao);
			gl.deleteProgram(program);
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
