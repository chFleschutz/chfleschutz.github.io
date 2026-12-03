<script lang="ts" module>
	export interface RenderStats {
		/** Frames per second, 0 while paused (reduced motion) */
		fps: number;
		/** Size of the render target in pixels */
		width: number;
		height: number;
		/** Render resolution relative to the canvas size on screen */
		scale: number;
	}
</script>

<script lang="ts">
	import { onMount } from 'svelte';

	import vertexSource from '$shaders/sdf.vert';
	import fragmentSource from '$shaders/hero.frag';

	interface Props {
		/** Render pass to show, see uMode in hero.frag */
		mode?: number;
		/** Set once WebGL2 is up and the shader compiled */
		supported?: boolean;
		/** Live numbers for the debug panel, updated twice a second */
		stats?: RenderStats;
	}

	let {
		mode = 0,
		supported = $bindable(false),
		stats = $bindable({ fps: 0, width: 0, height: 0, scale: 1 })
	}: Props = $props();

	let canvas = $state<HTMLCanvasElement>();
	let redraw: (() => void) | undefined;

	const targetFrameTime = 1 / 60;
	const frameTimeTolerance = 0.002; // rAF intervals jitter around 16.7 ms
	const mouseFollowSpeed = 3;

	// Mobile renders at half resolution. If frames still take too long, the resolution drops
	// further in steps, down to minQuality.
	const mobileScale = 0.5;
	const minQuality = 0.5;
	const slowFrameTime = 1 / 45;
	const qualitySampleFrames = 90;
	const qualityWarmupFrames = 30;
	const statsInterval = 0.5; // seconds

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

	$effect(() => {
		void mode; // Redraw when the render pass changes, also when paused for reduced motion
		redraw?.();
	});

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
		const uMode = gl.getUniformLocation(program, 'uMode');

		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const mobile = window.matchMedia('(max-width: 768px)');
		const mouse = { x: 0, y: 0 };
		const attraction = { x: 0, y: 0 };
		let hasPointer = false;
		let time = 0;
		let visible = false;
		let frame = 0;
		let lastTimestamp = 0;
		let accumulated = 0;
		let quality = 1;
		let sampleFrames = 0;
		let sampleTime = 0;
		let statsFrames = 0;
		let statsTime = 0;

		function resize() {
			const scale = (mobile.matches ? mobileScale : 1) * quality;
			const width = Math.round(el.clientWidth * scale);
			const height = Math.round(el.clientHeight * scale);
			if (width === 0 || height === 0) return;
			if (el.width !== width || el.height !== height) {
				el.width = width;
				el.height = height;
			}
			stats = { ...stats, width, height, scale };
		}

		function updateStats(deltaTime: number) {
			statsFrames++;
			statsTime += deltaTime;
			if (statsTime < statsInterval) return;
			stats = { ...stats, fps: Math.round(statsFrames / statsTime) };
			statsFrames = 0;
			statsTime = 0;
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
			gl.uniform1i(uMode, mode);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		}

		function adaptQuality(deltaTime: number) {
			if (quality <= minQuality) return;
			// A throttled or backgrounded page says nothing about the GPU, so start over
			if (document.hidden || deltaTime >= 0.1) {
				sampleFrames = 0;
				sampleTime = 0;
				return;
			}
			sampleFrames++;
			if (sampleFrames <= qualityWarmupFrames) return; // Skip shader warm-up
			sampleTime += deltaTime;
			if (sampleFrames < qualityWarmupFrames + qualitySampleFrames) return;

			if (sampleTime / qualitySampleFrames > slowFrameTime) {
				quality = Math.max(quality - 0.25, minQuality);
				resize();
			}
			sampleFrames = 0;
			sampleTime = 0;
		}

		function tick(timestamp: number) {
			frame = requestAnimationFrame(tick);

			accumulated += (timestamp - lastTimestamp) / 1000;
			lastTimestamp = timestamp;
			if (accumulated < targetFrameTime - frameTimeTolerance) return; // fps cap

			const deltaTime = Math.min(accumulated, 0.1); // Avoid too large deltas
			accumulated = 0;
			time += deltaTime;

			// Without a mouse (touch screens) the attracted sphere drifts on its own
			if (!hasPointer) {
				mouse.x = 0.55 * Math.sin(time * 0.4);
				mouse.y = 0.35 * Math.sin(time * 0.57);
			}

			const t = Math.min(mouseFollowSpeed * deltaTime, 1);
			attraction.x += (mouse.x - attraction.x) * t;
			attraction.y += (mouse.y - attraction.y) * t;

			draw();
			adaptQuality(deltaTime);
			updateStats(deltaTime);
		}

		function start() {
			if (frame) return;
			lastTimestamp = performance.now();
			accumulated = 0;
			sampleFrames = 0;
			sampleTime = 0;
			frame = requestAnimationFrame(tick);
		}

		function stop() {
			cancelAnimationFrame(frame);
			frame = 0;
			statsFrames = 0;
			statsTime = 0;
		}

		redraw = () => {
			if (visible) draw();
		};

		// Only render while the hero is on screen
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
			hasPointer = true;
			const rect = el.getBoundingClientRect();
			const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
			const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
			mouse.x = Math.min(Math.max(x, -1), 1);
			mouse.y = Math.min(Math.max(y, -1), 1);
		};
		if (!reducedMotion) window.addEventListener('mousemove', onMouseMove);

		supported = true;

		return () => {
			stop();
			redraw = undefined;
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
