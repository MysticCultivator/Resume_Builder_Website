requireAuthOrRedirect();

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
let editingId = sessionStorage.getItem('rb_editing_id') || null;
let idCounter = 0;
const nextId = () => `row_${Date.now()}_${idCounter++}`;

const state = {
  personal: { fullName: '', email: '', phone: '', location: '', summary: '' },
  education: [],
  skills: [],
  projects: [],
  experience: []
};

// ---------------------------------------------------------------------------
// Personal info binding
// ---------------------------------------------------------------------------
const personalFields = ['fullName', 'email', 'phone', 'location', 'summary'];
personalFields.forEach((field) => {
  const el = document.getElementById(`p_${field}`);
  el.addEventListener('input', () => {
    state.personal[field] = el.value;
    renderPreview();
  });
});

// ---------------------------------------------------------------------------
// Generic helpers for repeatable sections
// ---------------------------------------------------------------------------
function addRow(section, defaults) {
  state[section].push({ id: nextId(), ...defaults });
  renderSection(section);
  renderPreview();
}

function removeRow(section, id) {
  state[section] = state[section].filter((item) => item.id !== id);
  renderSection(section);
  renderPreview();
}

function updateRow(section, id, field, value) {
  const item = state[section].find((r) => r.id === id);
  if (item) item[field] = value;
  renderPreview();
}

// ---------------------------------------------------------------------------
// Education
// ---------------------------------------------------------------------------
function renderEducation() {
  const container = document.getElementById('educationList');
  container.innerHTML = '';
  state.education.forEach((edu) => {
    const row = document.createElement('div');
    row.className = 'border border-gray-200 rounded-lg p-3 space-y-2 relative';
    row.innerHTML = `
      <button class="removeBtn absolute top-2 right-2 text-gray-400 hover:text-red-500 text-xs">✕</button>
      <div class="grid sm:grid-cols-2 gap-2">
        <input class="form-input" data-field="school" placeholder="School / College" value="${esc(edu.school)}" />
        <input class="form-input" data-field="degree" placeholder="Degree" value="${esc(edu.degree)}" />
        <input class="form-input" data-field="year" placeholder="Graduation Year" value="${esc(edu.year)}" />
        <input class="form-input" data-field="details" placeholder="Academic details (GPA, honors...)" value="${esc(edu.details)}" />
      </div>
    `;
    row.querySelectorAll('[data-field]').forEach((input) => {
      input.addEventListener('input', () => updateRow('education', edu.id, input.dataset.field, input.value));
    });
    row.querySelector('.removeBtn').addEventListener('click', () => removeRow('education', edu.id));
    container.appendChild(row);
  });
}

