---
title: AI for Games
description: Collection of AI algorithms, including flowfield pathfinding, influence mapping and R-Q learning.
tags:
  - C++20
  - Qt
coverImage: /images/ai-for-games/flowfield-directions.webp
images:
  - src: /images/ai-for-games/flowfield-directions.webp
    alt: Flowfield on a grid map, with an arrow in each cell pointing towards the goal
  - src: /images/ai-for-games/flowfield-agents.webp
    alt: Hundreds of agents streaming along the flowfield towards the goal
  - src: /images/ai-for-games/influence-map.png
    alt: Influence map shading the grid in green around the map's obstacles
  - src: /images/ai-for-games/influence-map-security.png
    alt: Influence map comparing two sides' influence in blue and red
  - src: /images/ai-for-games/hillclimbing.webp
    alt: Hill climbing on a noisy curve, from a start point to the highest peak found
  - src: /images/ai-for-games/r-q-learning.webp
    alt: R-Q learning on a five-node graph, with the R and Q matrices below
repo: https://github.com/chFleschutz/ai-for-games
year: 2024
context: University
team: Solo
sortPriority: 70
---

## Overview

This project is a collection of classic AI for Games algorithms, implemented in **C++** and visualized with **Qt**. It was developed during the **AI for Games 2** lecture and demonstrates several techniques used in navigation, decision-making and learning for AI game agents.

Features:

- **Flowfield Pathfinding:** Efficient movement of large groups of agents
- **Influence Maps:** Spatial reasoning for tactical decision making
- **Hillclimbing:** Estimating local maxima in search problems
- **R-Q Learning:** Reinforcement learning for action optimization
- **Ballistic Prediction:** Analysis of projectile trajectories
