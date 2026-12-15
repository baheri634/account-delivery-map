const roles = {
  client: {
    title: 'Client team',
    summary: 'The client shares objectives, constraints, feedback and approvals with the account POC.',
    routes: [['Client ↔ POC', 'The POC receives the request and returns the decision, timing and confirmed outcome.']]
  },
  poc: {
    title: 'Account owner',
    summary: 'The POC owns the client conversation. The EL is their window into what Performance is doing for this account.',
    routes: [
      ['Client → POC → EL', 'Pass along the objective, what the client actually asked for, approval constraints and the needed-by date.'],
      ['EL → POC → Client', 'Bring back progress, blockers, timing and the confirmed deliverable. The POC closes the loop with the client.'],
      ['EL → GL, when needed', 'Escalate the relevant growth, reporting or execution decision.'],
      ['EL → E1 and E2', 'Give both execution roles the complete brief and their next actions.']
    ]
  },
  el: {
    title: 'Execution Lead',
    summary: 'The EL represents the department’s account work to the POC and owns the flow of information inside the department.',
    routes: [
      ['POC ↔ EL', 'Receive the client context. Return the plan, progress, risks and outcome.'],
      ['EL ↔ GL, when needed', 'Bring the relevant growth, reporting or execution decision to the GL and relay the direction back into the work.'],
      ['EL ↔ E1 and E2', 'Send the complete execution brief, ownership and deadlines. Collect status, risks and proof of completion.'],
      ['E1 ↔ Creative EL', 'The EL can see the status of the creative dependency through E1.']
    ]
  },
  gl: {
    title: 'Growth Lead',
    summary: 'The GL is the department head for growth direction, reporting standards and execution decisions that need senior judgment.',
    routes: [['GL ↔ EL', 'The EL supplies the relevant decision and account context. The GL returns direction, a priority call or the escalation outcome.']]
  },
  e1: {
    title: 'Execution owner',
    summary: 'E1 owns Performance execution and coordinates specs with the Creative EL in this example.',
    routes: [
      ['EL ↔ E1', 'Receive the full brief. Report progress, blockers and the verified outcome to the EL.'],
      ['E1 ↔ Creative EL', 'Provide the campaign brief, formats and deadline. Receive the approved asset version or a revised ETA.']
    ]
  },
  e2: {
    title: 'Execution support',
    summary: 'E2 receives the full context and carries out assigned campaign checks or supporting work.',
    routes: [['EL ↔ E2', 'Receive the brief and specific tasks. Return QA results, updates or blockers to the EL.']]
  },
  creative: {
    title: 'Creative Execution Lead',
    summary: 'The POC briefs the Creative EL directly. Performance coordinates production specs and asset readiness with that EL.',
    routes: [['POC ↔ Creative EL', 'Share client context, approvals and status. The Account overview shows this direct handoff.'], ['Creative EL ↔ Performance E1', 'Confirm formats, asset version, approval state and revised ETA. Creative assigns work to its own E1 and E2.']]
  }
};