// ---------------------------------------------------------------------------
// Skills
// ---------------------------------------------------------------------------
function renderSkills() {
  const container = document.getElementById('skillsList');
  container.innerHTML = '';
  state.skills.forEach((skill) => {
    const row = document.createElement('div');
    row.className = 'flex items-center gap-2';
    row.innerHTML = `
      <input class="form-input flex-1" data-field="name" placeholder="Skill (e.g. JavaScript, Teamwork)" value="${esc(skill.name)}" />
      <select class="form-input !w-36" data-field="category">
        <option value="Technical" ${skill.category === 'Technical' ? 'selected' : ''}>Technical</option>
        <option value="Soft" ${skill.category === 'Soft' ? 'selected' : ''}>Soft Skill</option>
      </select>
      <button class="removeBtn text-gray-400 hover:text-red-500 text-xs px-2">✕</button>
    `;
    row.querySelectorAll('[data-field]').forEach((input) => {
      input.addEventListener('input', () => updateRow('skills', skill.id, input.dataset.field, input.value));
      input.addEventListener('change', () => updateRow('skills', skill.id, input.dataset.field, input.value));
    });
    row.querySelector('.removeBtn').addEventListener('click', () => removeRow('skills', skill.id));
    container.appendChild(row);
  });
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------
function renderProjects() {
  const container = document.getElementById('projectsList');
  container.innerHTML = '';
  state.projects.forEach((proj) => {
    const row = document.createElement('div');
    row.className = 'border border-gray-200 rounded-lg p-3 space-y-2 relative';
    row.innerHTML = `
      <button class="removeBtn absolute top-2 right-2 text-gray-400 hover:text-red-500 text-xs">✕</button>
      <input class="form-input" data-field="title" placeholder="Project Title" value="${esc(proj.title)}" />
      <textarea class="form-input" rows="2" data-field="description" placeholder="Short description">${esc(proj.description)}</textarea>
      <input class="form-input" data-field="tech" placeholder="Technologies used (comma separated)" value="${esc(proj.tech)}" />
    `;
    row.querySelectorAll('[data-field]').forEach((input) => {
      input.addEventListener('input', () => updateRow('projects', proj.id, input.dataset.field, input.value));
    });
    row.querySelector('.removeBtn').addEventListener('click', () => removeRow('projects', proj.id));
    container.appendChild(row);
  });
}

// ---------------------------------------------------------------------------
// Experience / Achievements
// ---------------------------------------------------------------------------
function renderExperience() {
  const container = document.getElementById('experienceList');
  container.innerHTML = '';
  state.experience.forEach((exp) => {
    const row = document.createElement('div');
    row.className = 'border border-gray-200 rounded-lg p-3 space-y-2 relative';
    row.innerHTML = `
      <button class="removeBtn absolute top-2 right-2 text-gray-400 hover:text-red-500 text-xs">✕</button>
      <div class="grid sm:grid-cols-2 gap-2">
        <input class="form-input" data-field="role" placeholder="Role / Title (Internship, Job, Certification...)" value="${esc(exp.role)}" />
        <input class="form-input" data-field="organization" placeholder="Organization" value="${esc(exp.organization)}" />
        <input class="form-input sm:col-span-2" data-field="duration" placeholder="Duration (e.g. Jun 2024 - Aug 2024)" value="${esc(exp.duration)}" />
      </div>
      <textarea class="form-input" rows="2" data-field="description" placeholder="Description / key achievements">${esc(exp.description)}</textarea>
    `;
    row.querySelectorAll('[data-field]').forEach((input) => {
      input.addEventListener('input', () => updateRow('experience', exp.id, input.dataset.field, input.value));
    });
    row.querySelector('.removeBtn').addEventListener('click', () => removeRow('experience', exp.id));
    container.appendChild(row);
  });
}

function renderSection(section) {
  ({
    education: renderEducation,
    skills: renderSkills,
    projects: renderProjects,
    experience: renderExperience
  })[section]();
}

function esc(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// "+ Add" buttons
document.querySelectorAll('[data-add]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const type = btn.dataset.add;
    if (type === 'education') addRow('education', { school: '', degree: '', year: '', details: '' });
    if (type === 'skill') addRow('skills', { name: '', category: 'Technical' });
    if (type === 'project') addRow('projects', { title: '', description: '', tech: '' });
    if (type === 'experience') addRow('experience', { role: '', organization: '', duration: '', description: '' });
  });
});

// ---------------------------------------------------------------------------
// Live preview rendering
// ---------------------------------------------------------------------------
function renderPreview() {
  const p = state.personal;
  const contactBits = [p.email, p.phone, p.location].filter(Boolean).join('  •  ');

  const educationHtml = state.education.map((e) => `
    <div class="mb-2">
      <div class="flex justify-between items-baseline">
        <span class="font-semibold">${esc(e.school) || 'School / College'}</span>
        <span class="text-sm text-gray-500">${esc(e.year)}</span>
      </div>
      <div class="text-sm text-gray-700">${esc(e.degree)}</div>
      ${e.details ? `<div class="text-sm text-gray-500">${esc(e.details)}</div>` : ''}
    </div>`).join('');

  const technical = state.skills.filter((s) => s.category === 'Technical' && s.name).map((s) => esc(s.name));
  const soft = state.skills.filter((s) => s.category === 'Soft' && s.name).map((s) => esc(s.name));
  const skillsHtml = `
    ${technical.length ? `<div class="mb-1"><span class="font-semibold text-sm">Technical: </span><span class="text-sm text-gray-700">${technical.join(', ')}</span></div>` : ''}
    ${soft.length ? `<div><span class="font-semibold text-sm">Soft Skills: </span><span class="text-sm text-gray-700">${soft.join(', ')}</span></div>` : ''}
  `;

  const projectsHtml = state.projects.map((proj) => `
    <div class="mb-3">
      <div class="font-semibold">${esc(proj.title) || 'Project Title'}</div>
      ${proj.description ? `<div class="text-sm text-gray-700">${esc(proj.description)}</div>` : ''}
      ${proj.tech ? `<div class="text-xs text-gray-500 italic mt-0.5">Tech: ${esc(proj.tech)}</div>` : ''}
    </div>`).join('');

  const experienceHtml = state.experience.map((exp) => `
    <div class="mb-3">
      <div class="flex justify-between items-baseline">
        <span class="font-semibold">${esc(exp.role) || 'Role'} ${exp.organization ? `— ${esc(exp.organization)}` : ''}</span>
        <span class="text-sm text-gray-500">${esc(exp.duration)}</span>
      </div>
      ${exp.description ? `<div class="text-sm text-gray-700">${esc(exp.description)}</div>` : ''}
    </div>`).join('');

  document.getElementById('resumePreview').innerHTML = `
    <div class="text-center mb-5 border-b border-gray-300 pb-4">
      <h1 class="text-2xl font-bold text-gray-900">${esc(p.fullName) || 'Your Name'}</h1>
      <div class="text-sm text-gray-500 mt-1">${contactBits}</div>
    </div>

    ${p.summary ? `<div class="mb-5"><h2 class="text-sm font-bold uppercase tracking-wide text-indigo-700 mb-1">Summary</h2><p class="text-sm text-gray-700">${esc(p.summary)}</p></div>` : ''}

    ${state.education.length ? `<div class="mb-5"><h2 class="text-sm font-bold uppercase tracking-wide text-indigo-700 mb-2">Education</h2>${educationHtml}</div>` : ''}

    ${state.skills.length ? `<div class="mb-5"><h2 class="text-sm font-bold uppercase tracking-wide text-indigo-700 mb-2">Skills</h2>${skillsHtml}</div>` : ''}

    ${state.experience.length ? `<div class="mb-5"><h2 class="text-sm font-bold uppercase tracking-wide text-indigo-700 mb-2">Experience / Achievements</h2>${experienceHtml}</div>` : ''}

    ${state.projects.length ? `<div class="mb-5"><h2 class="text-sm font-bold uppercase tracking-wide text-indigo-700 mb-2">Projects</h2>${projectsHtml}</div>` : ''}
  `;
}

