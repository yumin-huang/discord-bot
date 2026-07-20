# discord-bot
This Discord bot was developed using discord.js from January 2024 to January 2026. The final major update in early January 2026 remains incomplete, and the project is now officially unmaintained.

![Node.js Version](https://img.shields.io/badge/Node.js-%3E%3D20.11.0-green?logo=nodedotjs)
![discord.js](https://img.shields.io/badge/discord.js-v14.14.1-blue?logo=discord)
![MariaDB](https://img.shields.io/badge/MariaDB-10.4.32-003545?logo=mariadb&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-ChatGPT-412991?logo=openai)
![Status](https://img.shields.io/badge/Status-Unmaintained-red)
![License](https://img.shields.io/badge/License-All%20Rights%20Reserved-red)

---

## 🚀 Project Background: Why I Built This
This project originated from a deep curiosity about the underlying mechanics of Discord’s infrastructure and the realization that existing bots lacked the granular customization I required. Rather than settling for a third-party solution, I chose to develop a bespoke bot from the ground up to explore Node.js asynchronous architecture and real-time event handling.

## ✨ Core Functionalities
1. Advanced Server Orchestration & Logging
Comprehensive Event Tracking: Developed a centralized logging system that monitors member lifecycle events (joins/leaves), voice state transitions, message deletions, and role assignments.

Audit Persistence: Designed to provide administrators with a transparent audit trail of server activity.

2. Gamified XP & "Overflow" Leveling System
Multi-Modal Engagement: Users earn experience points (XP) through both text interactions and voice channel participation.

CS-Inspired Logic: Implemented an "Overflow" mechanic—inspired by computer science overflow principles—where reaching specific XP thresholds triggers state changes and level advancement.

3. LLM Integration
GPT-Powered Interaction: Seamlessly integrated the OpenAI ChatGPT API to provide intelligent, context-aware responses directly within Discord channels.

## 🧠 Engineering Challenges & Solutions
1. Navigating Breaking Changes (discord.js v14.14.1)
When development began, discord.js v14.14.1 had just been released, introducing a paradigm shift in how application commands were registered.

The Problem: Official documentation was sparse, and community resources for this specific version were virtually non-existent.

The Solution: Through 48 hours of intensive trial-and-error and deep-diving into the library's source code, I successfully reverse-engineered the command registration flow, ensuring the bot remained compliant with Discord's latest API requirements.

2. Time-Sliced Voice XP Optimization
Initially, voice XP was calculated using a simple LeaveTime - JoinTime timestamp logic. However, this method made it impossible to apply dynamic multipliers (e.g., higher XP during "Night Owl" hours from 1 AM to 5 AM).

The Engineering Shift: I pivoted to a time-slicing (bucket) approach. As seen in the xpScheduler.js and voice-xp.js modules, the bot now heartbeats every minute to track active sessions.

Performance vs. Precision: By dividing time into 60-second "buckets" and using a scheduler to batch-update the database, I achieved high-precision reward scaling (Night Owl, Weekend, and Party bonuses) without the performance overhead of constant database writes.

## 🛠 Development Methodology
Tech Stack: Node.js, discord.js v14, MySQL (Database), OpenAI API.

AI-Assisted Development: This project utilized a collaborative approach with AI tools. I acted as the Lead Architect, defining the system logic, database schema, and handling complex debugging, while leveraging AI to accelerate boilerplate generation and optimize specific algorithmic efficiency.
