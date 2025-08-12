/**
 * Cookie Games - Accessibility Module
 * Maneja todas las funcionalidades de accesibilidad del sitio
 * @version 1.2
 */

// Funcionalidad principal
document.addEventListener('DOMContentLoaded', function() {
    initializeAccessibilityMenu();
    setupAccessibilityFeatures();
    addColorBlindnessFilters();
});

function setupScreenReader() {
    const screenReaderToggle = document.getElementById('screen-reader-toggle');
    if (!screenReaderToggle) return;

    screenReaderToggle.addEventListener('click', function() {
        document.body.classList.toggle('reader-mode');
        localStorage.setItem('readerMode', document.body.classList.contains('reader-mode'));
        
        if (document.body.classList.contains('reader-mode')) {
            responsiveVoice.speak("Modo lectura activado. Pase el cursor sobre el texto para escucharlo.", "Spanish Latin American Female");
        } else {
            responsiveVoice.cancel();
            responsiveVoice.speak("Modo lectura desactivado", "Spanish Latin American Female");
        }
        
        updateActiveStates();
    });
    
    if (localStorage.getItem('readerMode') === 'true') {
        document.body.classList.add('reader-mode');
    }
}

// 1. Menú de Accesibilidad
function initializeAccessibilityMenu() {
    const mainBtn = document.getElementById('accessibility-main-btn');
    const menu = document.getElementById('accessibility-menu');
    
    if (!mainBtn || !menu) return;

    // Toggle del menú
    mainBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        menu.hidden = !menu.hidden;
        
        // Enfocar el primer elemento al abrir (para navegación por teclado)
        if (!menu.hidden) {
            setTimeout(() => {
                const firstOption = menu.querySelector('button');
                if (firstOption) firstOption.focus();
            }, 100);
        }
    });

    // Cerrar menú al hacer clic fuera
    document.addEventListener('click', function(e) {
        if (!menu.contains(e.target)) {
            menu.hidden = true;
        }
    });

    // Prevenir cierre accidental
    menu.addEventListener('click', function(e) {
        e.stopPropagation();
    });

    // Cerrar con Escape key
    menu.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            menu.hidden = true;
            mainBtn.focus();
        }
    });
}

// 2. Configuración de características
function setupAccessibilityFeatures() {
    // Alto contraste
    setupContrastToggle();
    
    // Tamaño de texto
    setupFontSizeControls();
    
    // Modos de daltonismo
    setupColorBlindnessModes();
    
    // Lector de pantalla
    setupScreenReader();
    
    // Estados activos
    updateActiveStates();
}

// 3. Funcionalidades individuales
function setupContrastToggle() {
    const contrastToggle = document.getElementById('contrast-toggle');
    if (!contrastToggle) return;

    contrastToggle.addEventListener('click', function() {
        document.body.classList.toggle('high-contrast');
        localStorage.setItem('highContrast', document.body.classList.contains('high-contrast'));
        updateActiveStates();
        
        // Feedback auditivo
        if (document.body.classList.contains('high-contrast')) {
            responsiveVoice.speak("Alto contraste activado", "Spanish Latin American Female");
        } else {
            responsiveVoice.speak("Alto contraste desactivado", "Spanish Latin American Female");
        }
    });

    // Estado inicial
    if (localStorage.getItem('highContrast') === 'true') {
        document.body.classList.add('high-contrast');
    }
}

function setupFontSizeControls() {
    const fontIncrease = document.getElementById('font-increase');
    const fontDecrease = document.getElementById('font-decrease');
    
    if (fontIncrease) {
        fontIncrease.addEventListener('click', function() {
            changeFontSize(1);
        });
    }
    
    if (fontDecrease) {
        fontDecrease.addEventListener('click', function() {
            changeFontSize(-1);
        });
        
        // Doble clic para resetear
        fontDecrease.addEventListener('dblclick', function() {
            document.documentElement.style.fontSize = '16px';
            localStorage.removeItem('fontSize');
            updateActiveStates();
            responsiveVoice.speak("Tamaño de texto restablecido", "Spanish Latin American Female");
        });
    }
    
    // Tamaño guardado
    const savedFontSize = localStorage.getItem('fontSize');
    if (savedFontSize) {
        document.documentElement.style.fontSize = savedFontSize + 'px';
    }
}

function setupColorBlindnessModes() {
    const modes = [
        { id: 'protanopia-toggle', mode: 'protanopia' },
        { id: 'deuteranopia-toggle', mode: 'deuteranopia' },
        { id: 'tritanopia-toggle', mode: 'tritanopia' }
    ];
    
    modes.forEach(({ id, mode }) => {
        const toggle = document.getElementById(id);
        if (toggle) {
            toggle.addEventListener('click', function() {
                document.body.classList.toggle(`${mode}-mode`);
                localStorage.setItem(`${mode}Mode`, document.body.classList.contains(`${mode}-mode`));
                resetOtherColorModes(mode);
                updateActiveStates();
                
                // Feedback de voz
                if (document.body.classList.contains(`${mode}-mode`)) {
                    responsiveVoice.speak(`Modo ${mode} activado`, "Spanish Latin American Female");
                } else {
                    responsiveVoice.speak(`Modo ${mode} desactivado`, "Spanish Latin American Female");
                }
            });
            
            // Estado inicial
            if (localStorage.getItem(`${mode}Mode`) === 'true') {
                document.body.classList.add(`${mode}-mode`);
            }
        }
    });
}