// ---------------------------------------------------------------------------
// Load existing resume (edit mode)
// ---------------------------------------------------------------------------
async function loadExisting() {
  if (!editingId) {
    // Start with one blank row per repeatable section for convenience
    addRow('education', { school: '', degree: '', year: '', details: '' });
    addRow('skills', { name: '', category: 'Technical' });
    renderPreview();
    return;
  }
  try {
    const { resume } = await apiFetch(`/resumes/${editingId}`);
    document.getElementById('resumeTitle').value = resume.title;
    Object.assign(state.personal, resume.data.personal || {});
    personalFields.forEach((f) => { document.getElementById(`p_${f}`).value = state.personal[f] || ''; });

    state.education = (resume.data.education || []).map((e) => ({ id: nextId(), ...e }));
    state.skills = (resume.data.skills || []).map((s) => ({ id: nextId(), ...s }));
    state.projects = (resume.data.projects || []).map((p) => ({ id: nextId(), ...p }));
    state.experience = (resume.data.experience || []).map((e) => ({ id: nextId(), ...e }));

    renderSection('education');
    renderSection('skills');
    renderSection('projects');
    renderSection('experience');
    renderPreview();
  } catch (err) {
    alert(err.message);
    window.location.href = 'dashboard.html';
  }
}

// ---------------------------------------------------------------------------
// Save
// ---------------------------------------------------------------------------
function stripIds(section) {
  return state[section].map(({ id, ...rest }) => rest);
}

document.getElementById('saveBtn').addEventListener('click', async () => {
  const status = document.getElementById('saveStatus');
  const title = document.getElementById('resumeTitle').value.trim() || 'Untitled Resume';
  const payload = {
    title,
    data: {
      personal: state.personal,
      education: stripIds('education'),
      skills: stripIds('skills'),
      projects: stripIds('projects'),
      experience: stripIds('experience')
    }
  };

  status.textContent = 'Saving...';
  try {
    if (editingId) {
      await apiFetch(`/resumes/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      const { resume } = await apiFetch('/resumes', { method: 'POST', body: JSON.stringify(payload) });
      editingId = resume.id;
      sessionStorage.setItem('rb_editing_id', editingId);
    }
    status.textContent = 'Saved ✓';
    setTimeout(() => (status.textContent = ''), 2000);
  } catch (err) {
    status.textContent = '';
    alert(err.message);
  }
});

// ---------------------------------------------------------------------------
// PDF export (client-side, via html2pdf.js)
// ---------------------------------------------------------------------------
document.getElementById('downloadBtn').addEventListener('click', () => {
  const element = document.getElementById('resumePreview');
  const fileName = (state.personal.fullName || 'resume').trim().replace(/\s+/g, '_') + '.pdf';

  const opt = {
    margin: 0.4,
    filename: fileName,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
  };

  html2pdf().set(opt).from(element).save();
});

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------
loadExisting();
