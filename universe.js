// Three.js decorative particle universe. If the CDN is unavailable, CSS/canvas effects still work.
const canvas = document.getElementById("universe");

if (canvas) {
    async function initializeUniverse() {
        try {
            const THREE = await import(
                "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"
            );
            const renderer = new THREE.WebGLRenderer({
                canvas,
                alpha: true,
                antialias: true
            });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
            renderer.setSize(window.innerWidth, window.innerHeight, false);

            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(
                55,
                window.innerWidth / window.innerHeight,
                0.1,
                100
            );
            camera.position.z = 23;

            const count = window.innerWidth < 700 ? 700 : 1500;
            const positions = new Float32Array(count * 3);
            const colors = new Float32Array(count * 3);
            const palette = [
                new THREE.Color("#8deaff"),
                new THREE.Color("#f7d68b"),
                new THREE.Color("#a99bff")
            ];

            for (let i = 0; i < count; i++) {
                positions[i * 3] = (Math.random() - 0.5) * 48;
                positions[i * 3 + 1] = (Math.random() - 0.5) * 30;
                positions[i * 3 + 2] = (Math.random() - 0.5) * 18;

                const color = palette[Math.floor(Math.random() * palette.length)];
                colors[i * 3] = color.r;
                colors[i * 3 + 1] = color.g;
                colors[i * 3 + 2] = color.b;
            }

            const geometry = new THREE.BufferGeometry();
            geometry.setAttribute(
                "position",
                new THREE.BufferAttribute(positions, 3)
            );
            geometry.setAttribute(
                "color",
                new THREE.BufferAttribute(colors, 3)
            );

            const material = new THREE.PointsMaterial({
                size: 0.045,
                vertexColors: true,
                transparent: true,
                opacity: 0.7,
                sizeAttenuation: true
            });
            const stars = new THREE.Points(geometry, material);
            scene.add(stars);

            const pointer = { x: 0, y: 0 };
            window.addEventListener("pointermove", event => {
                pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
                pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
            }, { passive: true });

            const clock = new THREE.Clock();
            function animate() {
                const time = clock.getElapsedTime();
                stars.rotation.y = time * 0.012 + pointer.x * 0.025;
                stars.rotation.x =
                    Math.sin(time * 0.08) * 0.035 + pointer.y * 0.018;
                renderer.render(scene, camera);
                requestAnimationFrame(animate);
            }
            animate();

            window.addEventListener("resize", () => {
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(window.innerWidth, window.innerHeight, false);
                renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
            });
        } catch (error) {
            console.warn(
                "Three.js visual layer unavailable; fallback effects remain active.",
                error
            );
        }
    }

    initializeUniverse();
}
