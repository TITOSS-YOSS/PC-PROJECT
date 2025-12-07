// Données de l'application
let appData = {
    cours: [],
    exercices: [],
    controles: [],
    settings: {
        theme: 'light',
        fontSize: 'medium',
        compactView: false,
        autoSave: true,
        defaultSort: 'date',
        itemsPerPage: 10
    }
};

// DOM Elements
const navLinks = document.querySelectorAll('.nav-link');
const contentSections = document.querySelectorAll('.content-section');
const settingsBtn = document.getElementById('settingsBtn');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');
const settingsPanel = document.getElementById('settingsPanel');
const overlay = document.getElementById('overlay');

// Éléments de gestion des fichiers
const coursUploadBtn = document.getElementById('coursUploadBtn');
const coursFileInput = document.getElementById('coursFileInput');
const saveCoursBtn = document.getElementById('saveCoursBtn');
const coursList = document.getElementById('coursList');
const coursSearch = document.getElementById('coursSearch');
const coursSort = document.getElementById('coursSort');

const exercicesUploadBtn = document.getElementById('exercicesUploadBtn');
const exercicesFileInput = document.getElementById('exercicesFileInput');
const saveExercicesBtn = document.getElementById('saveExercicesBtn');
const exercicesList = document.getElementById('exercicesList');
const exercicesSearch = document.getElementById('exercicesSearch');
const exercicesSort = document.getElementById('exercicesSort');

const controlesUploadBtn = document.getElementById('controlesUploadBtn');
const controlesFileInput = document.getElementById('controlesFileInput');
const saveControlesBtn = document.getElementById('saveControlesBtn');
const controlesList = document.getElementById('controlesList');
const controlesSearch = document.getElementById('controlesSearch');
const controlesSort = document.getElementById('controlesSort');

// Éléments de réglages
const themeSelect = document.getElementById('themeSelect');
const fontSizeSelect = document.getElementById('fontSize');
const compactViewCheckbox = document.getElementById('compactView');
const autoSaveCheckbox = document.getElementById('autoSave');
const defaultSortSelect = document.getElementById('defaultSort');
const itemsPerPageSelect = document.getElementById('itemsPerPage');
const resetSettingsBtn = document.getElementById('resetSettingsBtn');
const exportDataBtn = document.getElementById('exportDataBtn');
const clearAllBtn = document.getElementById('clearAllBtn');

// Initialisation de l'application
document.addEventListener('DOMContentLoaded', function() {
    loadDataFromStorage();
    initEventListeners();
    renderAllLists();
    applySettings();
});

// Chargement des données depuis le localStorage
function loadDataFromStorage() {
    const savedData = localStorage.getItem('chimieAppData');
    if (savedData) {
        appData = JSON.parse(savedData);
    }
}

// Sauvegarde des données dans le localStorage
function saveDataToStorage() {
    localStorage.setItem('chimieAppData', JSON.stringify(appData));
}

// Initialisation des écouteurs d'événements
function initEventListeners() {
    // Navigation entre les sections
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            
            // Mise à jour des liens actifs
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Affichage de la section cible
            contentSections.forEach(section => {
                section.classList.remove('active-section');
                if (section.id === targetId) {
                    section.classList.add('active-section');
                }
            });
        });
    });
    
    // Gestion du panneau de réglages
    settingsBtn.addEventListener('click', openSettingsPanel);
    closeSettingsBtn.addEventListener('click', closeSettingsPanel);
    overlay.addEventListener('click', closeSettingsPanel);
    
    // Gestion de l'importation des fichiers
    initFileUploads();
    
    // Gestion des réglages
    initSettingsListeners();
    
    // Gestion des recherches et tris
    initSearchAndSort();
}

// Gestion de l'importation des fichiers
function initFileUploads() {
    // Cours
    coursUploadBtn.addEventListener('click', () => coursFileInput.click());
    coursFileInput.addEventListener('change', handleCoursFileSelect);
    saveCoursBtn.addEventListener('click', saveCoursFile);
    
    // Exercices
    exercicesUploadBtn.addEventListener('click', () => exercicesFileInput.click());
    exercicesFileInput.addEventListener('change', handleExercicesFileSelect);
    saveExercicesBtn.addEventListener('click', saveExercicesFile);
    
    // Contrôles
    controlesUploadBtn.addEventListener('click', () => controlesFileInput.click());
    controlesFileInput.addEventListener('change', handleControlesFileSelect);
    saveControlesBtn.addEventListener('click', saveControlesFile);
    
    // Drag and drop
    initDragAndDrop();
}

