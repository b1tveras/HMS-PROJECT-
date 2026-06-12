// State Management
let patientsState = [];
let filteredPatients = [];

// API Configuration
const API_BASE_URL = '/api/patients';

// Dom Elements
const dom = {
    themeToggle: document.getElementById('themeToggleBtn'),
    pageTitle: document.getElementById('pageTitle'),
    currentDateText: document.getElementById('currentDateText'),
    
    // Sections
    dashboardSection: document.getElementById('dashboard-section'),
    patientsSection: document.getElementById('patients-section'),
    analyticsSection: document.getElementById('analytics-section'),
    
    // Stats
    statTotalPatients: document.getElementById('statTotalPatients'),
    statActiveAdmissions: document.getElementById('statActiveAdmissions'),
    statAverageAge: document.getElementById('statAverageAge'),
    domTotalDoctors: document.getElementById('statTotalDoctors'),
    
    // Lists & Tables
    recentTableBody: document.getElementById('recentPatientsTableBody'),
    patientsTableBody: document.getElementById('patientsTableBody'),
    registryCountText: document.getElementById('registryCountText'),
    
    // Search / Filters
    searchInput: document.getElementById('patientSearchInput'),
    bloodFilter: document.getElementById('bloodGroupFilter'),
    genderFilter: document.getElementById('genderFilter'),
    
    // Modals
    patientModal: document.getElementById('patientModal'),
    detailModal: document.getElementById('detailModal'),
    detailContent: document.getElementById('detailModalContent'),
    
    // Form fields
    form: document.getElementById('patientForm'),
    patientId: document.getElementById('patientIdInput'),
    nameInput: document.getElementById('formPatientName'),
    ageInput: document.getElementById('formAge'),
    genderSelect: document.getElementById('formGender'),
    bloodSelect: document.getElementById('formBloodGroup'),
    admissionInput: document.getElementById('formAdmissionDate'),
    doctorInput: document.getElementById('formDoctorName'),
    phoneInput: document.getElementById('formPhoneNumber'),
    diseaseInput: document.getElementById('formDisease'),
    addressInput: document.getElementById('formAddress'),
    saveButtonText: document.querySelector('#saveButton span:last-child'),
    modalTitle: document.getElementById('modalTitle'),
    editFromDetailBtn: document.getElementById('editFromDetailBtn'),
    
    // Charts
    bloodChartWrapper: document.getElementById('bloodChartWrapper'),
    ageChartWrapper: document.getElementById('ageChartWrapper'),
    
    // Toast Alert
    toastContainer: document.getElementById('toastContainer')
};

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Set current date in header
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dom.currentDateText.innerText = new Date().toLocaleDateString('en-US', options);
    
    // Load initial data
    loadAllPatients();
    
    // Hook up navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.getAttribute('data-section');
            switchSection(section);
        });
    });
    
    // Search and filter listeners
    dom.searchInput.addEventListener('input', applyFilters);
    dom.bloodFilter.addEventListener('change', applyFilters);
    dom.genderFilter.addEventListener('change', applyFilters);
    
    // Theme toggle
    dom.themeToggle.addEventListener('click', toggleTheme);
    
    // Set default admission date in form to today
    dom.admissionInput.value = new Date().toISOString().split('T')[0];
});

// ==========================================
// CORE STATE ACTIONS
// ==========================================
async function loadAllPatients() {
    try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error('Failed to fetch patient data.');
        
        patientsState = await response.json();
        
        // Sort patients by admission date descending (newest first)
        patientsState.sort((a, b) => new Date(b.admissionDate) - new Date(a.admissionDate));
        
        filteredPatients = [...patientsState];
        
        updateStats();
        renderDashboard();
        renderPatientsRegistry();
        renderCharts();
    } catch (error) {
        showToast('Error: ' + error.message, 'error');
        console.error(error);
    }
}

