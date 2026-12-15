const departments = {
  creative: { title: 'Creative', work: 'design and copy production' },
  paid: { title: 'Paid Media', work: 'campaign setup, launch and optimisation' },
  retention: { title: 'Retention', work: 'CRM messages to existing customers' }
};

const execution = {
  creative: {
    e1: 'Produces the master creative and its adaptations.',
    e2: 'Handles resizes, copy checks and final file delivery.'
  },
  paid: {
    e1: 'Owns campaign setup and confirms ad specs with the Creative EL.',
    e2: 'Checks the location, offer, landing page and launch readiness.'
  },
  retention: {
    e1: 'Builds the CRM message (email, SMS or WhatsApp) for the same offer.',
    e2: 'Checks the audience segment, send time and links before it goes out.'
  }
};

const roles = {
  client: {
    label: 'CLIENT',
    title: 'Keemti team',
    summary: 'The client shares objectives, constraints, feedback and approvals with one person: the POC.',
    routes: [['Client ↔ POC', 'The POC receives every request and returns decisions, timing and confirmed outcomes.']]
  },
  poc: {
    label: 'POC',
    title: 'Account owner',
    summary: 'The POC owns the client conversation and speaks directly to the EL of each department on the account. The POC does not brief executives directly.',
    routes: [
      ['Client ↔ POC', 'Receive the request. Close the loop with the decision, timing and outcome.'],
      ['POC ↔ Paid Media EL', 'Campaign objective, budget and launch timing. Readiness and results back.'],
      ['POC ↔ Creative EL', 'Creative brief, client feedback and approvals. Versions and ETAs back.'],
      ['POC ↔ Retention EL', 'Offer and audience for CRM messages. Send plan and results back.']
    ]
  }
};

for (const [key, dept] of Object.entries(departments)) {
  const t = dept.title;
  roles[`${key}-el`] = {
    label: `${t.toUpperCase()} · EL`,
    title: `${t} Execution Lead`,
    summary: `The POC’s window into ${t}’s work on this account (${dept.work}). The EL briefs E1 and E2 in full and brings in the GL only when a department decision is needed.`,
    routes: [
      [`POC ↔ ${t} EL`, 'Receive the client context. Return the plan, progress, risks and outcome.'],
      [`${t} EL ↔ GL, when needed`, 'Raise growth, reporting or execution decisions. Take the direction back into the work.'],
      [`${t} EL ↔ E1 and E2`, 'Send the complete brief, owners and deadlines. Collect status, blockers and proof of delivery.'],
      ...(key === 'creative' ? [['Creative EL ↔ Paid Media E1', 'Confirm formats, asset version, approval state and ETA for the ads.']] : [])
    ]
  };
  roles[`${key}-gl`] = {
    label: `${t.toUpperCase()} · GL`,
    title: `${t} Growth Lead`,
    summary: `The department head for ${t}: growth direction, reporting standards, staffing and decisions that need senior judgment. Works through the EL, not directly with the POC.`,
    routes: [[`${t} GL ↔ EL`, 'The EL brings the decision and account context. The GL returns direction, a priority call or resources.']]
  };
  roles[`${key}-e1`] = {
    label: `${t.toUpperCase()} · E1`,
    title: `${t} execution owner`,
    summary: execution[key].e1,
    routes: [
      [`${t} EL ↔ E1`, 'Receive the full brief. Report progress, blockers and the finished work to the EL.'],
      ...(key === 'paid' ? [['Paid Media E1 ↔ Creative EL', 'Share formats and deadline. Receive the approved asset version or a revised ETA.']] : [])
    ]
  };
  roles[`${key}-e2`] = {
    label: `${t.toUpperCase()} · E2`,
    title: `${t} execution support`,
    summary: execution[key].e2,
    routes: [[`${t} EL ↔ E2`, 'Receive the brief and specific tasks. Return checks, updates or blockers to the EL.']]
  };
}

const deptKeys = Object.keys(departments);
const edges = [{ id: 'client-poc', from: 'client', to: 'poc', kind: 'account' }];
for (const d of deptKeys) {
  edges.push(
    { id: `poc-${d}`, from: 'poc', to: `${d}-el`, kind: 'account', route: 'bus' },
    { id: `${d}-gl`, from: `${d}-el`, to: `${d}-gl`, kind: 'decision' },
    { id: `${d}-e1`, from: `${d}-el`, to: `${d}-e1`, kind: 'execution' },
    { id: `${d}-e2`, from: `${d}-el`, to: `${d}-e2`, kind: 'execution' }
  );
}
edges.push({ id: 'paid-creative', from: 'paid-e1', to: 'creative-el', kind: 'execution', route: 'cross' });
const edgeById = Object.fromEntries(edges.map(e => [e.id, e]));