// Gestion du drag and drop
function initDragAndDrop() {
    const uploadAreas = [
        { element: document.getElementById('coursUploadArea'), type: 'cours' },
        { element: document.getElementById('exercicesUploadArea'), type: 'exercices' },
        { element: document.getElementById('controlesUploadArea'), type: 'controles' }
    ];
    
    uploadAreas.forEach(area => {
        area.element.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.style.backgroundColor = '#e8f4fc';
        });
        
        area.element.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.style.backgroundColor = '#f8fafc';
        });
        
        area.element.addEventListener('drop', function(e) {
            e.preventDefault();
            this.style.backgroundColor = '#f8fafc';
            
            if (e.dataTransfer.files.length) {
                const file = e.dataTransfer.files[0];
                if (file.type === 'application/pdf') {
                    handleDroppedFile(file, area.type);
                } else {
                    alert('Veuillez déposer uniquement des fichiers PDF');
                }
            }
        });
    });
}

// Gestion des fichiers déposés
function handleDroppedFile(file, type) {
    const fileName = file.name.replace('.pdf', '');
    
    switch(type) {
        case 'cours':
            document.getElementById('coursTitle').value = fileName;
            appData.cours.push({
                id: generateId(),
                name: fileName,
                category: 'generale',
                size: formatFileSize(file.size),
                date: new Date().toLocaleDateString('fr-FR'),
                file: file
            });
            renderFileList('cours');
            break;
            
        case 'exercices':
            document.getElementById('exercicesTitle').value = fileName;
            appData.exercices.push({
                id: generateId(),
                name: fileName,
                difficulty: 'moyen',
                size: formatFileSize(file.size),
                date: new Date().toLocaleDateString('fr-FR'),
                file: file
            });
            renderFileList('exercices');
            break;
            
        case 'controles':
            document.getElementById('controlesTitle').value = fileName;
            appData.controles.push({
                id: generateId(),
                name: fileName,
                type: 'devoir',
                size: formatFileSize(file.size),
                date: new Date().toLocaleDateString('fr-FR'),
                file: file
            });
            renderFileList('controles');
            break;
    }
    
    if (appData.settings.autoSave) {
        saveDataToStorage();
    }
    
    showNotification(`Fichier "${fileName}" importé avec succès!`);
}

// Gestion de la sélection de fichiers
function handleCoursFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        document.getElementById('coursTitle').value = file.name.replace('.pdf', '');
    }
}

function handleExercicesFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        document.getElementById('exercicesTitle').value = file.name.replace('.pdf', '');
    }
}

function handleControlesFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        document.getElementById('controlesTitle').value = file.name.replace('.pdf', '');
    }
}

// Enregistrement des fichiers
function saveCoursFile() {
    const title = document.getElementById('coursTitle').value.trim();
    const category = document.getElementById('coursCategory').value;
    const file = coursFileInput.files[0];
    
    if (!title) {
        alert('Veuillez saisir un titre pour le cours');
        return;
    }
    
    if (!file) {
        alert('Veuillez sélectionner un fichier PDF');
        return;
    }
    
    const newCours = {
        id: generateId(),
        name: title,
        category: category,
        size: formatFileSize(file.size),
        date: new Date().toLocaleDateString('fr-FR'),
        file: file.name
    };
    
    appData.cours.push(newCours);
    renderFileList('cours');
    
    // Réinitialisation du formulaire
    document.getElementById('coursTitle').value = '';
    coursFileInput.value = '';
    
    if (appData.settings.autoSave) {
        saveDataToStorage();
    }
    
    showNotification(`Cours "${title}" enregistré avec succès!`);
}

