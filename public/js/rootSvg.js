const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

/**
 * Build smooth SVG polyline path from array of {x, y} points using quadratic midpoints.
 */
function pointsToSmoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

/**
 * Build a tapered organic closed ribbon polygon along a centerline of {x, y, r} points.
 */
function buildTaperedRibbon(pts) {
  if (pts.length < 2) return '';
  const left = [];
  const right = [];

  for (let i = 0; i < pts.length; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const r = pts[i].r;

    left.push({ x: pts[i].x + nx * r, y: pts[i].y + ny * r });
    right.push({ x: pts[i].x - nx * r, y: pts[i].y - ny * r });
  }

  right.reverse();
  let d = `M ${left[0].x.toFixed(1)} ${left[0].y.toFixed(1)}`;
  for (let i = 1; i < left.length; i++) {
    d += ` L ${left[i].x.toFixed(1)} ${left[i].y.toFixed(1)}`;
  }
  for (let i = 0; i < right.length; i++) {
    d += ` L ${right[i].x.toFixed(1)} ${right[i].y.toFixed(1)}`;
  }
  d += ' Z';
  return d;
}

function drawLeaf(group, x, y, angleDeg, scale = 1, fill = '#5E7852', sway = false) {
  const leafG = el('g', {
    transform: `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angleDeg}) scale(${scale})`
  });
  const leaf = el('path', {
    d: 'M 0 0 C 5 -5.5, 13 -6.2, 19 -1 C 13 4.8, 5 4.5, 0 0 Z',
    fill,
    opacity: '0.92',
    class: sway ? 'root-leaf-sway' : ''
  });
  const vein = el('path', {
    d: 'M 1.5 0 Q 9 -0.8, 16 -0.8',
    stroke: '#D9E4D0',
    'stroke-width': '0.85',
    'stroke-linecap': 'round',
    opacity: '0.7',
    fill: 'none'
  });
  leafG.appendChild(leaf);
  leafG.appendChild(vein);
  group.appendChild(leafG);
}

function drawBerry(group, x, y, fill = '#C25B3A', r = 2.6) {
  group.appendChild(
    el('circle', {
      cx: x.toFixed(1),
      cy: y.toFixed(1),
      r: r.toFixed(1),
      fill,
      opacity: '0.88'
    })
  );
  group.appendChild(
    el('circle', {
      cx: (x - r * 0.28).toFixed(1),
      cy: (y - r * 0.28).toFixed(1),
      r: (r * 0.32).toFixed(1),
      fill: '#FFF7EA',
      opacity: '0.55'
    })
  );
}

let lastSignature = '';

/**
 * Render the living organic hanging root system inside #rootCanvasSvg.
 */
