(() => {
    const host = document.getElementById('circles');
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'white');
    svg.setAttribute('stroke-width', '1');
    svg.style.display = 'block';

    // Draw just the visible area. The old negative margin was for Plotly.
    host.style.marginTop = '0';
    host.parentElement.style.pointerEvents = 'none';
    host.replaceChildren(svg);

    const rad = Math.PI / 180;
    const sinX = Math.sin(23 * rad), cosX = Math.cos(23 * rad);
    const sinY = Math.sin(6 * rad), cosY = Math.cos(6 * rad);
    const focalLength = 650 / Math.tan(Math.PI / 8);
    const distance = 1.25 * Math.sqrt(3);

    // Match the original tilt, axis ranges and perspective camera.
    function project(u, v) {
        const x = (cosY * u - sinY * sinX * v) * 1.5 / 1.6;
        const y = cosX * v * 1.5 / 1.6;
        const z = (sinY * u + cosY * sinX * v - 0.3) * 1.5 / 1.4;
        const scale = focalLength / (distance - (x + y + z) / Math.sqrt(3));
        const px = scale * (y - x) / Math.SQRT2;
        const py = scale * (x + y - 2 * z) / Math.sqrt(6);
        return px.toFixed(2) + ' ' + py.toFixed(2);
    }

    const rings = [0.5, 0.6, 0.7, 0.8].map((radius, index) => {
        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('vector-effect', 'non-scaling-stroke');
        svg.appendChild(path);
        return { path, radius, start: index * Math.PI / 2, direction: index % 2 ? 1 : -1 };
    });

    function resize() {
        const width = Math.min(1100, document.documentElement.clientWidth);
        const centerY = window.matchMedia('(max-width: 1200px)').matches ? 270 : 220;
        // Keep the rings centered around the photo on narrower screens.
        const scale = width / 1100;
        const offset = centerY + 200 * (1 - scale);
        svg.setAttribute('width', width);
        svg.setAttribute('height', 720);
        svg.setAttribute('viewBox', `-550 ${-offset / scale} 1100 ${720 / scale}`);
    }

    // Preserve the 75 samples per 100-step turn so the notches stay open.
    const speed = 15 * rad * rad * 100; // Original angular increment at 10 ms per tick.
    const start = performance.now();
    function draw(now) {
        const theta = (now - start) / 1000 * speed;
        for (const ring of rings) {
            const angle = ring.start + ring.direction * theta;
            let d = '';
            for (let i = 0; i < 75; i++) {
                const t = angle + i * Math.PI / 50;
                d += (i === 0 ? 'M' : 'L') + project(ring.radius * Math.cos(t), ring.radius * Math.sin(t));
            }
            ring.path.setAttribute('d', d);
        }
        requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    draw(start);
})();