// ==========================================
// STATISTICS & CALCULATIONS
// ==========================================
function updateStats() {
    // Total Patients
    const total = patientsState.length;
    dom.statTotalPatients.innerText = total;
    dom.statActiveAdmissions.innerText = total; // Assumed all in system are admitted
    
    // Average Age
    const avgAge = total > 0 
        ? Math.round(patientsState.reduce((sum, p) => sum + p.age, 0) / total) 
        : 0;
    dom.statAverageAge.innerText = avgAge;
    
    // Total Unique Doctors
    const uniqueDoctors = new Set(patientsState.map(p => p.doctorName.toLowerCase().trim())).size;
    dom.domTotalDoctors.innerText = uniqueDoctors;
}

// ==========================================
// SECTION SWITCHING
// ==========================================
function switchSection(sectionId) {
    // Update active nav links
    document.querySelectorAll('.nav-item').forEach(item => {
        if (item.getAttribute('data-section') === sectionId) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
    
    // Update visible section panels
    const sections = [dom.dashboardSection, dom.patientsSection, dom.analyticsSection];
    sections.forEach(sec => {
        if (sec.id === `${sectionId}-section`) {
            sec.classList.add('active');
        } else {
            sec.classList.remove('active');
        }
    });
    
    // Update title
    const titles = {
        dashboard: 'Dashboard Overview',
        patients: 'Patient Registry',
        analytics: 'Analytics & Insights'
    };
    dom.pageTitle.innerText = titles[sectionId] || 'Dashboard';
}

// ==========================================
// RENDERING VIEWS
// ==========================================
function renderDashboard() {
    // Populate Recent Admissions (Top 5)
    dom.recentTableBody.innerHTML = '';
    const recent = patientsState.slice(0, 5);
    
    if (recent.length === 0) {
        dom.recentTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">No patients currently admitted.</td>
            </tr>
        `;
        return;
    }
    
    recent.forEach(p => {
        const initials = getInitials(p.patientName);
        const tr = document.createElement('tr');
        tr.style.cursor = 'pointer';
        tr.onclick = () => viewPatientDetails(p.id);
        
        tr.innerHTML = `
            <td>
                <div class="patient-info-cell">
                    <div class="patient-avatar-circle">${initials}</div>
                    <div>
                        <span class="patient-meta-name">${escapeHtml(p.patientName)}</span>
                        <span class="patient-meta-id">ID: #${p.id ? p.id.slice(-6).toUpperCase() : 'NEW'}</span>
                    </div>
                </div>
            </td>
            <td>${p.age} Yrs / ${escapeHtml(p.gender)}</td>
            <td><span class="patient-badge disease-tag">${escapeHtml(p.disease || 'General Checkout')}</span></td>
            <td>${escapeHtml(p.doctorName)}</td>
            <td><span class="patient-badge admitted">Admitted</span></td>
        `;
        dom.recentTableBody.appendChild(tr);
    });
}

function renderPatientsRegistry() {
    dom.patientsTableBody.innerHTML = '';
    
    if (filteredPatients.length === 0) {
        dom.patientsTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">No patients found matching the filter criteria.</td>
            </tr>
        `;
        dom.registryCountText.innerText = 'Showing 0 patients';
        return;
    }
    
    filteredPatients.forEach(p => {
        const initials = getInitials(p.patientName);
        const tr = document.createElement('tr');
        
        tr.innerHTML = `
            <td>
                <div class="patient-info-cell">
                    <div class="patient-avatar-circle">${initials}</div>
                    <div>
                        <span class="patient-meta-name">${escapeHtml(p.patientName)}</span>
                        <span class="patient-meta-id">ID: #${p.id ? p.id.slice(-8).toUpperCase() : 'NEW'}</span>
                    </div>
                </div>
            </td>
            <td>${p.age} Yrs / ${escapeHtml(p.gender)}</td>
            <td><strong>${escapeHtml(p.bloodGroup || 'N/A')}</strong></td>
            <td><span class="patient-badge disease-tag">${escapeHtml(p.disease || 'Unspecified')}</span></td>
            <td>${escapeHtml(p.doctorName)}</td>
            <td>${escapeHtml(p.phoneNumber)}</td>
            <td>${formatDate(p.admissionDate)}</td>
            <td>
                <div class="action-buttons-cell">
                    <button class="btn-icon" title="View Medical Case" onclick="viewPatientDetails('${p.id}')">
                        <span class="material-icons-round">visibility</span>
                    </button>
                    <button class="btn-icon edit" title="Edit Patient Details" onclick="editPatient('${p.id}')">
                        <span class="material-icons-round">edit</span>
                    </button>
                    <button class="btn-icon delete" title="Discharge / Delete Record" onclick="deletePatientRecord('${p.id}')">
                        <span class="material-icons-round">delete</span>
                    </button>
                </div>
            </td>
        `;
        dom.patientsTableBody.appendChild(tr);
    });
    
    dom.registryCountText.innerText = `Showing ${filteredPatients.length} of ${patientsState.length} patients`;
}

// ==========================================
// SEARCH & FILTER LOGIC
// ==========================================
function applyFilters() {
    const query = dom.searchInput.value.toLowerCase().trim();
    const blood = dom.bloodFilter.value;
    const gender = dom.genderFilter.value;
    
    filteredPatients = patientsState.filter(p => {
        // Text search (Matches Name, Doctor, Disease)
        const matchesQuery = !query || 
            p.patientName.toLowerCase().includes(query) || 
            p.doctorName.toLowerCase().includes(query) || 
            (p.disease && p.disease.toLowerCase().includes(query));
            
        // Dropdown filters
        const matchesBlood = !blood || p.bloodGroup === blood;
        const matchesGender = !gender || p.gender === gender;
        
        return matchesQuery && matchesBlood && matchesGender;
    });
    
    renderPatientsRegistry();
}

// ==========================================
// CRUD OPERATIONS
// ==========================================
async function savePatient(e) {
    e.preventDefault();
    
    // Check validation constraints
    const name = dom.nameInput.value.trim();
    const age = parseInt(dom.ageInput.value);
    const doctor = dom.doctorInput.value.trim();
    const phone = dom.phoneInput.value.trim();
    
    if (!name || age <= 0 || !doctor || !phone) {
        showToast('Please fill out all required fields correctly. Age must be > 0.', 'error');
        return;
    }
    
    const patientData = {
        patientName: name,
        age: age,
        gender: dom.genderSelect.value,
        bloodGroup: dom.bloodSelect.value,
        admissionDate: dom.admissionInput.value,
        doctorName: doctor,
        phoneNumber: phone,
        disease: dom.diseaseInput.value.trim(),
        address: dom.addressInput.value.trim()
    };
    
    const id = dom.patientId.value;
    const isEdit = !!id;
    
    const url = isEdit ? `${API_BASE_URL}/${id}` : API_BASE_URL;
    const method = isEdit ? 'PUT' : 'POST';
    
    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patientData)
        });
        
        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.message || 'Error occurred while saving patient record.');
        }
        
        showToast(`Patient record ${isEdit ? 'updated' : 'registered'} successfully.`, 'success');
        closePatientModal();
        loadAllPatients();
    } catch (error) {
        showToast(error.message, 'error');
        console.error(error);
    }
}