function saveExercicesFile() {
    const title = document.getElementById('exercicesTitle').value.trim();
    const difficulty = document.getElementById('exercicesDifficulty').value;
    const file = exercicesFileInput.files[0];
    
    if (!title) {
        alert('Veuillez saisir un titre pour les exercices');
        return;
    }
    
    if (!file) {
        alert('Veuillez sélectionner un fichier PDF');
        return;
    }
    
    const newExercices = {
        id: generateId(),
        name: title,
        difficulty: difficulty,
        size: formatFileSize(file.size),
        date: new Date().toLocaleDateString('fr-FR'),
        file: file.name
    };
    
    appData.exercices.push(newExercices);
    renderFileList('exercices');
    
    // Réinitialisation du formulaire
    document.getElementById('exercicesTitle').value = '';
    exercicesFileInput.value = '';
    
    if (appData.settings.autoSave) {
        saveDataToStorage();
    }
    
    showNotification(`Exercices "${title}" enregistrés avec succès!`);
}

function saveControlesFile() {
    const title = document.getElementById('controlesTitle').value.trim();
    const type = document.getElementById('controlesType').value;
    const file = controlesFileInput.files[0];
    
    if (!title) {
        alert('Veuillez saisir un titre pour le contrôle');
        return;
    }
    
    if (!file) {
        alert('Veuillez sélectionner un fichier PDF');
        return;
    }
    
    const newControles = {
        id: generateId(),
        name: title,
        type: type,
        size: formatFileSize(file.size),
        date: new Date().toLocaleDateString('fr-FR'),
        file: file.name
    };
    
    appData.controles.push(newControles);
    renderFileList('controles');
    
    // Réinitialisation du formulaire
    document.getElementById('controlesTitle').value = '';
    controlesFileInput.value = '';
    
    if (appData.settings.autoSave) {
        saveDataToStorage();
    }
    
    showNotification(`Contrôle "${title}" enregistré avec succès!`);
}

// Génération d'ID unique
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Formatage de la taille du fichier
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Affichage des listes de fichiers
function renderAllLists() {
    renderFileList('cours');
    renderFileList('exercices');
    renderFileList('controles');
}