// Each flow is [edge id, sender role or 'both'].
const steps = [
  { title: 'Client request', flows: [['client-poc', 'client']],
    text: 'The Keemti team asks for a local campaign to drive store visits. They give the POC the store location, offer, budget, needed-by date and approval contact.' },
  { title: 'POC briefs each EL', flows: [['poc-paid', 'poc'], ['poc-creative', 'poc'], ['poc-retention', 'poc']],
    text: 'The POC briefs the three department ELs directly: Paid Media for the campaign, Creative for the ads, and Retention for a matching message to existing customers near the store. Each EL confirms timing or flags missing information.' },
  { title: 'ELs brief their teams', flows: deptKeys.flatMap(d => [[`${d}-e1`, `${d}-el`], [`${d}-e2`, `${d}-el`]]),
    text: 'Each EL gives its own E1 and E2 the complete brief. Nobody outside the department assigns work to its executives.' },
  { title: 'Creative handoff', flows: [['paid-creative', 'both']],
    text: 'Paid Media E1 confirms ad formats, sizes and deadline with the Creative EL. The Creative EL slots the work for Creative E1 and E2 and returns a version or an ETA.' },
  { title: 'Status to POC', flows: [...deptKeys.map(d => [`${d}-e1`, `${d}-e1`]), ...deptKeys.map(d => [`poc-${d}`, `${d}-el`])],
    text: 'Executives report progress and blockers to their own EL. Each EL updates the POC: Creative on the asset, Paid Media on campaign readiness, Retention on the send plan.' },
  { title: 'GL if needed', optional: true, flows: [['paid-gl', 'both'], ['creative-gl', 'both']],
    text: 'If a late asset threatens launch, or a budget, priority or staffing decision is needed, the EL takes it to its own GL and brings the decision back. Skip this step when the EL can resolve it.' },
  { title: 'Client approval', flows: [['poc-creative', 'creative-el'], ['client-poc', 'both'], ['poc-paid', 'poc']],
    text: 'The Creative EL sends the checked asset to the POC. The POC gets client approval, passes the approved version or changes back to the Creative EL, and tells the Paid Media EL it is cleared.' },
  { title: 'Launch and send', flows: [['paid-e1', 'paid-e1'], ['paid-e2', 'paid-e2'], ['retention-e1', 'retention-e1']],
    text: 'Paid Media E1 launches the approved version and E2 completes the checks. Retention sends the matching message. Each reports the launch or send time and reference to its EL.' },
  { title: 'Client update', flows: [['poc-paid', 'paid-el'], ['poc-retention', 'retention-el'], ['client-poc', 'poc']],
    text: 'The Paid Media and Retention ELs give the POC verified launch details or a blocker with revised timing. The POC closes the loop with the client and relays feedback.' }
];

const map = document.querySelector('#map');
const canvas = map.querySelector('canvas');
const context = canvas.getContext('2d');
const nodes = Object.fromEntries([...map.querySelectorAll('[data-role]')].map(node => [node.dataset.role, node]));
const lanes = [...map.querySelectorAll('[data-lane]')];
const hint = document.querySelector('#hint');
const detailLabel = document.querySelector('#detail-label');
const detailTitle = document.querySelector('#detail-title');
const detailSummary = document.querySelector('#detail-summary');
const detailRoutes = document.querySelector('#detail-routes');
const stepList = document.querySelector('#steps');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const stacked = window.matchMedia('(max-width: 1000px)');
let pinned = null;
let hovered = null;
let step = null;

function focusEdges(role) {
  return edges.filter(e => e.from === role || e.to === role).map(e => e.id);
}

const stepButtons = steps.map((item, index) => {
  const li = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = item.title;
  button.addEventListener('click', () => showStep(index));
  li.append(button);
  stepList.append(li);
  return button;
});

function settle() {
  map.classList.remove('is-fresh');
  hint.classList.add('is-done');
}

function showStep(index) {
  if (index !== null) settle();
  step = index;
  pinned = null;
  hovered = null;
  render();
}

function box(node, base) {
  const r = node.getBoundingClientRect();
  return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2, w: r.width, h: r.height,
    l: r.left - base.left, r: r.right - base.left, t: r.top - base.top, b: r.bottom - base.top };
}

function anchor(node, other) {
  const dx = other.x - node.x;
  const dy = other.y - node.y;
  const scale = Math.min((node.w / 2 + 4) / Math.abs(dx), (node.h / 2 + 4) / Math.abs(dy));
  return { x: node.x + dx * scale, y: node.y + dy * scale };
}

function laneBox(key, base) {
  return box(map.querySelector(`[data-lane="${key}"]`), base);
}

function path(edge, base) {
  const a = box(nodes[edge.from], base);
  const b = box(nodes[edge.to], base);
  if (edge.route === 'bus') {
    const lanesTop = box(map.querySelector('.lanes'), base).t;
    if (stacked.matches) {
      const busY = (a.b + lanesTop) / 2 - 6;
      const railX = 6;
      return [{ x: a.x - a.w / 4, y: a.b + 3 }, { x: a.x - a.w / 4, y: busY }, { x: railX, y: busY }, { x: railX, y: b.y }, { x: b.l - 4, y: b.y }];
    }
    const busY = (a.b + lanesTop) / 2;
    return [{ x: a.x, y: a.b + 3 }, { x: a.x, y: busY }, { x: b.x, y: busY }, { x: b.x, y: b.t - 4 }];
  }
  if (edge.route === 'cross') {
    if (stacked.matches) {
      const railX = laneBox('paid', base).l + 12;
      return [{ x: a.l - 4, y: a.y }, { x: railX, y: a.y }, { x: railX, y: b.y }, { x: b.l - 4, y: b.y }];
    }
    const gutter = (laneBox('creative', base).r + laneBox('paid', base).l) / 2;
    return [{ x: a.l - 4, y: a.y }, { x: gutter, y: a.y }, { x: gutter, y: b.y }, { x: b.r + 4, y: b.y }];
  }
  return [anchor(a, b), anchor(b, a)];
}