async function deletePatientRecord(id) {
    if (!confirm('Are you sure you want to discharge and permanently delete this patient record?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Could not delete patient record.');
        
        showToast('Patient record deleted successfully.', 'success');
        loadAllPatients();
    } catch (error) {
        showToast(error.message, 'error');
        console.error(error);
    }
}

function editPatient(id) {
    const p = patientsState.find(p => p.id === id);
    if (!p) {
        showToast('Patient record not found.', 'error');
        return;
    }
    
    // Fill form
    dom.patientId.value = p.id;
    dom.nameInput.value = p.patientName;
    dom.ageInput.value = p.age;
    dom.genderSelect.value = p.gender || 'Male';
    dom.bloodSelect.value = p.bloodGroup || 'A+';
    dom.admissionInput.value = p.admissionDate || new Date().toISOString().split('T')[0];
    dom.doctorInput.value = p.doctorName;
    dom.phoneInput.value = p.phoneNumber;
    dom.diseaseInput.value = p.disease || '';
    dom.addressInput.value = p.address || '';
    
    // Set UI details
    dom.modalTitle.innerText = 'Edit Patient Details';
    dom.saveButtonText.innerText = 'Update Record';
    
    // Show modal
    openModal(dom.patientModal);
}

function viewPatientDetails(id) {
    const p = patientsState.find(p => p.id === id);
    if (!p) {
        showToast('Patient record not found.', 'error');
        return;
    }
    
    dom.detailContent.innerHTML = `
        <div class="patient-detail-grid">
            <div class="detail-field">
                <h5>Patient Name</h5>
                <p>${escapeHtml(p.patientName)}</p>
            </div>
            <div class="detail-field">
                <h5>Age / Gender</h5>
                <p>${p.age} Years / ${escapeHtml(p.gender)}</p>
            </div>
            <div class="detail-field">
                <h5>Blood Group</h5>
                <p>${escapeHtml(p.bloodGroup || 'Unspecified')}</p>
            </div>
            <div class="detail-field">
                <h5>Assigned Doctor</h5>
                <p>${escapeHtml(p.doctorName)}</p>
            </div>
            <div class="detail-field">
                <h5>Phone Number</h5>
                <p>${escapeHtml(p.phoneNumber)}</p>
            </div>
            <div class="detail-field">
                <h5>Admission Date</h5>
                <p>${formatDate(p.admissionDate)}</p>
            </div>
            <div class="detail-field detail-section-full">
                <h5>Diagnosed Illness / Symptom</h5>
                <p>${escapeHtml(p.disease || 'No current diagnosis recorded')}</p>
            </div>
            <div class="detail-field detail-section-full">
                <h5>Residential Address</h5>
                <p>${escapeHtml(p.address || 'No residential address recorded')}</p>
            </div>
        </div>
    `;
    
    dom.editFromDetailBtn.onclick = () => {
        closeDetailModal();
        editPatient(p.id);
    };
    
    openModal(dom.detailModal);
}

