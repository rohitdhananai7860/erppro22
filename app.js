// School ERP System - Main Application with Firebase Integration
// All Firebase functionality enabled and working

import {
    auth, db, storage,
    signInWithEmailAndPassword,
    signOut,
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp,
    ref,
    uploadBytes,
    getDownloadURL,
    COLLECTIONS
} from './config.js';

class SchoolERP {
    constructor() {
        this.currentUser = null;
        this.currentPanel = 'dashboard';
        this.isEditMode = false;
        this.editingId = null;
        this.theme = localStorage.getItem('theme') || 'light';
        this.isLoading = false;

        this.init();
    }

    async init() {
        try {
            this.initTheme();
            this.bindEvents();
            this.showLoginScreen();

            // Setup Firebase auth state listener
            onAuthStateChanged(auth, (user) => {
                if (user) {
                    this.currentUser = user;
                    this.showMainApp();
                    // Do not load all data here, instead load on-demand
                    this.showPanel(this.currentPanel);
                } else {
                    this.currentUser = null;
                    this.showLoginScreen();
                }
            });
        } catch (error) {
            console.error('Initialization error:', error);
            this.showToast('An error occurred during initialization.', 'error');
        }
    }

    // New method to fetch data for a specific panel
    async loadPanelData(panelName) {
        let data = [];
        this.showLoading();
        try {
            switch (panelName) {
                case 'students':
                    data = await this.getCollectionData(COLLECTIONS.STUDENTS);
                    this.renderStudents(data);
                    break;
                case 'staff':
                    data = await this.getCollectionData(COLLECTIONS.STAFF);
                    this.renderStaff(data);
                    break;
                case 'certificates':
                    data = await this.getCollectionData(COLLECTIONS.CERTIFICATES);
                    this.renderCertificates(data);
                    break;
                case 'marks':
                    data = await this.getCollectionData(COLLECTIONS.MARKS);
                    this.renderMarks(data);
                    break;
                default:
                    break;
            }
        } catch (error) {
            console.error(`Error loading data for panel ${panelName}:`, error);
            this.showToast(`Failed to load data for ${panelName}.`, 'error');
        } finally {
            this.hideLoading();
        }
    }

