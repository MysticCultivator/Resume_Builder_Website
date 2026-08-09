requireAuthOrRedirect();

const user = getStoredUser();
if (user) document.getElementById('userLabel').textContent = `Hi, ${user.username}`;

document.getElementById('logoutBtn').addEventListener('click', () => {
  clearToken();
  window.location.href = 'login.html';
});

document.getElementById('newResumeBtn').addEventListener('click', () => {
  sessionStorage.removeItem('rb_editing_id');
  window.location.href = 'builder.html';
});

function formatDate(iso) {
  const d = new Date(iso.replace(' ', 'T') + 'Z');
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function resumeCard(resume) {
  const name = resume.data?.personal?.fullName || 'Untitled';
  const div = document.createElement('div');
  div.className = 'card p-5 flex flex-col justify-between';
  div.innerHTML = `
    <div>
      <h3 class="font-semibold text-gray-900 truncate">${resume.title}</h3>
      <p class="text-sm text-gray-500 mt-1 truncate">${name}</p>
      <p class="text-xs text-gray-400 mt-2">Updated ${formatDate(resume.updatedAt)}</p>
    </div>
    <div class="flex gap-2 mt-4">
      <button class="editBtn btn-primary flex-1 py-2 rounded-lg text-sm font-medium">Edit</button>
      <button class="deleteBtn btn-secondary px-3 py-2 rounded-lg text-sm font-medium">Delete</button>
    </div>
  `;
  div.querySelector('.editBtn').addEventListener('click', () => {
    sessionStorage.setItem('rb_editing_id', resume.id);
    window.location.href = 'builder.html';
  });
  div.querySelector('.deleteBtn').addEventListener('click', async () => {
    if (!confirm(`Delete "${resume.title}"? This cannot be undone.`)) return;
    try {
      await apiFetch(`/resumes/${resume.id}`, { method: 'DELETE' });
      loadResumes();
    } catch (err) {
      alert(err.message);
    }
  });
  return div;
}

async function loadResumes() {
  const grid = document.getElementById('resumeGrid');
  const empty = document.getElementById('emptyState');
  grid.innerHTML = '';
  try {
    const { resumes } = await apiFetch('/resumes');
    if (resumes.length === 0) {
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');
    resumes.forEach((r) => grid.appendChild(resumeCard(r)));
  } catch (err) {
    if (err.message.includes('token')) window.location.href = 'login.html';
    else alert(err.message);
  }
}

loadResumes();