const edges = [
  { id: 'client-poc', from: 'client', to: 'poc', kind: 'account' },
  { id: 'poc-el', from: 'poc', to: 'el', kind: 'account' },
  { id: 'el-gl', from: 'el', to: 'gl', kind: 'decision' },
  { id: 'el-e1', from: 'el', to: 'e1', kind: 'execution' },
  { id: 'el-e2', from: 'el', to: 'e2', kind: 'execution' },
  { id: 'poc-creative', from: 'poc', to: 'creative', kind: 'account' },
  { id: 'e1-creative', from: 'e1', to: 'creative', kind: 'execution' }
];
const focusEdges = {
  client: ['client-poc', 'poc-el'],
  poc: ['client-poc', 'poc-el', 'poc-creative', 'el-gl', 'el-e1', 'el-e2'],
  el: ['poc-el', 'el-gl', 'el-e1', 'el-e2', 'e1-creative'],
  gl: ['el-gl'],
  e1: ['el-e1', 'e1-creative'],
  e2: ['el-e2'],
  creative: ['poc-creative', 'e1-creative']
};
const steps = [
  { title: 'Client request', edge: 'client-poc', from: 'client', text: 'The client asks for a local ad to drive store visits. They give the POC the location, offer, budget constraints, needed-by date and approval contact.' },
  { title: 'POC briefs EL', edge: 'poc-el', from: 'poc', text: 'The POC passes the client objective, complete request and deadline to the Performance EL. The EL confirms timing or flags missing information.' },
  { title: 'Execution brief', edge: 'el-e1', extra: 'el-e2', from: 'el', text: 'The EL gives E1 and E2 the complete execution brief. In this example E1 owns campaign setup and coordinates creative requirements, while E2 checks the location, offer, landing destination and launch readiness.' },
  { title: 'Creative handoff', edge: 'poc-creative', extra: 'e1-creative', both: true, from: 'e1', text: 'The POC briefs the Creative EL in parallel. Performance E1 confirms ad specs and deadline with the Creative EL, who assigns the work to Creative E1/E2 and returns the version or ETA. If Copy is scoped separately, the POC briefs the Copy EL directly.' },
  { title: 'Status to EL', edge: 'el-e1', extra: 'el-e2', from: 'e1', extraFrom: 'e2', text: 'E1 and E2 report to the EL with the asset version, QA checks or blockers. The Performance EL updates the POC on campaign readiness, and the Creative EL gives the POC a direct production update.' },
  { title: 'GL if needed', edge: 'el-gl', both: true, from: 'el', optional: true, text: 'If a late asset threatens launch or a growth, budget or reporting decision is needed, the EL brings the relevant issue to the GL. The GL returns a priority, resource or timing decision. Skip this handoff when the EL can resolve the issue directly.' },
  { title: 'Client approval', edge: 'poc-el', extra: 'client-poc', additional: 'poc-creative', both: true, from: 'el', text: 'The Creative EL shares the checked asset with the POC. The POC obtains any required client approval, passes the approved version or changes directly to the Creative EL, and keeps the Performance EL informed.' },
  { title: 'Launch confirmation', edge: 'el-e1', extra: 'el-e2', from: 'e1', extraFrom: 'e2', text: 'With the required approval recorded, E1 launches the approved version. E2 completes the assigned checks. Both report back to the EL with the launch time, ad reference or any exception.' },
  { title: 'Client update', edge: 'poc-el', extra: 'client-poc', from: 'el', extraFrom: 'poc', text: 'The EL gives the POC the verified launch time and ad reference, or a blocker with revised timing. The POC closes the loop with the client and relays any feedback.' }
];

const map = document.querySelector('#map');
const canvas = map.querySelector('canvas');
const context = canvas.getContext('2d');
const nodes = Object.fromEntries([...map.querySelectorAll('[data-role]')].map(node => [node.dataset.role, node]));
const viewButtons = [...document.querySelectorAll('[data-view]')];
const overview = document.querySelector('#account-overview');
const teamMap = document.querySelector('#team-map');
const detailLabel = document.querySelector('#detail-label');
const detailTitle = document.querySelector('#detail-title');
const detailSummary = document.querySelector('#detail-summary');
const detailRoutes = document.querySelector('#detail-routes');
const stepList = document.querySelector('#steps');
const example = document.querySelector('#example');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
let view = 'overview';
let pinned = null;
let hovered = null;
let step = null;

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

function showStep(index) {
  step = index;
  pinned = null;
  hovered = null;
  render();
}

function setView(name) {
  view = name;
  example.hidden = name !== 'keemti';
  overview.hidden = name !== 'overview';
  teamMap.hidden = name === 'overview';
  resetDepartmentFocus();
  viewButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === name)));
  document.querySelector('#map-title').textContent = name === 'keemti' ? 'Keemti Hyperlocal · Example' : 'Performance team';
  showStep(name === 'keemti' ? 0 : null);
}

function screenRect(node, base) {
  const box = node.getBoundingClientRect();
  return { x: box.left - base.left + box.width / 2, y: box.top - base.top + box.height / 2, w: box.width, h: box.height };
}