export function renderRootSystem(stageEl, svgEl, force = false) {
  if (!stageEl || !svgEl) return;

  const stageRect = stageEl.getBoundingClientRect();
  const width = Math.max(320, Math.round(stageRect.width));
  const height = Math.max(300, Math.round(stageEl.scrollHeight));

  const isDesktop = window.innerWidth >= 860;
  const leftSpineX = 25;
  const centerCrownX = isDesktop ? width / 2 : Math.round(width / 2);

  const crownSvg = stageEl.querySelector('.soil-crown-svg');
  let startY = 18;
  if (crownSvg) {
    const cr = crownSvg.getBoundingClientRect();
    startY = Math.max(0, cr.bottom - stageRect.top - 5);
  }

  const tipOrnament = stageEl.querySelector('.root-tip-ornament');
  let endY = height - 105;
  if (tipOrnament) {
    const tr = tipOrnament.getBoundingClientRect();
    endY = Math.min(height - 16, tr.top - stageRect.top + 8);
  }

  if (endY <= startY + 20) return;

  // Collect date knot Y positions
  const datePillEls = Array.from(stageEl.querySelectorAll('.date-knot-pill'));
  const dateKnots = datePillEls.map((pill) => {
    const r = pill.getBoundingClientRect();
    return {
      y: r.top - stageRect.top + r.height / 2,
      rectLeft: r.left - stageRect.left,
      rectRight: r.right - stageRect.left
    };
  });

  const sig = `${width}x${height}|${isDesktop}|${Math.round(startY)}|${Math.round(endY)}|${dateKnots.length}|${stageEl.querySelectorAll('.note-branch-row').length}`;
  if (!force && sig === lastSignature) return;
  lastSignature = sig;

  svgEl.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svgEl.setAttribute('width', String(width));
  svgEl.setAttribute('height', String(height));
  svgEl.innerHTML = '';

  // Spine X generator: smooth natural organic sway
  const totalSpan = Math.max(1, endY - startY);
  function spineXAt(y) {
    const t = Math.max(0, Math.min(1, (y - startY) / totalSpan));
    if (!isDesktop) {
      // Smoothly curve from center soil crown down into left hanging spine before first date knot
      const bendProgress = Math.max(0, Math.min(1, (y - startY) / 52));
      const smooth = bendProgress * bendProgress * (3 - 2 * bendProgress);
      const baseX = centerCrownX + (leftSpineX - centerCrownX) * smooth;
      const swayEnv = Math.min(1, Math.max(0, (y - startY - 42) / 40));
      return baseX + Math.sin(y * 0.011) * 4.2 * swayEnv;
    }
    // Softly anchor at crown top and bottom tip, weave gently in between
    const envelope =
      Math.sin(Math.min(1, t * 6) * (Math.PI / 2)) *
      Math.sin(Math.min(1, (1 - t) * 7) * (Math.PI / 2));
    const sway = Math.sin(y * 0.0082) * 16 + Math.cos(y * 0.0037 + 0.6) * 9;
    return centerCrownX + sway * envelope;
  }

  function spineRadiusAt(y) {
    const t = Math.max(0, Math.min(1, (y - startY) / totalSpan));
    // Taper naturally from 7.2px half-width at root collar down to 2.8px at growing tip
    return 7.2 - t * 4.4;
  }

  // Build SVG defs for organic drop shadow
  const defs = el('defs');
  const filter = el('filter', { id: 'rootSoftShadow', x: '-20%', y: '-10%', width: '140%', height: '120%' });
  filter.appendChild(el('feGaussianBlur', { stdDeviation: '3.2' }));
  defs.appendChild(filter);
  svgEl.appendChild(defs);

  // Sample main spine points
  const step = 18;
  const spinePts = [];
  for (let y = startY; y <= endY; y += step) {
    spinePts.push({ x: spineXAt(y), y, r: spineRadiusAt(y) });
  }
  if (spinePts[spinePts.length - 1].y < endY) {
    spinePts.push({ x: spineXAt(endY), y: endY, r: spineRadiusAt(endY) });
  }

  // 1. Soft shadow ribbon on parchment
  const shadowPts = spinePts.map((p) => ({ x: p.x + 4.5, y: p.y + 3, r: p.r + 1.2 }));
  svgEl.appendChild(
    el('path', {
      d: buildTaperedRibbon(shadowPts),
      fill: 'rgba(62, 40, 24, 0.14)',
      filter: 'url(#rootSoftShadow)'
    })
  );

  // 2. Main gnarled root tapered body
  svgEl.appendChild(
    el('path', {
      d: buildTaperedRibbon(spinePts),
      fill: '#563622',
      stroke: '#3D2415',
      'stroke-width': '1.1'
    })
  );

  // 3. Inner lighter warm bark core (gives sculpted 3D wood feel)
  const innerPts = spinePts.map((p) => ({ x: p.x - 1.1, y: p.y, r: Math.max(1.2, p.r * 0.56) }));
  svgEl.appendChild(
    el('path', {
      d: buildTaperedRibbon(innerPts),
      fill: '#82593B',
      opacity: '0.82'
    })
  );

  // 4. Delicate bark highlight grain line
  const highlightPts = spinePts.map((p) => ({ x: p.x - p.r * 0.32, y: p.y }));
  svgEl.appendChild(
    el('path', {
      d: pointsToSmoothPath(highlightPts),
      fill: 'none',
      stroke: '#BA916E',
      'stroke-width': '1.15',
      'stroke-dasharray': '14 9 6 11',
      'stroke-linecap': 'round',
      opacity: '0.62'
    })
  );

  // 5. Companion braided vine/tendril wrapping smoothly around the main root
  const vinePts = [];
  for (let y = startY + 6; y <= endY - 6; y += 12) {
    const t = (y - startY) / totalSpan;
    const amp = isDesktop ? 10.5 - t * 3.2 : 6.2 - t * 1.5;
    const vx = spineXAt(y) + Math.sin(y * 0.024 + 0.5) * amp;
    vinePts.push({ x: vx, y });
  }
  svgEl.appendChild(
    el('path', {
      d: pointsToSmoothPath(vinePts),
      fill: 'none',
      stroke: '#8C6242',
      'stroke-width': isDesktop ? '2.1' : '1.7',
      'stroke-linecap': 'round',
      opacity: '0.82'
    })
  );

  // Small sprouting leaves along the braided tendril every ~230px
  const ornamentGroup = el('g', { class: 'root-ornaments-layer' });
  let leafSide = 1;
  for (let y = startY + 75; y < endY - 55; y += 215) {
    const sx = spineXAt(y);
    const vx = sx + Math.sin(y * 0.024 + 0.5) * (isDesktop ? 9 : 5.5);
    const angle = leafSide > 0 ? -28 : 155;
    drawLeaf(ornamentGroup, vx, y, angle, isDesktop ? 0.86 : 0.72, leafSide > 0 ? '#5E7852' : '#738E63', true);
    if (Math.round(y) % 2 === 0) {
      drawBerry(ornamentGroup, vx + leafSide * 6, y + 9, '#C98E32', 2.3);
    }
    leafSide *= -1;
  }

  // 6. Date Knot wood whorls & lateral feeder root tendrils
  dateKnots.forEach((knot, idx) => {
    const sx = spineXAt(knot.y);
    const ky = knot.y;
    const dir = idx % 2 === 0 ? 1 : -1;

    // Delicate lateral rootlets peeking out from behind each date knot
    if (isDesktop) {
      const leftLen = 36 + (idx % 3) * 14;
      const rightLen = 42 + ((idx + 1) % 3) * 14;

      ornamentGroup.appendChild(
        el('path', {
          d: `M ${sx - 4} ${ky + 4} C ${sx - 18} ${ky + 10}, ${sx - leftLen * 0.65} ${ky + 18}, ${sx - leftLen} ${ky + 27}`,
          fill: 'none',
          stroke: '#8E6648',
          'stroke-width': '1.6',
          'stroke-linecap': 'round',
          opacity: '0.68'
        })
      );
      ornamentGroup.appendChild(
        el('path', {
          d: `M ${sx + 4} ${ky + 5} C ${sx + 20} ${ky + 12}, ${sx + rightLen * 0.6} ${ky + 16}, ${sx + rightLen} ${ky + 28}`,
          fill: 'none',
          stroke: '#8E6648',
          'stroke-width': '1.6',
          'stroke-linecap': 'round',
          opacity: '0.68'
        })
      );

      // Tiny leaves peeking just outside the date knot pill
      drawLeaf(ornamentGroup, knot.rectLeft - 4, ky + 2, 165, 0.82, '#5E7852', true);
      drawLeaf(ornamentGroup, knot.rectRight + 4, ky - 2, -18, 0.82, '#748F64', true);
    } else {
      drawLeaf(ornamentGroup, sx + 8, ky - 12, -32, 0.72, '#5E7852', true);
    }

    // Small decorative bark whorl directly beneath the knot pill
    ornamentGroup.appendChild(
      el('circle', {
        cx: (sx + dir * 2).toFixed(1),
        cy: (ky + 18).toFixed(1),
        r: '2.4',
        fill: '#C25B3A',
        opacity: '0.8'
      })
    );
  });

  svgEl.appendChild(ornamentGroup);

  // 7. Curved Organic Branches from the Main Root Spine to Every Note Card
  const branchesLayer = el('g', { class: 'root-branches-layer' });
  const branchRows = Array.from(stageEl.querySelectorAll('.note-branch-row'));

  branchRows.forEach((row, index) => {
    const anchor = row.querySelector('.root-anchor');
    const card = row.querySelector('.note-card');
    if (!anchor || !card) return;

    const noteId = card.dataset.noteId || '';
    const ar = anchor.getBoundingClientRect();
    const ax = ar.left - stageRect.left + ar.width / 2;
    const ay = ar.top - stageRect.top + ar.height / 2;

    const isLeftCard = row.classList.contains('side-left') && isDesktop;
    // Start branch slightly above anchor on the spine so it curves organically downward/outward
    const startYOffset = isDesktop ? Math.max(startY + 10, ay - 36) : Math.max(startY + 10, ay - 24);
    const sx = spineXAt(startYOffset);
    const sy = startYOffset;

    const dx = ax - sx;
    const c1x = sx + dx * (isDesktop ? 0.24 : 0.28);
    const c1y = sy + (isDesktop ? 26 : 16);
    const c2x = sx + dx * (isDesktop ? 0.72 : 0.72);
    const c2y = ay + (isDesktop ? 6 : 4);

    const branchGroup = el('g', {
      class: 'root-branch-group',
      'data-branch-note-id': noteId
    });

    const branchPath = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${ax.toFixed(1)} ${ay.toFixed(1)}`;

    // Branch shadow
    branchGroup.appendChild(
      el('path', {
        d: `M ${(sx + 3).toFixed(1)} ${(sy + 3).toFixed(1)} C ${(c1x + 3).toFixed(1)} ${(c1y + 3).toFixed(1)}, ${(c2x + 3).toFixed(1)} ${(c2y + 3).toFixed(1)}, ${(ax + 2).toFixed(1)} ${(ay + 2).toFixed(1)}`,
        fill: 'none',
        stroke: 'rgba(62, 40, 24, 0.13)',
        'stroke-width': '5',
        'stroke-linecap': 'round',
        filter: 'url(#rootSoftShadow)'
      })
    );

    // Main curved branch
    branchGroup.appendChild(
      el('path', {
        d: branchPath,
        fill: 'none',
        stroke: '#5D3C26',
        'stroke-width': isDesktop ? '4.2' : '3.4',
        'stroke-linecap': 'round',
        class: 'branch-main-stroke'
      })
    );

    // Inner sunlit bark highlight
    branchGroup.appendChild(
      el('path', {
        d: branchPath,
        fill: 'none',
        stroke: '#9B704F',
        'stroke-width': '1.6',
        'stroke-linecap': 'round',
        opacity: '0.78'
      })
    );

    // Delicate secondary rootlet branching downward near the junction
    const forkX = sx + dx * 0.22;
    const forkY = sy + (isDesktop ? 19 : 12);
    const tendrilEndX = forkX + (isLeftCard ? -24 : 24);
    const tendrilEndY = forkY + 22;
    branchGroup.appendChild(
      el('path', {
        d: `M ${forkX.toFixed(1)} ${forkY.toFixed(1)} Q ${(forkX + (isLeftCard ? -12 : 12)).toFixed(1)} ${(forkY + 14).toFixed(1)}, ${tendrilEndX.toFixed(1)} ${tendrilEndY.toFixed(1)}`,
        fill: 'none',
        stroke: '#8C6446',
        'stroke-width': '1.35',
        'stroke-linecap': 'round',
        opacity: '0.68'
      })
    );

    // Botanical leaf + tiny earthy bud right along the branch
    const leafX = sx + dx * 0.48;
    const leafY = (sy + ay) / 2 + 8;
    const leafAngle = isLeftCard ? -145 : -35;
    drawLeaf(
      branchGroup,
      leafX,
      leafY,
      leafAngle,
      isDesktop ? 0.85 : 0.7,
      index % 2 === 0 ? '#5E7852' : '#738F63',
      true
    );

    if (index % 3 === 1) {
      drawBerry(branchGroup, leafX + (isLeftCard ? -6 : 6), leafY - 5, '#C25B3A', 2.3);
    } else if (index % 3 === 2) {
      drawBerry(branchGroup, leafX + (isLeftCard ? -8 : 8), leafY + 6, '#C98E32', 2.1);
    }

    branchesLayer.appendChild(branchGroup);
  });

  svgEl.appendChild(branchesLayer);
}

export function highlightBranch(svgEl, noteId, active) {
  if (!svgEl || !noteId) return;
  const group = svgEl.querySelector(`[data-branch-note-id="${CSS.escape(noteId)}"]`);
  if (group) {
    group.classList.toggle('highlighted', Boolean(active));
  }
}
