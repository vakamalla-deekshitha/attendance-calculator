// ===== Attendance Calculator - script.js =====

// --- Data Layer ---
const STORAGE_KEY = 'attendanceCalc_subjects';

function getSubjects() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveSubjects(subjects) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
}

// --- Utility Functions ---
function calcPercent(attended, total) {
    if (total === 0) return 0;
    return (attended / total) * 100;
}

function getStatus(percent) {
    if (percent >= 85) return 'safe';
    if (percent >= 75) return 'warning';
    return 'danger';
}

function getStatusLabel(status) {
    if (status === 'safe') return 'Safe';
    if (status === 'warning') return 'Warning';
    return 'Danger';
}

function getStatusColor(status) {
    if (status === 'safe') return '#10b981';
    if (status === 'warning') return '#f59e0b';
    return '#ef4444';
}

function getAdvisory(attended, total) {
    const percent = calcPercent(attended, total);

    if (percent >= 75) {
        // Calculate how many classes can be skipped while staying >= 75%
        let canSkip = 0;
        let futureTotal = total;
        let futureAttended = attended;
        while (calcPercent(futureAttended, futureTotal + 1) >= 75) {
            futureTotal++;
            canSkip++;
        }
        if (canSkip === 0) {
            return { text: 'Cannot skip any more classes!', type: 'warning' };
        }
        return { text: `Can skip ${canSkip} more class${canSkip > 1 ? 'es' : ''}`, type: 'safe' };
    } else {
        // Calculate how many classes need to attend to reach 75%
        let need = 0;
        let futureTotal = total;
        let futureAttended = attended;
        while (calcPercent(futureAttended, futureTotal) < 75) {
            futureTotal++;
            futureAttended++;
            need++;
            if (need > 1000) break; // safety
        }
        return { text: `Need to attend ${need} more class${need > 1 ? 'es' : ''}`, type: 'danger' };
    }
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    toast.className = 'toast align-items-center border-0';
    if (type === 'danger') toast.classList.add('toast-danger');
    else if (type === 'info') toast.classList.add('toast-info');
    toastMessage.textContent = message;
    const bsToast = new bootstrap.Toast(toast, { delay: 3000 });
    bsToast.show();
}

// --- Subject Colors for Chart ---
const CHART_COLORS = [
    '#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
    '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#06b6d4',
    '#a855f7', '#84cc16', '#e11d48', '#0ea5e9', '#d946ef'
];

function getChartColor(index) {
    return CHART_COLORS[index % CHART_COLORS.length];
}

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
    initForm();
    initClearAll();
    initEditModal();
    updateDashboard();
});

function initForm() {
    document.getElementById('subjectForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('subjectName').value.trim();
        const total = parseInt(document.getElementById('totalClassesInput').value);
        const attended = parseInt(document.getElementById('attendedClassesInput').value);

        if (!name) {
            showToast('Please enter a subject name.', 'danger');
            return;
        }
        if (isNaN(total) || total < 1) {
            showToast('Total classes must be at least 1.', 'danger');
            return;
        }
        if (isNaN(attended) || attended < 0) {
            showToast('Attended classes cannot be negative.', 'danger');
            return;
        }
        if (attended > total) {
            showToast('Attended classes cannot exceed total classes.', 'danger');
            return;
        }

        const subjects = getSubjects();

        // Check for duplicate
        if (subjects.some(s => s.name.toLowerCase() === name.toLowerCase())) {
            showToast('Subject already exists! Edit it instead.', 'danger');
            return;
        }

        subjects.push({
            id: Date.now().toString(),
            name,
            total,
            attended
        });

        saveSubjects(subjects);
        document.getElementById('subjectForm').reset();
        updateDashboard();
        showToast(`${name} added successfully!`);
    });
}

function initClearAll() {
    document.getElementById('clearAllBtn').addEventListener('click', () => {
        if (confirm('Clear all subjects? This cannot be undone.')) {
            saveSubjects([]);
            updateDashboard();
            showToast('All subjects cleared.', 'danger');
        }
    });
}