function anchor(node, other) {
  const dx = other.x - node.x;
  const dy = other.y - node.y;
  const scale = Math.min((node.w / 2 + 4) / Math.abs(dx), (node.h / 2 + 4) / Math.abs(dy));
  return { x: node.x + dx * scale, y: node.y + dy * scale };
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

function draw(active, current) {
  if (!context) return;
  const base = map.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(base.width * scale);
  canvas.height = Math.round(base.height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  const colors = { account: '#8ac9ff', execution: '#d3f474', decision: '#e7b47b' };

  for (const edge of edges) {
    const a = screenRect(nodes[edge.from], base);
    const b = screenRect(nodes[edge.to], base);
    let points = [anchor(a, b), anchor(b, a)];
    if (edge.id === 'el-e2' && window.matchMedia('(max-width: 550px)').matches) {
      points = [{ x: a.x + a.w / 2 + 3, y: a.y }, { x: base.width - 5, y: a.y },
        { x: base.width - 5, y: b.y }, { x: b.x + b.w / 2 + 3, y: b.y }];
    }
    if (edge.id === 'poc-creative' && window.matchMedia('(max-width: 550px)').matches) {
      const gapY = a.y + a.h / 2 + 12;
      points = [{ x: a.x - a.w / 4, y: a.y + a.h / 2 + 3 }, { x: a.x - a.w / 4, y: gapY },
        { x: 5, y: gapY }, { x: 5, y: b.y }, { x: b.x - b.w / 2 - 3, y: b.y }];
    }
    const color = active.has(edge.id) ? colors[edge.kind] : '#59625b';
    context.strokeStyle = color;
    context.lineWidth = active.has(edge.id) ? 1.8 : 1;
    context.setLineDash(edge.kind === 'decision' ? [4, 4] : []);
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach(point => context.lineTo(point.x, point.y));
    context.stroke();

    const sender = edge.id === current?.extra ? current.extraFrom ?? current.from : current?.from;
    if (!current || !active.has(edge.id) || current.both || sender === edge.to) {
      arrow(points[0], points[1], color);
    }
    if (!current || !active.has(edge.id) || current.both || sender === edge.from) {
      arrow(points.at(-1), points.at(-2), color);
    }
  }
}

function render() {
  const role = hovered ?? pinned;
  const current = step === null ? null : steps[step];
  const route = role ? null : current;
  const active = new Set(role ? focusEdges[role] : route ? [route.edge, route.extra, route.additional] : edges.map(e => e.id));
  const visible = new Set(edges.filter(edge => active.has(edge.id)).flatMap(edge => [edge.from, edge.to]));
  for (const [key, node] of Object.entries(nodes)) {
    node.classList.toggle('is-selected', key === role || key === route?.from);
    node.classList.toggle('is-dim', !visible.has(key));
    node.classList.toggle('is-downstream', role === 'poc' && ['gl', 'e1', 'e2'].includes(key));
    node.setAttribute('aria-pressed', String(key === pinned));
  }

  const info = roles[role];
  detailLabel.textContent = info ? role.toUpperCase() : route ? 'CURRENT HANDOFF' : 'OVERVIEW';
  detailTitle.textContent = info?.title ?? route?.title ?? 'The EL connects both sides';
  detailSummary.textContent = info?.summary ?? route?.text ??
    'Client context and account updates move through the POC and EL. The EL coordinates execution and involves the GL when a department decision is needed.';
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
  const stepText = document.querySelector('#step-text');
  const walkthroughText = current?.text ?? 'Choose a handoff or select Next handoff to begin.';
  if (stepText.textContent !== walkthroughText) stepText.textContent = walkthroughText;
  draw(active, route);
}

for (const [role, node] of Object.entries(nodes)) {
  node.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = role;
    render();
  });
  node.addEventListener('pointerleave', () => {
    hovered = null;
    render();
  });
  node.addEventListener('click', () => {
    pinned = pinned === role ? null : role;
    hovered = null;
    render();
  });
}
viewButtons.forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
function resetFocus() {
  if (view === 'overview') resetDepartmentFocus();
  else showStep(null);
}
document.querySelector('#reset').addEventListener('click', resetFocus);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') resetFocus();
});
function moveStep(offset) {
  let index = (step ?? -1) + offset;
  if (steps[index]?.optional) index += offset;
  showStep(index);
}
previous.addEventListener('click', () => moveStep(-1));
next.addEventListener('click', () => moveStep(1));
const departments = [
  { key: 'retention', title: 'Retention' },
  { key: 'paid', title: 'Paid Media' },
  { key: 'creative', title: 'Creative' },
  { key: 'copy', title: 'Copy' }
];
const departmentRoles = [
  ['el', 'Execution Lead'],
  ['gl', 'Growth Lead'],
  ['e1', 'Execution owner'],
  ['e2', 'Execution support']
];
const overviewIntro = 'The POC exchanges briefs and updates directly with the Retention, Paid Media and Creative ELs. Copy has its own delivery structure. When Copy has a separate commitment, the POC also works directly with its EL.';
const lanes = document.querySelector('#department-lanes');
const departmentDetail = document.querySelector('#department-detail');
let departmentPinned = null;
let departmentHovered = null;

