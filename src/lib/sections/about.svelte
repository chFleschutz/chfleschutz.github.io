<div class="about">
	<div class="about-text">
		<h1 class="text-gradient">About me</h1>
		<p>
			I'm a software engineer working in simulation, with a Master's degree in <strong
				>Game Engineering and Visual Computing</strong
			> from the University of Applied Sciences Kempten.
		</p>
		<p>
			My areas of interest are C++ programming, game development and computer graphics, with a
			particular focus on real-time rendering. This led me to develop my own Vulkan-based game
			engine and gain experience with Unreal Engine.
		</p>
		<p>My Master's thesis covered <strong>GPU-Driven Rendering with Mesh Shaders</strong>.</p>
	</div>
	<img class="about-image" src="/images/about/portrait.webp" alt="" />
</div>

<style>
	.about {
		display: grid;
		grid-template-columns: 1fr 1fr;
		align-items: center;
		gap: 5%;
		margin: 2rem auto;
	}

	.about-text {
		max-width: 500px;
		justify-self: right;
		text-align: left;
		padding-bottom: 1rem;
	}

	.about-text h1 {
		margin-bottom: 2rem;
	}

	.about-image {
		max-width: 500px;
		width: 100%;
		aspect-ratio: 1;
		object-fit: cover;
		object-position: top;
	}

	@media (max-width: 768px) {
		.about {
			grid-template-columns: 1fr;
			gap: 2rem;
			margin: 2rem auto;
		}

		.about-text {
			justify-self: center;
		}

		.about-image {
			max-width: 250px;
			justify-self: center;
		}
	}
</style>