function initEditModal() {
    document.getElementById('saveEditBtn').addEventListener('click', () => {
        const id = document.getElementById('editId').value;
        const name = document.getElementById('editName').value.trim();
        const total = parseInt(document.getElementById('editTotal').value);
        const attended = parseInt(document.getElementById('editAttended').value);

        if (!name || isNaN(total) || total < 1 || isNaN(attended) || attended < 0 || attended > total) {
            showToast('Please enter valid values.', 'danger');
            return;
        }

        const subjects = getSubjects();
        const index = subjects.findIndex(s => s.id === id);
        if (index !== -1) {
            subjects[index].name = name;
            subjects[index].total = total;
            subjects[index].attended = attended;
            saveSubjects(subjects);
        }

        bootstrap.Modal.getInstance(document.getElementById('editModal')).hide();
        updateDashboard();
        showToast('Subject updated!', 'info');
    });
}

// --- Dashboard Update ---
function updateDashboard() {
    const subjects = getSubjects();
    updateOverallStats(subjects);
    updateOverallProgress(subjects);
    updateChart(subjects);
    updateSubjectCards(subjects);
    updateTable(subjects);
}

function updateOverallStats(subjects) {
    const totalSubjects = subjects.length;
    const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
    const totalClasses = subjects.reduce((sum, s) => sum + s.total, 0);
    const overallPercent = calcPercent(totalAttended, totalClasses);
    const status = getStatus(overallPercent);

    document.getElementById('totalSubjects').textContent = totalSubjects;
    document.getElementById('totalAttended').textContent = totalAttended;
    document.getElementById('totalClasses').textContent = totalClasses;
    document.getElementById('overallPercent').textContent =
        totalClasses > 0 ? `${overallPercent.toFixed(1)}%` : '0%';

    const icon = document.getElementById('overallIcon');
    icon.className = 'stat-icon';
    if (status === 'safe') icon.classList.add('bg-grad-safe');
    else if (status === 'warning') icon.classList.add('bg-grad-warning');
    else icon.classList.add('bg-grad-danger');
}

function updateOverallProgress(subjects) {
    const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
    const totalClasses = subjects.reduce((sum, s) => sum + s.total, 0);
    const percent = calcPercent(totalAttended, totalClasses);
    const status = getStatus(percent);
    const color = getStatusColor(status);

    const bar = document.getElementById('overallBar');
    bar.style.width = `${Math.min(100, percent)}%`;
    bar.style.background = `linear-gradient(90deg, ${color}, ${color}88)`;

    document.getElementById('overallBarLabel').textContent =
        totalClasses > 0 ? `${percent.toFixed(1)}%` : '0%';

    const statusBadge = document.getElementById('overallStatus');
    statusBadge.className = `badge status-badge ${status}`;
    statusBadge.textContent = totalClasses > 0 ? getStatusLabel(status) : '—';
}

// --- Chart ---
let chartInstance = null;

function updateChart(subjects) {
    const ctx = document.getElementById('attendanceChart').getContext('2d');

    if (chartInstance) chartInstance.destroy();

    if (subjects.length === 0) {
        chartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['No subjects added'],
                datasets: [{
                    data: [1],
                    backgroundColor: ['rgba(255,255,255,0.05)'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false }, tooltip: { enabled: false } },
                cutout: '60%'
            }
        });
        return;
    }

    const labels = subjects.map(s => s.name);
    const data = subjects.map(s => calcPercent(s.attended, s.total).toFixed(1));
    const bgColors = subjects.map((s, i) => {
        const status = getStatus(calcPercent(s.attended, s.total));
        return getStatusColor(status) + '40';
    });
    const borderColors = subjects.map(s => {
        const status = getStatus(calcPercent(s.attended, s.total));
        return getStatusColor(status);
    });

    chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{
                data,
                backgroundColor: bgColors,
                borderColor: borderColors,
                borderWidth: 2,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '60%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: '#e2e8f0',
                        font: { family: 'Inter', size: 12 },
                        padding: 15,
                        usePointStyle: true,
                        pointStyleWidth: 10
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(10, 10, 30, 0.95)',
                    titleColor: '#e2e8f0',
                    bodyColor: '#94a3b8',
                    borderColor: 'rgba(99, 102, 241, 0.3)',
                    borderWidth: 1,
                    cornerRadius: 10,
                    padding: 12,
                    callbacks: {
                        label: ctx => `${ctx.label}: ${ctx.raw}%`
                    }
                }
            }
        }
    });
}

