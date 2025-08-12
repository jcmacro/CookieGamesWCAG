// Variables globales
let cart = [];
let selectedPaymentMethod = null;
let currentGameForComment = '';
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let comments = JSON.parse(localStorage.getItem('comments')) || {};

// Mostrar modal de login
function showLoginModal() {
    const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
    loginModal.show();
}

// Mostrar modal de registro
function showRegisterModal() {
    const registerModal = new bootstrap.Modal(document.getElementById('registerModal'));
    registerModal.show();
    const loginModal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
    if (loginModal) loginModal.hide();
}

// Abrir modal de comentarios
function openCommentModal(gameTitle) {
    currentGameForComment = gameTitle;
    const commentModal = new bootstrap.Modal(document.getElementById('commentModal'));
    document.getElementById('commentModalTitle').textContent = `Comentario sobre ${gameTitle}`;
    commentModal.show();
}

// Guardar comentario
function saveComment() {
    const commentText = document.getElementById('commentText').value;
    if (commentText.trim() !== '') {
        if (!comments[currentGameForComment]) {
            comments[currentGameForComment] = [];
        }
        comments[currentGameForComment].push(commentText);
        localStorage.setItem('comments', JSON.stringify(comments));
        
        const commentModal = bootstrap.Modal.getInstance(document.getElementById('commentModal'));
        if (commentModal) commentModal.hide();
        showNotification('Comentario guardado exitosamente');
    }
}

// Abrir carrito de compras
function openCheckout() {
    const checkoutPage = document.getElementById('checkout-page');
    checkoutPage.hidden = false;
    checkoutPage.style.display = 'block';
    checkoutPage.classList.add('show');
    renderCartItems();
}

// Cerrar carrito de compras
function closeCheckout() {
    const checkoutPage = document.getElementById('checkout-page');
    checkoutPage.hidden = true;
    checkoutPage.style.display = 'none';
    checkoutPage.classList.remove('show');
}

// Añadir al carrito
function addToCart(event, title, price, link) {
    event.stopPropagation();
    
    const existingItem = cart.find(item => item.title === title);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            title,
            price,
            link,
            quantity: 1,
            removed: false
        });
    }
    
    updateCartCount();
    updateCartStorage();
    showNotification(`${title} añadido al carrito`);
}

// Actualizar contador del carrito
function updateCartCount() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    document.getElementById('cart-count').textContent = count;
}

// Actualizar almacenamiento del carrito
function updateCartStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Cargar carrito desde localStorage
function loadCartFromStorage() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartCount();
    }
}

// Llamar esta función al inicio
document.addEventListener('DOMContentLoaded', function() {
    loadCartFromStorage();

});

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadSection('inicio');
    setupNavigation();
    setupScreenReaderHover();
    updateCartCount();
});

// Configurar eventos de hover para lector de pantalla
function setupScreenReaderHover() {
    document.body.addEventListener('mouseover', function(e) {
        if (document.body.classList.contains('reader-mode')) {
            const target = e.target;
            if (target.textContent && target.textContent.trim() !== '') {
                responsiveVoice.speak(target.textContent.trim(), "Spanish Latin American Female");
            }
        }
    });
}

// Función para cargar secciones
function loadSection(sectionId) {
    const section = gamesData.find(s => s.id === sectionId);
    if (!section) return;
    
    const dynamicContent = document.getElementById('dynamic-content');
    let html = `
        <section id="${section.id}" class="mb-5" aria-labelledby="${section.id}-heading">
            <h2 id="${section.id}-heading" class="mb-4">${section.title}</h2>
            <div class="row g-4">
    `;
    
    section.games.forEach(game => {
        const priceHtml = game.price === 0 ? 
            '<p class="free text-success mb-0">FREE TO PLAY</p>' : 
            `<p class="game-price mb-0">$${game.price.toFixed(2)}</p>`;
        
        html += `
            <div class="col-md-6 col-lg-3">
                <article class="game-card h-100">
                    <div class="game-image-container">
                        <img src="${game.image}" alt="${game.altText}" class="game-image img-fluid">
                        <div class="game-overlay">
                            <button class="game-action-btn" onclick="addToCart(event, '${game.title}', ${game.price}, '${game.link}')" aria-label="Añadir ${game.title} al carrito">
                                <i class="fas fa-cart-plus"></i>
                            </button>
                            <button class="game-action-btn" onclick="toggleFavorite(event, '${game.title}')" aria-label="Añadir ${game.title} a favoritos">
                                <i class="far fa-star"></i>
                            </button>
                            <button class="game-action-btn" onclick="openCommentModal('${game.title}')" aria-label="Añadir comentario a ${game.title}">
                                <i class="far fa-comment"></i>
                            </button>
                            <button class="game-action-btn web-btn" onclick="window.open('${game.link}', '_blank')" aria-label="Visitar página web de ${game.title}">
                                <i class="fas fa-external-link-alt"></i>
                            </button>
                        </div>
                    </div>
                    <div class="game-info p-3">
                        <h3 class="game-title h5">${game.title}</h3>
                        ${priceHtml}
                    </div>
                </article>
            </div>
        `;
    });
    
    html += `</div></section>`;
    dynamicContent.innerHTML = html;
    updateFavoriteButtons();
    updateActiveLinks(sectionId);
}

