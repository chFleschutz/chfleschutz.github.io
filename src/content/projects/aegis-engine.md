---
title: Aegis Engine
description: A Vulkan render engine written in C++ with PBR, a framegraph for multipass rendering and ECS scene management.
coverImage: /images/aegis/helmets.webp
images:
  - src: /images/aegis/helmets.webp
    alt: Two sci-fi helmets rendered with PBR materials against a cloudy sky
  - src: /images/aegis/sponza.webp
    alt: Sponza atrium with stone arches and colored curtains
  - src: /images/aegis/lights.webp
    alt: Helmets surrounded by a ring of many small colored point lights
  - src: /images/aegis/ui.webp
    alt: Editor UI with the scene hierarchy, entity properties, profiler and framegraph resources around a helmet
  - src: /images/aegis/metal-roughness.webp
    alt: Grid of spheres going from metal to non-metal and from smooth to rough
tags:
  - C++20
  - Vulkan
  - CMake
  - EnTT
  - GLFW
  - GLM
  - ImGui
  - stb
  - tinyobjloader
repo: https://github.com/chFleschutz/aegis-engine
featured: true
year: '2023 - Present'
context: Personal
team: Solo
sortPriority: 99
---

<script>
	import CarouselImage from '$lib/components/carousel-image.svelte';
</script>

## Overview

Aegis Engine is a custom-built render engine I created to explore low-level graphics programming and render engine architecture. It serves as a foundation for experimenting with advanced rendering techniques and engine systems like ECS, editor tools and multipass rendering.

The project originally started as research for my bachelor’s thesis on Vulkan rendering and I continued to expand it with features I encountered at university and online. While it's not a full production engine, it implements many modern rendering techniques and serves as a sandbox for experimenting with new ideas.

The core rendering systems are contained within Aegis Engine, while smaller independent modules are split into their own libraries:

- [`aegis-log`](https://github.com/chFleschutz/aegis-log) - Lightweight logging system
- [`aegis-gltf`](https://github.com/chFleschutz/aegis-gltf) - Custom GLTF model loader
- [`aegis-assets`](https://github.com/chFleschutz/aegis-assets) - Collection of sample assets

## Features

- **Entity Component System (ECS)** - Scene management with EnTT
- **GLTF & OBJ Loading** - Custom 3D model loading
- **Framegraph** - Multipass rendering with automatic render pass sorting
- **Deferred Rendering** - Improved lighting performance
- **Physically Based Rendering (PBR)** - Realistic lighting and materials
- **HDR Rendering and Tone Mapping** - Enables wider color range for more visible details
- **Screen Space Ambient Occlusion (SSAO)** - Subtle shadows in crevices for improved depth perception
- **Physically Based Bloom** - Glow effect around bright areas using convolution
- **Editor UI** - Debugging and scene manipulation tools using ImGui and ImGuizmo

## Physically Based Rendering

The engine features a physically based rendering (PBR) pipeline that produces realistic materials compared to older shading models like Phong. I implemented a metallic‑roughness workflow, where each material is defined by its **albedo**, **ambient-occlusion**, **metallic** and **roughness** properties.

This integrates naturally with the deferred rendering pipeline. Instead of computing the lighting during object rendering, the material properties are written into the **G‑Buffer**, which creates a set of images that store per‑pixel surface attributes, shown in the images below:

<CarouselImage images={[
{ src: '/images/aegis/pbr-albedo.webp', alt: 'Albedo G-buffer of the Sponza scene with the helmet and sphere grid' },
{ src: '/images/aegis/pbr-ao.webp', alt: 'Ambient occlusion G-buffer of the same scene in grayscale' },
{ src: '/images/aegis/pbr-metallic.webp', alt: 'Metallic G-buffer, with metal surfaces bright and everything else black' },
{ src: '/images/aegis/pbr-roughness.webp', alt: 'Roughness G-buffer, with smooth surfaces dark and rough surfaces bright' },
]}/>

In a subsequent stage, a compute shader combines these buffers to calculate the final lit image:

![Final image after the lighting pass combines the G-buffers](/images/aegis/pbr-lit.webp)

The PBR lighting model splits light into diffuse (soft light) and specular (shiny reflections), controlled by the material’s roughness. Diffuse reflection is modeled using a simple Lambertian term, while specular reflection is handled using the more complex **Cook‑Torrance BRDF** approximation.

One significant challenge was achieving good looking results for highly reflective surfaces such as metals and glass. Without additional data, these appear black with only sharp highlights. To solve this, I integrated **image‑based lighting (IBL)** using environment maps, which provide realistic reflections and greatly improve the look of reflective materials.

## Framegraph

Modern rendering requires multiple passes, each with dependencies on textures and buffers. Managing these manually in Vulkan quickly becomes error‑prone and inefficient.

To solve this, I implemented a custom framegraph system that:

- Tracks dependencies between render passes
- Sorts passes based on those dependencies
- Inserts the necessary resource barriers for layout transitions

For example, when rendering a frame, the framegraph ensures that the **Geometry pass** runs before the **Deferred Lighting pass**, which then feeds into **post‑processing effects** like bloom and tone mapping, all without manually sorting passes or wiring up barriers.

![Framegraph Example](/images/aegis/framegraph-example.webp)

This design makes the engine very scalable and extensible. Adding a new effect (like SSAO) only requires specifying its inputs and outputs and the framegraph takes care of scheduling it correctly.

## Lessons Learned

Working directly with Vulkan was both rewarding and challenging. Its explicit control forces you to think carefully about every detail, especially memory management and synchronization, with no “magic” happening behind the scenes. While this made the learning curve steep and mistakes easy, it also gave me a much deeper understanding of how modern graphics pipelines really work. Designing systems like the framegraph pushed me to solve problems that normally stay hidden when using higher‑level engines.

Overall, this project gave me a bunch of practical experience with GPU resource management, debugging graphics pipelines, and creating complex systems in a modular way. These lessons continue to influence how I approach programming today.
