# Room

Try it in your browser 👉 **[Live Demo](https://rrrick-code.github.io/threejs-study-room/)**

![Screen recording of the interactive 3D room](public/images/screenrecord.webp)

An interactive 3D room scene built with `three.js`, `gsap`, SCSS, and Vite. The room was modeled and baked in Blender, exported as a Draco-compressed GLB, and brought to life in the browser with custom materials, animations, and interaction.

## Features

- `PerspectiveCamera` with environment cube map and responsive resizing
- `OrbitControls` with constrained polar angle, azimuth, zoom range, and pan limits to keep the camera focused on the room
- Draco-compressed GLB loading via `GLTFLoader` and `DRACOLoader`, with named objects mapped to interaction logic
- Blender naming conventions (e.g. `Click_Work`, `Hover`, `Fan`, `Glass`) driving scene structure on the JS side
- `MeshPhysicalMaterial` with transmission, IOR, and specular for realistic glass — material choices made to match the design intent from Blender
- Baked textures, photo textures, and a looping video texture mapped onto scene objects
- Loading screen with progress-tracking `LoadingManager` and a GSAP-animated intro timeline
- Continuous animations (rotating fans, oscillating chair) in the render loop
- Raycasting-based hover and click interaction with GSAP scale animations, bridging 3D objects to DOM modals

## Learning Source

- Tutorial: [Create a Cute Room Portfolio with Three.js and Blender](https://www.youtube.com/watch?v=AB6sulUMRGE&t=12539s)
- Reference repo: [andrewwoan/sooahs-room-folio](https://github.com/andrewwoan/sooahs-room-folio)

## Run Locally

```bash
npm install
npm run dev
```

Then open the URL shown in the terminal (default `http://localhost:5173`).

## Deploy

This project is configured for GitHub Pages project-site deployment under `/threejs-study-room/`.