// Configurar eventos de navegación
function setupNavigation() {
    // Navegación principal
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            loadSection(sectionId);
            
            // Cerrar menú móvil si está abierto
            const mobileNav = document.getElementById('mobile-nav');
            if (mobileNav.classList.contains('show')) {
                mobileNav.classList.remove('show');
            }
            
            // Desplazamiento suave
            document.getElementById('main-content').scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
}

// Actualizar enlaces activos
function updateActiveLinks(activeSection) {
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('data-section') === activeSection) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Función mejorada para eliminar items del carrito
function removeFromCart(index) {
    // Marcar como eliminado antes de remover
    const item = cart[index];
    item.removed = true;
    
    // Actualizar UI inmediatamente
    renderCartItems();
    
    // Esperar un poco para la animación
    setTimeout(() => {
        cart.splice(index, 1);
        updateCartCount();
        updateCartStorage();
        renderCartItems();

        if (cart.length === 0) {
            document.getElementById('empty-cart-message').style.display = 'block';
        }
    }, 300);
}

// Función mejorada para renderizar items del carrito
function renderCartItems() {
    const cartItemsContainer = document.getElementById('checkout-items');
    const emptyCartMessage = document.getElementById('empty-cart-message');

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p id="empty-cart-message">Tu carrito está vacío</p>';
        document.getElementById('checkout-total').textContent = '0.00';
        return;
    } else {
        emptyCartMessage.style.display = 'none';
    }

    let html = '';
    let total = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        
        // Solo sumar al total si no está marcado como eliminado
        if (!item.removed) {
            total += itemTotal;
        }

        html += `
            <div class="checkout-item ${item.removed ? 'removed-item' : ''}">
                <div class="checkout-item-info">
                    <h4>${item.title}</h4>
                    <p>Cantidad: ${item.quantity} | Precio unitario: $${item.price.toFixed(2)}</p>
                </div>
                <div class="checkout-item-price">$${itemTotal.toFixed(2)}</div>
                <button class="remove-item btn btn-sm btn-danger" onclick="removeFromCart(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    });

    cartItemsContainer.innerHTML = html;
    document.getElementById('checkout-total').textContent = total.toFixed(2);
}

// Funciones de métodos de pago
function selectPaymentMethod(method) {
    selectedPaymentMethod = method;
    const paymentMethods = document.querySelectorAll('.payment-method');

    paymentMethods.forEach(pm => {
        pm.classList.remove('selected');
    });

    event.currentTarget.classList.add('selected');

    document.getElementById('selected-payment-method').textContent = `Método seleccionado: ${getPaymentMethodName(method)}`;
    document.querySelector('.btn-pay').disabled = false;
}

function getPaymentMethodName(method) {
    switch (method) {
        case 'paypal':
            return 'PayPal';
        case 'credit-card':
            return 'Tarjeta de Crédito';
        case 'bank-transfer':
            return 'Transferencia Bancaria';
        case 'crypto':
            return 'Criptomonedas';
        default:
            return '';
    }
}

function processPayment() {
    if (!selectedPaymentMethod) {
        alert('Por favor selecciona un método de pago');
        return;
    }

    if (cart.length === 0) {
        alert('Tu carrito está vacío');
        return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const paymentMethod = getPaymentMethodName(selectedPaymentMethod);

    alert(`Pago de $${total.toFixed(2)} procesado con ${paymentMethod}. ¡Gracias por tu compra!`);

    // Vaciar carrito
    cart = [];
    updateCartCount();
    updateCartStorage();
    renderCartItems();
    closeCheckout();

    // Resetear método de pago
    selectedPaymentMethod = null;
    document.getElementById('selected-payment-method').textContent = 'No has seleccionado un método de pago';
    document.querySelector('.btn-pay').disabled = true;

    // Quitar selección de métodos de pago
    document.querySelectorAll('.payment-method').forEach(pm => {
        pm.classList.remove('selected');
    });
}

// Funciones de favoritos
function toggleFavorite(event, gameTitle) {
    event.stopPropagation();

    const index = favorites.indexOf(gameTitle);
    const button = event.currentTarget;

    if (index === -1) {
        favorites.push(gameTitle);
        button.innerHTML = '<i class="fas fa-star"></i>';
        showNotification(`${gameTitle} añadido a favoritos`);
    } else {
        favorites.splice(index, 1);
        button.innerHTML = '<i class="far fa-star"></i>';
        showNotification(`${gameTitle} eliminado de favoritos`);
    }

    localStorage.setItem('favorites', JSON.stringify(favorites));
}

function updateFavoriteButtons() {
    document.querySelectorAll('.game-action-btn').forEach(button => {
        const onclickAttr = button.getAttribute('onclick');
        if (onclickAttr && onclickAttr.includes('toggleFavorite')) {
            const gameTitle = onclickAttr.match(/'(.*?)'/)[1];
            if (favorites.includes(gameTitle)) {
                button.innerHTML = '<i class="fas fa-star"></i>';
            } else {
                button.innerHTML = '<i class="far fa-star"></i>';
            }
        }
    });
}

// Función de notificación
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('show');
    }, 10);

    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Estilos para notificación (se añaden dinámicamente)
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    .notification {
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--primary-color);
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
        opacity: 0;
        transition: opacity 0.3s;
        z-index: 1100;
    }
    
    .notification.show {
        opacity: 1;
    }
`;
document.head.appendChild(notificationStyles);