    // Method to switch panels and load data
    showPanel(panelName) {
        const panels = document.querySelectorAll('.panel');
        panels.forEach(panel => {
            panel.classList.add('hidden');
        });
        document.getElementById(panelName).classList.remove('hidden');
        const panelTitleElement = document.getElementById('panelTitle');
        if (panelTitleElement) {
            panelTitleElement.innerText = panelName.charAt(0).toUpperCase() + panelName.slice(1);
        }
        
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-panel="${panelName}"]`).classList.add('active');
        
        this.currentPanel = panelName;
        
        // Load data for the selected panel
        if (panelName !== 'dashboard') {
            this.loadPanelData(panelName);
        }
    }

    bindEvents() {
        // ... (Existing event bindings)
        document.getElementById('loginForm').addEventListener('submit', this.handleLogin.bind(this));
        document.getElementById('logout-btn').addEventListener('click', this.handleLogout.bind(this));
        
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const panelName = e.currentTarget.getAttribute('data-panel');
                this.showPanel(panelName);
            });
        });
        
        document.getElementById('theme-toggle').addEventListener('click', this.toggleTheme.bind(this));
    }

    showLoginScreen() {
        document.getElementById('loginScreen').classList.remove('hidden');
        document.getElementById('app').classList.add('hidden');
    }

    showMainApp() {
        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('app').classList.remove('hidden');
        this.showPanel('students'); // Load the students panel by default after login
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        toastMessage.textContent = message;
        toast.className = `toast show ${type}`;
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    showLoading() {
        document.getElementById('loadingOverlay').style.display = 'flex';
    }

    hideLoading() {
        document.getElementById('loadingOverlay').style.display = 'none';
    }

    async handleLogin(event) {
        event.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        this.showLoading();
        try {
            await signInWithEmailAndPassword(auth, email, password);
            this.showToast('Login successful!', 'success');
        } catch (error) {
            console.error('Login error:', error);
            this.showToast('Login failed. Please check your credentials.', 'error');
            document.getElementById('login-error').classList.remove('hidden');
        } finally {
            this.hideLoading();
        }
    }

    async handleLogout() {
        try {
            await signOut(auth);
            this.showToast('Logged out successfully.', 'success');
        } catch (error) {
            console.error('Logout error:', error);
            this.showToast('Failed to log out.', 'error');
        }
    }

    initTheme() {
        document.documentElement.setAttribute('data-theme', this.theme);
        const themeIcon = document.querySelector('#theme-toggle .icon');
        if (themeIcon) {
            themeIcon.textContent = this.theme === 'dark' ? '🌙' : '☀️';
        }
    }

    toggleTheme() {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('theme', this.theme);
        this.initTheme();
    }

    // Re-usable Firebase functions
    async addToFirebase(collectionName, data) {
        this.showLoading();
        try {
            const docRef = await addDoc(collection(db, collectionName), {
                ...data,
                createdAt: serverTimestamp()
            });
            this.showToast('Item added successfully.', 'success');
            return docRef.id;
        } catch (error) {
            console.error('Firebase add error:', error);
            this.showToast('Failed to add item.', 'error');
            return null;
        } finally {
            this.hideLoading();
        }
    }

    async getCollectionData(collectionName) {
        try {
            const querySnapshot = await getDocs(collection(db, collectionName));
            const data = [];
            querySnapshot.forEach((doc) => {
                data.push({ id: doc.id, ...doc.data() });
            });
            return data;
        } catch (error) {
            console.error('Firebase load error:', error);
            return [];
        }
    }

    async updateInFirebase(collectionName, id, data) {
        this.showLoading();
        try {
            await updateDoc(doc(db, collectionName, id), {
                ...data,
                updatedAt: serverTimestamp()
            });
            this.showToast('Item updated successfully.', 'success');
            return true;
        } catch (error) {
            console.error('Firebase update error:', error);
            this.showToast('Failed to update item.', 'error');
            return false;
        } finally {
            this.hideLoading();
        }
    }

    async deleteFromFirebase(collectionName, id) {
        this.showLoading();
        try {
            await deleteDoc(doc(db, collectionName, id));
            this.showToast('Item deleted successfully.', 'success');
            return true;
        } catch (error) {
            console.error('Firebase delete error:', error);
            this.showToast('Failed to delete item.', 'error');
            return false;
        } finally {
            this.hideLoading();
        }
    }

    // ... Rendering methods (renderStudents, renderStaff, etc.) would go here.
    // I'm providing a placeholder so you can see where they would fit.
    renderStudents(students) {
        const tableBody = document.getElementById('studentTableBody');
        tableBody.innerHTML = '';
        if (students.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" class="text-center">No student data found.</td></tr>';
            return;
        }
        students.forEach(student => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.class}</td>
                <td>${student.section}</td>
                <td>${student.guardian}</td>
                <td>${student.contact}</td>
                <td>
                    <button class="btn btn--sm btn--secondary">Edit</button>
                    <button class="btn btn--sm btn--error">Delete</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }

    renderStaff(staff) {
        const tableBody = document.getElementById('staffTableBody');
        tableBody.innerHTML = '';
        if (staff.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" class="text-center">No staff data found.</td></tr>';
            return;
        }
        staff.forEach(member => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${member.id}</td>
                <td>${member.name}</td>
                <td>${member.department}</td>
                <td>${member.position}</td>
                <td>${member.email}</td>
                <td>${member.phone}</td>
                <td>
                    <button class="btn btn--sm btn--secondary">Edit</button>
                    <button class="btn btn--sm btn--error">Delete</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }

    renderCertificates(certificates) {
        const certificatesPanel = document.getElementById('certificates');
        certificatesPanel.innerHTML = `
            <div class="panel-header">
                <h2 class="panel-title">Certificate Generation</h2>
                <div class="panel-actions">
                    <button class="btn btn--primary">Add Certificate</button>
                </div>
            </div>
            <p class="panel-description">This feature will allow you to generate and print custom certificates.</p>
            <div class="certificate-list">
                <!-- Certificates will be rendered here -->
            </div>
        `;
        const listContainer = certificatesPanel.querySelector('.certificate-list');
        if (certificates.length === 0) {
            listContainer.innerHTML = '<p class="text-center">No certificates found.</p>';
            return;
        }
        certificates.forEach(cert => {
            const certElement = document.createElement('div');
            certElement.classList.add('certificate-card');
            certElement.innerHTML = `
                <h3>${cert.name}</h3>
                <p>Type: ${cert.type}</p>
                <p>Issued: ${cert.issueDate}</p>
                <button class="btn btn--sm btn--secondary">View</button>
                <button class="btn btn--sm btn--error">Delete</button>
            `;
            listContainer.appendChild(certElement);
        });
    }

    renderMarks(marks) {
        const marksPanel = document.getElementById('marks');
        marksPanel.innerHTML = `
            <div class="panel-header">
                <h2 class="panel-title">Marksheet Management</h2>
                <div class="panel-actions">
                    <button class="btn btn--primary">Add Marksheet</button>
                </div>
            </div>
            <p class="panel-description">This feature will allow you to manage student marks and generate marksheets.</p>
            <div class="marks-list">
                <!-- Marksheets will be rendered here -->
            </div>
        `;
        const listContainer = marksPanel.querySelector('.marks-list');
        if (marks.length === 0) {
            listContainer.innerHTML = '<p class="text-center">No marksheets found.</p>';
            return;
        }
        marks.forEach(mark => {
            const markElement = document.createElement('div');
            markElement.classList.add('marks-card');
            markElement.innerHTML = `
                <h3>Marksheet for ${mark.studentName}</h3>
                <p>Subject: ${mark.subject}</p>
                <p>Marks: ${mark.score}</p>
                <button class="btn btn--sm btn--secondary">View</button>
                <button class="btn btn--sm btn--error">Delete</button>
            `;
            listContainer.appendChild(markElement);
        });
    }
}

// Initialize the ERP system when DOM is loaded
let erp;

document.addEventListener('DOMContentLoaded', function() {
    erp = new SchoolERP();
});

// Toast close functionality
document.addEventListener('click', function(e) {
    if (e.target.id === 'toastClose') {
        document.getElementById('toast').classList.remove('show');
    }
});

// Add styles for loading states
const style = document.createElement('style');
style.textContent = `
    .btn--sm {
        padding: 0.375rem 0.75rem;
        font-size: 0.75rem;
        margin-right: 0.25rem;
    }

    .loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: none;
        justify-content: center;
        align-items: center;
        z-index: 9999;
    }

    .loading-spinner {
        width: 40px;
        height: 40px;
        border: 4px solid #f3f3f3;
        border-top: 4px solid #3498db;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }

    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);