for (const department of departments) {
  const lane = document.createElement('article');
  lane.className = 'department';
  lane.dataset.department = department.key;
  lane.innerHTML = `
    <h3>${department.title}</h3>
    <p class="department-route">${department.key === 'copy' ? 'POC ↔ EL when separately scoped' : 'POC ↔ EL'}</p>
    <div class="department-roles">
      ${departmentRoles.map(([key, title]) =>
        `<button type="button" data-department-role="${department.key}:${key}" aria-label="${department.title} ${title}" aria-pressed="false"><span>${key.toUpperCase()}</span>${title}</button>`
      ).join('')}
    </div>`;
  lanes.append(lane);
}

const departmentButtons = [...overview.querySelectorAll('[data-department-role]')];

function departmentSummary(lane, role) {
  if (!role || role === 'poc') return overviewIntro;
  const title = departments.find(department => department.key === lane).title;
  const descriptions = {
    el: 'EL exchanges client context and account status with the POC, brings relevant growth, reporting or execution decisions to the GL when needed, and briefs E1 and E2 in full.',
    gl: 'GL discusses department growth, reporting or execution decisions with the EL when needed. The EL takes that direction back into account delivery.',
    e1: 'E1 receives the full brief from the EL, owns the assigned execution, and reports progress, blockers and completed work to the EL.',
    e2: 'E2 receives the full brief and assigned checks from the EL, and reports progress, QA or blockers back to the EL.'
  };
  return title + ' ' + descriptions[role];
}

function renderDepartments() {
  const active = departmentHovered ?? departmentPinned;
  const [lane, role] = active?.split(':') ?? [];
  for (const button of departmentButtons) {
    const key = button.dataset.departmentRole;
    const [buttonLane, buttonRole] = key.split(':');
    const directPoc = role === 'poc' && buttonRole === 'el';
    const sameLane = buttonLane === lane && (role === 'el' || buttonRole === 'el');
    const directToPoc = role === 'el' && buttonRole === 'poc';
    const dim = active && key !== active && !directPoc && !sameLane && !directToPoc;
    button.classList.toggle('is-dim', Boolean(dim));
    button.classList.toggle('is-selected', key === active);
    button.setAttribute('aria-pressed', String(key === departmentPinned));
  }
  for (const card of lanes.children) {
    card.querySelector('.department-route').classList.toggle('is-dim',
      Boolean(active && role !== 'poc' && !(role === 'el' && card.dataset.department === lane)));
  }
  departmentDetail.textContent = departmentSummary(lane, role);
}

function resetDepartmentFocus() {
  departmentPinned = null;
  departmentHovered = null;
  renderDepartments();
}

for (const button of departmentButtons) {
  const key = button.dataset.departmentRole;
  button.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    departmentHovered = key;
    renderDepartments();
  });
  button.addEventListener('pointerleave', () => {
    departmentHovered = null;
    renderDepartments();
  });
  button.addEventListener('click', () => {
    departmentPinned = departmentPinned === key ? null : key;
    departmentHovered = null;
    renderDepartments();
  });
}

new ResizeObserver(render).observe(map);
setView(view);