// ==========================================
// MODAL CONTROLS
// ==========================================
function openPatientModal() {
    dom.form.reset();
    dom.patientId.value = '';
    dom.admissionInput.value = new Date().toISOString().split('T')[0];
    dom.modalTitle.innerText = 'Register New Patient';
    dom.saveButtonText.innerText = 'Save Record';
    openModal(dom.patientModal);
}

function closePatientModal() {
    closeModal(dom.patientModal);
}

function closeDetailModal() {
    closeModal(dom.detailModal);
}

function openModal(modalEl) {
    modalEl.style.display = 'flex';
    // Small timeout to allow browser layout calculation before transition
    setTimeout(() => {
        modalEl.classList.add('active');
    }, 10);
}

function closeModal(modalEl) {
    modalEl.classList.remove('active');
    setTimeout(() => {
        modalEl.style.display = 'none';
    }, 300); // match transition duration
}

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-backdrop')) {
        closeModal(e.target);
    }
});

// ==========================================
// CHARTS & ANALYTICS
// ==========================================
function renderCharts() {
    // 1. Render Blood Group Chart (Conic Gradient Ring + Legend)
    renderBloodGroupChart();
    
    // 2. Render Age Demographics Chart (Custom CSS/SVG Bars)
    renderAgeChart();
}