function renderFileList(type) {
    let listElement, data, searchElement, sortElement;
    
    switch(type) {
        case 'cours':
            listElement = coursList;
            data = appData.cours;
            searchElement = coursSearch;
            sortElement = coursSort;
            break;
        case 'exercices':
            listElement = exercicesList;
            data = appData.exercices;
            searchElement = exercicesSearch;
            sortElement = exercicesSort;
            break;
        case 'controles':
            listElement = controlesList;
            data = appData.controles;
            searchElement = controlesSearch;
            sortElement = controlesSort;
            break;
    }
    
    // Filtrage
    let filteredData = [...data];
    const searchTerm = searchElement.value.toLowerCase();
    if (searchTerm) {
        filteredData = filteredData.filter(item => 
            item.name.toLowerCase().includes(searchTerm)
        );
    }
    
    // Tri
    const sortBy = sortElement.value;
    filteredData.sort((a, b) => {
        switch(sortBy) {
            case 'name':
                return a.name.localeCompare(b.name);
            case 'date':
                return new Date(b.date) - new Date(a.date);
            case 'category':
            case 'difficulty':
            case 'type':
                return (a[sortBy] || '').localeCompare(b[sortBy] || '');
            case 'size':
                // Pour simplifier, on compare les tailles comme des strings
                return a.size.localeCompare(b.size);
            default:
                return 0;
        }
    });
    
    // Rendu
    if (filteredData.length === 0) {
        listElement.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-file-pdf"></i>
                <p>Aucun ${type} importé pour le moment</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    filteredData.forEach(item => {
        let details = '';
        
        switch(type) {
            case 'cours':
                details = `<p>Catégorie: ${getCategoryLabel(item.category)} • ${item.size} • ${item.date}</p>`;
                break;
            case 'exercices':
                details = `<p>Difficulté: ${getDifficultyLabel(item.difficulty)} • ${item.size} • ${item.date}</p>`;
                break;
            case 'controles':
                details = `<p>Type: ${getTypeLabel(item.type)} • ${item.size} • ${item.date}</p>`;
                break;
        }
        
        html += `
            <div class="file-item" data-id="${item.id}">
                <div class="file-info">
                    <div class="file-icon">
                        <i class="fas fa-file-pdf"></i>
                    </div>
                    <div class="file-details">
                        <h4>${item.name}</h4>
                        ${details}
                    </div>
                </div>
                <div class="file-actions">
                    <button class="file-action-btn" onclick="downloadFile('${type}', '${item.id}')" title="Télécharger">
                        <i class="fas fa-download"></i>
                    </button>
                    <button class="file-action-btn" onclick="deleteFile('${type}', '${item.id}')" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    listElement.innerHTML = html;
    
    // Application du mode compact si activé
    if (appData.settings.compactView) {
        listElement.querySelectorAll('.file-item').forEach(item => {
            item.classList.add('compact');
        });
    }
}

// Labels pour les catégories, difficultés et types
function getCategoryLabel(category) {
    const categories = {
        'organique': 'Chimie Organique',
        'inorganique': 'Chimie Inorganique',
        'analytique': 'Chimie Analytique',
        'physique': 'Chimie Physique',
        'generale': 'Chimie Générale'
    };
    return categories[category] || category;
}

function getDifficultyLabel(difficulty) {
    const difficulties = {
        'facile': 'Facile',
        'moyen': 'Moyen',
        'difficile': 'Difficile',
        'expert': 'Expert'
    };
    return difficulties[difficulty] || difficulty;
}

function getTypeLabel(type) {
    const types = {
        'devoir': 'Devoir surveillé',
        'examen': 'Examen',
        'interrogation': 'Interrogation',
        'bac': 'Épreuve type Bac'
    };
    return types[type] || type;
}

// Téléchargement d'un fichier
function downloadFile(type, id) {
    let data, item;
    
    switch(type) {
        case 'cours':
            data = appData.cours;
            break;
        case 'exercices':
            data = appData.exercices;
            break;
        case 'controles':
            data = appData.controles;
            break;
    }
    
    item = data.find(i => i.id === id);
    if (item) {
        // Dans une application réelle, on utiliserait le blob du fichier
        // Pour cette démo, on simule le téléchargement
        showNotification(`Téléchargement de "${item.name}" commencé...`);
        
        // Simulation de téléchargement
        setTimeout(() => {
            showNotification(`"${item.name}" téléchargé avec succès!`);
        }, 1500);
    }
}

// Suppression d'un fichier
function deleteFile(type, id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce fichier ?')) {
        return;
    }
    
    let data, listElement;
    
    switch(type) {
        case 'cours':
            data = appData.cours;
            listElement = coursList;
            break;
        case 'exercices':
            data = appData.exercices;
            listElement = exercicesList;
            break;
        case 'controles':
            data = appData.controles;
            listElement = controlesList;
            break;
    }
    
    const index = data.findIndex(item => item.id === id);
    if (index !== -1) {
        const itemName = data[index].name;
        data.splice(index, 1);
        renderFileList(type);
        saveDataToStorage();
        showNotification(`"${itemName}" supprimé avec succès!`);
    }
}

// Initialisation des recherches et tris
function initSearchAndSort() {
    // Cours
    coursSearch.addEventListener('input', () => renderFileList('cours'));
    coursSort.addEventListener('change', () => renderFileList('cours'));
    
    // Exercices
    exercicesSearch.addEventListener('input', () => renderFileList('exercices'));
    exercicesSort.addEventListener('change', () => renderFileList('exercices'));
    
    // Contrôles
    controlesSearch.addEventListener('input', () => renderFileList('controles'));
    controlesSort.addEventListener('change', () => renderFileList('controles'));
}

// Gestion du panneau de réglages
function openSettingsPanel() {
    settingsPanel.classList.add('active');
    overlay.classList.add('active');
}

function closeSettingsPanel() {
    settingsPanel.classList.remove('active');
    overlay.classList.remove('active');
}

// Initialisation des écouteurs de réglages
function initSettingsListeners() {
    themeSelect.value = appData.settings.theme;
    fontSizeSelect.value = appData.settings.fontSize;
    compactViewCheckbox.checked = appData.settings.compactView;
    autoSaveCheckbox.checked = appData.settings.autoSave;
    defaultSortSelect.value = appData.settings.defaultSort;
    itemsPerPageSelect.value = appData.settings.itemsPerPage;
    
    themeSelect.addEventListener('change', function() {
        appData.settings.theme = this.value;
        applySettings();
        saveDataToStorage();
    });
    
    fontSizeSelect.addEventListener('change', function() {
        appData.settings.fontSize = this.value;
        applySettings();
        saveDataToStorage();
    });
    
    compactViewCheckbox.addEventListener('change', function() {
        appData.settings.compactView = this.checked;
        applySettings();
        saveDataToStorage();
    });
    
    autoSaveCheckbox.addEventListener('change', function() {
        appData.settings.autoSave = this.checked;
        saveDataToStorage();
    });
    
    defaultSortSelect.addEventListener('change', function() {
        appData.settings.defaultSort = this.value;
        saveDataToStorage();
    });
    
    itemsPerPageSelect.addEventListener('change', function() {
        appData.settings.itemsPerPage = parseInt(this.value);
        saveDataToStorage();
    });
    
    resetSettingsBtn.addEventListener('click', resetSettings);
    exportDataBtn.addEventListener('click', exportData);
    clearAllBtn.addEventListener('click', clearAllData);
}

// Application des réglages
function applySettings() {
    // Thème
    document.body.classList.remove('light-theme', 'dark-theme', 'blue-theme', 'green-theme');
    document.body.classList.add(`${appData.settings.theme}-theme`);
    
    // Taille de police
    document.body.style.fontSize = getFontSizeValue(appData.settings.fontSize);
    
    // Vue compacte
    if (appData.settings.compactView) {
        document.querySelectorAll('.file-item').forEach(item => {
            item.classList.add('compact');
        });
    } else {
        document.querySelectorAll('.file-item').forEach(item => {
            item.classList.remove('compact');
        });
    }
    
    // Application des couleurs de thème
    applyThemeColors(appData.settings.theme);
}

function getFontSizeValue(size) {
    const sizes = {
        'small': '14px',
        'medium': '16px',
        'large': '18px',
        'x-large': '20px'
    };
    return sizes[size] || '16px';
}

function applyThemeColors(theme) {
    const root = document.documentElement;
    
    // Réinitialisation des couleurs
    root.style.removeProperty('--primary-color');
    root.style.removeProperty('--secondary-color');
    root.style.removeProperty('--accent-color');
    
    switch(theme) {
        case 'dark':
            root.style.setProperty('--primary-color', '#34495e');
            root.style.setProperty('--secondary-color', '#2c3e50');
            root.style.setProperty('--accent-color', '#1abc9c');
            break;
        case 'blue':
            root.style.setProperty('--primary-color', '#2980b9');
            root.style.setProperty('--secondary-color', '#1c5a7a');
            root.style.setProperty('--accent-color', '#e74c3c');
            break;
        case 'green':
            root.style.setProperty('--primary-color', '#27ae60');
            root.style.setProperty('--secondary-color', '#1e8449');
            root.style.setProperty('--accent-color', '#e67e22');
            break;
        default: // light
            root.style.setProperty('--primary-color', '#3498db');
            root.style.setProperty('--secondary-color', '#2c3e50');
            root.style.setProperty('--accent-color', '#e74c3c');
    }
}

// Réinitialisation des réglages
function resetSettings() {
    if (!confirm('Réinitialiser tous les réglages aux valeurs par défaut ?')) {
        return;
    }
    
    appData.settings = {
        theme: 'light',
        fontSize: 'medium',
        compactView: false,
        autoSave: true,
        defaultSort: 'date',
        itemsPerPage: 10
    };
    
    initSettingsListeners();
    applySettings();
    saveDataToStorage();
    showNotification('Réglages réinitialisés avec succès!');
}

// Exportation des données
function exportData() {
    const dataStr = JSON.stringify(appData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'chimie-app-data.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showNotification('Données exportées avec succès!');
}

// Suppression de toutes les données
function clearAllData() {
    if (!confirm('Êtes-vous sûr de vouloir supprimer tous les fichiers ? Cette action est irréversible.')) {
        return;
    }
    
    appData.cours = [];
    appData.exercices = [];
    appData.controles = [];
    
    renderAllLists();
    saveDataToStorage();
    showNotification('Tous les fichiers ont été supprimés!');
}

// Affichage des notifications
function showNotification(message) {
    // Vérifier s'il existe déjà une notification
    let notification = document.querySelector('.notification');
    if (notification) {
        notification.remove();
    }
    
    // Créer la notification
    notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Styles pour la notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: #2ecc71;
        color: white;
        padding: 15px 20px;
        border-radius: 6px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 1001;
        animation: slideIn 0.3s ease;
    `;
    
    notification.querySelector('.notification-content').style.cssText = `
        display: flex;
        align-items: center;
        gap: 10px;
    `;
    
    // Ajouter au document
    document.body.appendChild(notification);
    
    // Retirer après 3 secondes
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
    
    // Ajouter les animations CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}