function setupScreenReader() {
    const screenReaderToggle = document.getElementById('screen-reader-toggle');
    if (!screenReaderToggle) return;

    screenReaderToggle.addEventListener('click', function() {
        document.body.classList.toggle('reader-mode');
        localStorage.setItem('readerMode', document.body.classList.contains('reader-mode'));
        
        if (document.body.classList.contains('reader-mode')) {
            readPageContent();
            responsiveVoice.speak("Modo lectura activado", "Spanish Latin American Female");
        } else if (typeof responsiveVoice !== 'undefined') {
            responsiveVoice.cancel();
        }
        
        updateActiveStates();
    });
    
    // Estado inicial
    if (localStorage.getItem('readerMode') === 'true') {
        document.body.classList.add('reader-mode');
    }
}

// 4. Funciones auxiliares
function changeFontSize(step) {
    const html = document.documentElement;
    const currentSize = parseFloat(window.getComputedStyle(html, null).getPropertyValue('font-size'));
    const newSize = currentSize + (step * 2);

    if (newSize >= 12 && newSize <= 24) {
        html.style.fontSize = newSize + 'px';
        localStorage.setItem('fontSize', newSize.toString());
        updateActiveStates();
        
        // Feedback auditivo
        const newPercentage = Math.round((newSize / 16) * 100);
        responsiveVoice.speak(`Tamaño de texto al ${newPercentage} por ciento`, "Spanish Latin American Female");
    }
}

function resetOtherColorModes(currentMode) {
    const modes = ['protanopia', 'deuteranopia', 'tritanopia'];
    modes.forEach(mode => {
        if (mode !== currentMode) {
            document.body.classList.remove(`${mode}-mode`);
            localStorage.removeItem(`${mode}Mode`);
        }
    });
}

function updateActiveStates() {
    // Alto contraste
    toggleActiveClass('contrast-toggle', document.body.classList.contains('high-contrast'));
    
    // Modos de color
    ['protanopia', 'deuteranopia', 'tritanopia'].forEach(mode => {
        toggleActiveClass(`${mode}-toggle`, document.body.classList.contains(`${mode}-mode`));
    });
    
    // Lector de pantalla
    toggleActiveClass('screen-reader-toggle', document.body.classList.contains('reader-mode'));
}

function toggleActiveClass(elementId, isActive) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    if (isActive) {
        element.classList.add('active');
        element.setAttribute('aria-pressed', 'true');
    } else {
        element.classList.remove('active');
        element.setAttribute('aria-pressed', 'false');
    }
}

function readPageContent() {
    if (typeof responsiveVoice === 'undefined') return;
    
    const mainContent = document.getElementById('main-content');
    if (!mainContent) return;
    
    // Obtener texto legible (eliminar espacios duplicados y saltos de línea)
    const textToRead = mainContent.textContent
        .replace(/\s+/g, ' ')
        .trim();
    
    responsiveVoice.speak(textToRead, 'Spanish Latin American Female', {
        rate: 0.9,
        pitch: 1,
        volume: 1
    });
}

// 5. Filtros SVG para modos de daltonismo
function addColorBlindnessFilters() {
    if (document.querySelector('.svg-filters')) return;
    
    const svgFilters = `
        <svg class="svg-filters" aria-hidden="true">
            <defs>
                <filter id="protanopia" color-interpolation-filters="sRGB">
                    <feColorMatrix type="matrix" values="0.567,0.433,0,0,0 0.558,0.442,0,0,0 0,0.242,0.758,0,0 0,0,0,1,0"></feColorMatrix>
                </filter>
                <filter id="deuteranopia" color-interpolation-filters="sRGB">
                    <feColorMatrix type="matrix" values="0.625,0.375,0,0,0 0.7,0.3,0,0,0 0,0.3,0.7,0,0 0,0,0,1,0"></feColorMatrix>
                </filter>
                <filter id="tritanopia" color-interpolation-filters="sRGB">
                    <feColorMatrix type="matrix" values="0.95,0.05,0,0,0 0,0.433,0.567,0,0 0,0.475,0.525,0,0 0,0,0,1,0"></feColorMatrix>
                </filter>
            </defs>
        </svg>
    `;
    
    document.body.insertAdjacentHTML('beforeend', svgFilters);
}

// Inicialización de eventos de teclado para accesibilidad
document.addEventListener('keydown', function(e) {
    // Atajo: Ctrl + Alt + A abre el menú de accesibilidad
    if (e.ctrlKey && e.altKey && e.key === 'a') {
        const btn = document.getElementById('accessibility-main-btn');
        if (btn) {
            btn.click();
            e.preventDefault();
        }
    }
});