function renderBloodGroupChart() {
    const bloodCounts = {
        'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0,
        'AB+': 0, 'AB-': 0, 'O+': 0, 'O-': 0
    };
    
    let totalAssigned = 0;
    patientsState.forEach(p => {
        if (bloodCounts[p.bloodGroup] !== undefined) {
            bloodCounts[p.bloodGroup]++;
            totalAssigned++;
        }
    });
    
    if (totalAssigned === 0) {
        dom.bloodChartWrapper.innerHTML = `<p class="text-muted">No blood group records available.</p>`;
        return;
    }
    
    // Sort and get top groups
    const sortedGroups = Object.keys(bloodCounts)
        .map(grp => ({ group: grp, count: bloodCounts[grp] }))
        .sort((a, b) => b.count - a.count);
        
    const top4 = sortedGroups.slice(0, 4);
    const sumTop4 = top4.reduce((sum, item) => sum + item.count, 0);
    
    // Colors
    const colors = [
        'var(--primary)',
        'var(--success)',
        'var(--warning)',
        'var(--purple)'
    ];
    
    // Conic gradient string
    let currentPct = 0;
    let gradientParts = [];
    
    top4.forEach((item, idx) => {
        const pct = sumTop4 > 0 ? (item.count / sumTop4) * 100 : 0;
        const nextPct = currentPct + pct;
        gradientParts.push(`${colors[idx]} ${currentPct.toFixed(1)}% ${nextPct.toFixed(1)}%`);
        currentPct = nextPct;
    });
    
    const gradientCss = gradientParts.join(', ');
    
    let legendHtml = '';
    top4.forEach((item, idx) => {
        const percentage = sumTop4 > 0 ? Math.round((item.count / sumTop4) * 100) : 0;
        legendHtml += `
            <div class="legend-item">
                <span class="legend-dot" style="background-color: ${colors[idx]}"></span>
                <span><strong>${item.group}</strong>: ${item.count} (${percentage}%)</span>
            </div>
        `;
    });
    
    dom.bloodChartWrapper.innerHTML = `
        <div class="donut-chart-container" style="background: conic-gradient(${gradientCss})">
            <div class="donut-chart-center">
                <h3 style="font-size: 20px;">${totalAssigned}</h3>
                <p style="font-size: 11px; color: var(--text-secondary);">Blood Records</p>
            </div>
        </div>
        <div class="donut-chart-legend">
            ${legendHtml}
        </div>
    `;
}

function renderAgeChart() {
    const ageGroups = {
        '0-18': 0,
        '19-35': 0,
        '36-50': 0,
        '51-65': 0,
        '66+': 0
    };
    
    patientsState.forEach(p => {
        if (p.age <= 18) ageGroups['0-18']++;
        else if (p.age <= 35) ageGroups['19-35']++;
        else if (p.age <= 50) ageGroups['36-50']++;
        else if (p.age <= 65) ageGroups['51-65']++;
        else ageGroups['66+']++;
    });
    
    const maxVal = Math.max(...Object.values(ageGroups));
    
    let html = '';
    Object.keys(ageGroups).forEach(grp => {
        const count = ageGroups[grp];
        // Calculate height percentage (relative to max val)
        const pctHeight = maxVal > 0 ? (count / maxVal) * 80 + 10 : 10; // minimum height 10%
        
        html += `
            <div class="chart-bar-container">
                <div class="chart-bar-fill" style="height: ${pctHeight}%;">
                    <span class="chart-bar-value">${count}</span>
                </div>
                <span class="chart-bar-label">${grp}</span>
            </div>
        `;
    });
    
    dom.ageChartWrapper.innerHTML = html;
}

// ==========================================
// TOAST ALERTS & UI HELPERS
// ==========================================
function showToast(message, type = 'info') {
    const id = 'toast_' + Date.now();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.id = id;
    
    let icon = 'info';
    if (type === 'success') icon = 'check_circle';
    if (type === 'error') icon = 'error_outline';
    
    toast.innerHTML = `
        <span class="material-icons-round">${icon}</span>
        <span class="toast-message">${escapeHtml(message)}</span>
        <span class="material-icons-round toast-close" onclick="document.getElementById('${id}').remove()">close</span>
    `;
    
    dom.toastContainer.appendChild(toast);
    
    // Auto remove after 4.5 seconds
    setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
            el.style.opacity = '0';
            el.style.transform = 'translateY(15px)';
            el.style.transition = 'all 0.3s ease';
            setTimeout(() => el.remove(), 300);
        }
    }, 4500);
}

function getInitials(name) {
    if (!name) return 'PT';
    return name
        .split(' ')
        .map(word => word[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    try {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return dateStr;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch (e) {
        return dateStr;
    }
}

function escapeHtml(unsafe) {
    if (typeof unsafe !== 'string') return unsafe;
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}

function toggleTheme() {
    const isDark = document.body.classList.contains('dark-theme');
    if (isDark) {
        document.body.classList.remove('dark-theme');
        document.body.classList.add('light-theme');
        dom.themeToggle.innerHTML = `<span class="material-icons-round">dark_mode</span><span>Dark Mode</span>`;
    } else {
        document.body.classList.remove('light-theme');
        document.body.classList.add('dark-theme');
        dom.themeToggle.innerHTML = `<span class="material-icons-round">light_mode</span><span>Light Mode</span>`;
    }
}