// --- Subject Cards ---
function updateSubjectCards(subjects) {
    const container = document.getElementById('subjectCards');

    if (subjects.length === 0) {
        container.innerHTML = '';
        return;
    }

    container.innerHTML = subjects.map(s => {
        const percent = calcPercent(s.attended, s.total);
        const status = getStatus(percent);
        const color = getStatusColor(status);
        const advisory = getAdvisory(s.attended, s.total);

        return `
            <div class="col-md-6 fade-in">
                <div class="subject-card status-${status}">
                    <div class="subject-card-header">
                        <span class="subject-card-name">${s.name}</span>
                        <span class="subject-card-percent" style="color: ${color}">${percent.toFixed(1)}%</span>
                    </div>
                    <div class="subject-card-stats">
                        <span class="subject-card-stat">Attended: <strong>${s.attended}</strong></span>
                        <span class="subject-card-stat">Total: <strong>${s.total}</strong></span>
                        <span class="subject-card-stat">Missed: <strong>${s.total - s.attended}</strong></span>
                    </div>
                    <div class="subject-mini-progress">
                        <div class="bar" style="width: ${Math.min(100, percent)}%; background: linear-gradient(90deg, ${color}, ${color}88);"></div>
                    </div>
                    <div class="subject-card-advisory advisory-text ${advisory.type}">
                        <i class="bi bi-${advisory.type === 'safe' ? 'check-circle' : advisory.type === 'warning' ? 'exclamation-triangle' : 'x-circle'} me-1"></i>
                        ${advisory.text}
                    </div>
                </div>
            </div>`;
    }).join('');
}

// --- Table ---
function updateTable(subjects) {
    const tbody = document.getElementById('subjectsBody');

    if (subjects.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-muted py-4">
                    <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                    No subjects added yet. Add your first subject above!
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = subjects.map(s => {
        const percent = calcPercent(s.attended, s.total);
        const status = getStatus(percent);
        const color = getStatusColor(status);
        const advisory = getAdvisory(s.attended, s.total);

        return `
            <tr>
                <td><strong class="text-white">${s.name}</strong></td>
                <td>${s.attended}</td>
                <td>${s.total}</td>
                <td>
                    <span class="att-percent" style="color: ${color}">${percent.toFixed(1)}%</span>
                </td>
                <td>
                    <span class="status-badge ${status}">${getStatusLabel(status)}</span>
                </td>
                <td>
                    <span class="advisory-text ${advisory.type}">
                        ${advisory.text}
                    </span>
                </td>
                <td>
                    <div class="d-flex gap-1">
                        <button class="btn btn-action btn-edit btn-sm" onclick="editSubject('${s.id}')">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-action btn-del btn-sm" onclick="deleteSubject('${s.id}')">
                            <i class="bi bi-trash3"></i>
                        </button>
                    </div>
                </td>
            </tr>`;
    }).join('');
}

// --- Actions ---
function editSubject(id) {
    const subjects = getSubjects();
    const subject = subjects.find(s => s.id === id);
    if (!subject) return;

    document.getElementById('editId').value = subject.id;
    document.getElementById('editName').value = subject.name;
    document.getElementById('editTotal').value = subject.total;
    document.getElementById('editAttended').value = subject.attended;

    const modal = new bootstrap.Modal(document.getElementById('editModal'));
    modal.show();
}

function deleteSubject(id) {
    if (!confirm('Delete this subject?')) return;
    const subjects = getSubjects().filter(s => s.id !== id);
    saveSubjects(subjects);
    updateDashboard();
    showToast('Subject deleted.', 'danger');
}
