function showView(viewName, scrollTargetId) {
      const homeEl = document.getElementById('view-home');
      const exploreEl = document.getElementById('view-explore');

      if (viewName === 'explore') {
        homeEl.classList.remove('active');
        exploreEl.classList.add('active');
        window.location.hash = 'explore';
      } else {
        exploreEl.classList.remove('active');
        homeEl.classList.add('active');
        window.location.hash = 'home';
      }

      if (scrollTargetId) {
        setTimeout(() => {
          const target = document.getElementById(scrollTargetId);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 40);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    function bindControls() {
      document.querySelectorAll('[data-view]').forEach((control) => {
        control.addEventListener('click', (event) => {
          event.preventDefault();
          showView(control.dataset.view, control.dataset.scrollTarget);
        });
      });

      document.querySelectorAll('[data-highlight-mode]').forEach((control) => {
        control.addEventListener('click', () => {
          setHighlightMode(control.dataset.highlightMode);
        });
      });

      document.querySelectorAll('[data-part]').forEach((control) => {
        control.addEventListener('click', () => {
          selectPart(control.dataset.part);
        });
      });
    }

    window.addEventListener('DOMContentLoaded', () => {
      bindControls();
      buildHelixRungs();
      setHighlightMode('all');

      if (window.location.hash === '#explore') {
        showView('explore');
      }
    });

    window.addEventListener('hashchange', () => {
      if (window.location.hash === '#explore') {
        showView('explore');
      } else {
        showView('home');
      }
    });

    const BASE_COLORS = {
      A: '#2B5B84',
      T: '#9C5A2B',
      G: '#2E6B52',
      C: '#8C3B4A'
    };

    const BASE_NAMES = {
      A: 'Adenine',
      T: 'Thymine',
      G: 'Guanine',
      C: 'Cytosine'
    };

    const HELIX_PAIRS = [
      { left: 'A', right: 'T', bonds: 2 },
      { left: 'T', right: 'A', bonds: 2 },
      { left: 'G', right: 'C', bonds: 3 },
      { left: 'C', right: 'G', bonds: 3 },
      { left: 'A', right: 'T', bonds: 2 },
      { left: 'G', right: 'C', bonds: 3 },
      { left: 'T', right: 'A', bonds: 2 },
      { left: 'C', right: 'G', bonds: 3 }
    ];

    function strandX(strandNum, y) {
      const t = (y - 42) / (416 - 42);
      const wave = Math.sin(t * Math.PI * 3.15);
      if (strandNum === 1) {
        return 235 - wave * 68;
      }
      return 455 + wave * 68;
    }

    function buildHelixRungs() {
      const rungsLayer = document.getElementById('svg-rungs-layer');
      const nodesLayer = document.getElementById('svg-backbone-nodes');
      rungsLayer.innerHTML = '';
      nodesLayer.innerHTML = '';

      const startY = 66;
      const spacingY = 44;

      HELIX_PAIRS.forEach((pair, idx) => {
        const y = startY + idx * spacingY;
        const x1 = strandX(1, y);
        const x2 = strandX(2, y);
        const midX = (x1 + x2) / 2;
        const leftWidth = Math.max(26, (midX - x1) - 10);
        const rightWidth = Math.max(26, (x2 - midX) - 10);
        const rungGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        rungGroup.setAttribute('class', 'dna-interactive rung-unit');
        rungGroup.setAttribute('data-pair-index', idx);
        rungGroup.addEventListener('click', (e) => {
          e.stopPropagation();
          selectBasePair(pair, idx);
        });

        const rectL = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rectL.setAttribute('x', x1);
        rectL.setAttribute('y', y - 10);
        rectL.setAttribute('width', leftWidth);
        rectL.setAttribute('height', 20);
        rectL.setAttribute('rx', 2);
        rectL.setAttribute('fill', BASE_COLORS[pair.left]);

        const textL = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        textL.setAttribute('x', x1 + leftWidth / 2);
        textL.setAttribute('y', y + 4);
        textL.setAttribute('text-anchor', 'middle');
        textL.setAttribute('font-family', 'Inter, sans-serif');
        textL.setAttribute('font-size', '11');
        textL.setAttribute('font-weight', '600');
        textL.setAttribute('fill', '#FFFFFF');
        textL.textContent = pair.left;

        const rectR = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rectR.setAttribute('x', x2 - rightWidth);
        rectR.setAttribute('y', y - 10);
        rectR.setAttribute('width', rightWidth);
        rectR.setAttribute('height', 20);
        rectR.setAttribute('rx', 2);
        rectR.setAttribute('fill', BASE_COLORS[pair.right]);

        const textR = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        textR.setAttribute('x', x2 - rightWidth / 2);
        textR.setAttribute('y', y + 4);
        textR.setAttribute('text-anchor', 'middle');
        textR.setAttribute('font-family', 'Inter, sans-serif');
        textR.setAttribute('font-size', '11');
        textR.setAttribute('font-weight', '600',);
        textR.setAttribute('fill', '#FFFFFF');
        textR.textContent = pair.right;

        const gapStart = x1 + leftWidth + 2;
        const gapEnd = x2 - rightWidth - 2;
        for (let b = 0; b < pair.bonds; b++) {
          const offset = pair.bonds === 2 ? (b === 0 ? -3.5 : 3.5) : ((b - 1) * 4.5);
          const bondLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          bondLine.setAttribute('x1', gapStart);
          bondLine.setAttribute('y1', y + offset);
          bondLine.setAttribute('x2', gapEnd);
          bondLine.setAttribute('y2', y + offset);
          bondLine.setAttribute('stroke', '#141413');
          bondLine.setAttribute('stroke-width', '1.4');
          bondLine.setAttribute('stroke-dasharray', '2 2');
          rungGroup.appendChild(bondLine);
        }

        rungGroup.appendChild(rectL);
        rungGroup.appendChild(textL);
        rungGroup.appendChild(rectR);
        rungGroup.appendChild(textR);
        rungsLayer.appendChild(rungGroup);

        const dot1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        dot1.setAttribute('cx', x1);
        dot1.setAttribute('cy', y);
        dot1.setAttribute('r', 4);
        dot1.setAttribute('fill', '#FFFFFF');
        dot1.setAttribute('stroke', '#1E293B');
        dot1.setAttribute('stroke-width', '1.8');

        const dot2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        dot2.setAttribute('cx', x2);
        dot2.setAttribute('cy', y);
        dot2.setAttribute('r', 4);
        dot2.setAttribute('fill', '#FFFFFF');
        dot2.setAttribute('stroke', '#52606D');
        dot2.setAttribute('stroke-width', '1.8');

        nodesLayer.appendChild(dot1);
        nodesLayer.appendChild(dot2);
      });
    }

    let activeMode = 'all';

    function setHighlightMode(mode) {
      activeMode = mode;

      ['all', 'strands', 'pairs', 'nucleotide'].forEach(key => {
        const btn = document.getElementById(`btn-mode-${key}`);
        if (btn) {
          btn.classList.toggle('active', key === mode);
        }
      });

      const strandsLayer = document.getElementById('svg-strands-layer');
      const rungsLayer = document.getElementById('svg-rungs-layer');
      const nucleotideBox = document.getElementById('svg-nucleotide-callout');
      const explanationEl = document.getElementById('selection-explanation');

      strandsLayer.classList.remove('dimmed');
      rungsLayer.classList.remove('dimmed');
      nucleotideBox.classList.remove('dimmed');

      if (mode === 'all') {
        explanationEl.innerHTML =
          '<strong>All Components:</strong> Two antiparallel sugar-phosphate backbones twist around a central axis while complementary base pairs (A–T and G–C) link the strands across the middle.';
      } else if (mode === 'strands') {
        rungsLayer.classList.add('dimmed');
        explanationEl.innerHTML =
          '<strong>Two Antiparallel Strands:</strong> Each strand has a sugar-phosphate backbone and runs in the opposite direction (5\'→3\' on the left, 3\'←5\' on the right).';
      } else if (mode === 'pairs') {
        strandsLayer.classList.add('dimmed');
        explanationEl.innerHTML =
          '<strong>Complementary Base Pairs:</strong> Adenine (A) always pairs with Thymine (T) by two hydrogen bonds, and Guanine (G) always pairs with Cytosine (C) by three hydrogen bonds.';
      } else if (mode === 'nucleotide') {
        strandsLayer.classList.add('dimmed');
        rungsLayer.classList.add('dimmed');
        explanationEl.innerHTML =
          '<strong>Nucleotide Subunits:</strong> Each nucleotide consists of a phosphate group (P), a deoxyribose sugar (S), and one nitrogenous base (A, T, G, or C).';
      }
    }

    function selectPart(partName) {
      if (partName === 'strands') {
        setHighlightMode('strands');
      } else if (partName === 'nucleotide') {
        setHighlightMode('nucleotide');
      }
    }

    function selectBasePair(pair, index) {
      setHighlightMode('pairs');
      const leftFull = BASE_NAMES[pair.left];
      const rightFull = BASE_NAMES[pair.right];
      const explanationEl = document.getElementById('selection-explanation');
      explanationEl.innerHTML =
        `<strong>Base Pair ${index + 1} (${leftFull} ${pair.left} – ${rightFull} ${pair.right}):</strong> ` +
        `Connected across the helix by ${pair.bonds} hydrogen bonds.`;
    }