function arrow(tip, tail, color) {
  const angle = Math.atan2(tip.y - tail.y, tip.x - tail.x);
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(tip.x, tip.y);
  context.lineTo(tip.x - 8 * Math.cos(angle - .44), tip.y - 8 * Math.sin(angle - .44));
  context.lineTo(tip.x - 8 * Math.cos(angle + .44), tip.y - 8 * Math.sin(angle + .44));
  context.closePath();
  context.fill();
}

function draw(active, senders) {
  if (!context) return;
  const base = map.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(base.width * scale);
  canvas.height = Math.round(base.height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  const colors = { account: '#45AFB6', execution: '#12384A', decision: '#B8823C' };
  const everything = active.size === edges.length;
  // Draw inactive edges first so active ones sit on top.
  const ordered = [...edges].sort((x, y) => active.has(x.id) - active.has(y.id));
  for (const edge of ordered) {
    const points = path(edge, base);
    const on = active.has(edge.id);
    const color = on ? colors[edge.kind] : (everything ? '#B9C4C7' : '#E3E7E8');
    context.strokeStyle = color;
    context.lineWidth = on && !everything ? 2.4 : 1.4;
    context.setLineDash(edge.kind === 'decision' ? [4, 4] : []);
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach(point => context.lineTo(point.x, point.y));
    context.stroke();
    const sender = senders?.get(edge.id);
    if (!sender || !on || sender === 'both' || sender === edge.to) arrow(points[0], points[1], color);
    if (!sender || !on || sender === 'both' || sender === edge.from) arrow(points.at(-1), points.at(-2), color);
  }
}

function render() {
  const role = hovered ?? pinned;
  const current = role || step === null ? null : steps[step];
  const active = new Set(role ? focusEdges(role) : current ? current.flows.map(([id]) => id) : edges.map(e => e.id));
  const senders = current ? new Map(current.flows) : null;
  const visible = new Set([...active].flatMap(id => [edgeById[id].from, edgeById[id].to]));
  const speakers = new Set(current ? current.flows.map(([id, from]) => from === 'both' ? [edgeById[id].from, edgeById[id].to] : [from]).flat() : []);
  for (const [key, node] of Object.entries(nodes)) {
    node.classList.toggle('is-selected', key === role || speakers.has(key));
    node.classList.toggle('is-dim', !visible.has(key));
    node.setAttribute('aria-pressed', String(key === pinned));
  }
  const filtering = Boolean(role || current);
  for (const lane of lanes) {
    const inFlow = [...lane.querySelectorAll('[data-role]')].some(n => visible.has(n.dataset.role));
    lane.classList.toggle('is-dim', filtering && !inFlow);
    lane.classList.toggle('is-active', filtering && inFlow);
  }

  const info = roles[role];
  detailLabel.textContent = info ? info.label : current ? `HANDOFF ${step + 1} OF ${steps.length}` : 'OVERVIEW';
  detailTitle.textContent = info?.title ?? current?.title ?? 'One POC, one EL per department';
  detailSummary.textContent = info?.summary ?? current?.text ??
    'The POC talks to the EL of each department. Each EL briefs its own E1 and E2 and brings in its GL only when a department decision is needed. Hover over any role to trace its flow.';
  detailRoutes.replaceChildren();
  for (const [label, description] of info?.routes ?? []) {
    const item = document.createElement('li');
    const heading = document.createElement('strong');
    heading.textContent = label;
    item.append(heading, description);
    detailRoutes.append(item);
  }

  stepButtons.forEach((button, index) => {
    if (index === step) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  previous.disabled = step === null || step === 0;
  next.disabled = step === steps.length - 1;
  next.textContent = step === null ? 'Start walkthrough →' : 'Next handoff →';
  draw(active, senders);
}

for (const [role, node] of Object.entries(nodes)) {
  node.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = role;
    settle();
    render();
  });
  node.addEventListener('pointerleave', () => {
    hovered = null;
    render();
  });
  node.addEventListener('click', () => {
    pinned = pinned === role ? null : role;
    settle();
    render();
  });
}
document.querySelector('#reset').addEventListener('click', () => showStep(null));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') showStep(null);
});
function moveStep(offset) {
  let index = (step ?? -1) + offset;
  if (steps[index]?.optional) index += offset;
  showStep(index);
}
previous.addEventListener('click', () => moveStep(-1));
next.addEventListener('click', () => moveStep(1));
new ResizeObserver(render).observe(map);
stacked.addEventListener('change', render);
render();
