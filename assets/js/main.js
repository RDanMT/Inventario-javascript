// main.js

// 1. EL ESTADO DE NUESTRA APLICACIÓN (State)
// Array por defecto para la primera vez que entran
const defaultInventory = [
    {
        id: 1,
        name: "Laptop Pro M2",
        sku: "LP-001",
        category: "Electrónica",
        stock: 45,
        price: 1299.00
    },
    {
        id: 2,
        name: "Teclado Mecánico",
        sku: "TM-042",
        category: "Accesorios",
        stock: 5,
        price: 120.00
    },
    {
        id: 3,
        name: "Monitor 4K 27\"",
        sku: "MN-274K",
        category: "Pantallas",
        stock: 0,
        price: 350.00
    }
];

// Cargar desde localStorage, si está vacío (null) usamos el defaultInventory
let inventory = JSON.parse(localStorage.getItem('myInventory')) || defaultInventory;

// Función para guardar siempre el estado actual en el navegador
const saveToLocalStorage = () => {
    localStorage.setItem('myInventory', JSON.stringify(inventory));
};

// Seleccionamos el elemento del DOM (HTML) donde inyectaremos los datos
const tableBody = document.querySelector('#inventory-body');

// 2. FUNCIÓN PARA PINTAR LA TABLA (Render)
const renderTable = () => {
    // Si no estamos en index.html, esto será null, así que evitamos el error
    if (!tableBody) return;

    // Primero limpiamos la tabla por si ya tenía datos
    tableBody.innerHTML = '';

    // Iteramos sobre cada producto usando el método moderno .forEach()
    inventory.forEach(product => {
        // Determinamos cómo se verá la etiqueta de estado basada en el stock
        let badgeClass = product.stock > 10 ? 'badge-success' : (product.stock > 0 ? 'badge-warning' : 'badge-danger');
        let statusText = product.stock > 10 ? 'En Stock' : (product.stock > 0 ? 'Bajo Stock' : 'Agotado');

        // Creamos la fila completa (<tr>) construyendo un string de HTML
        const rowHTML = `
            <tr>
                <td>
                    <strong>${product.name}</strong>
                    <span class="text-sm">SKU: ${product.sku}</span>
                </td>
                <td>${product.category}</td>
                <td>${product.stock}</td>
                <td>$${product.price.toFixed(2)}</td>
                <td><span class="badge ${badgeClass}">${statusText}</span></td>
                <td>
                    <button class="btn-icon" onclick="editProduct(${product.id})">✏️</button> 
                    <button class="btn-icon" onclick="deleteProduct(${product.id})">🗑️</button>
                </td>
            </tr>
        `;

        // Lo insertamos en nuestro tbody
        tableBody.insertAdjacentHTML('beforeend', rowHTML);
    });
};

// Referencias al DOM para las tarjetas
const totalProductsEl = document.querySelector('#total-products');
const lowStockEl = document.querySelector('#low-stock');
const outOfStockEl = document.querySelector('#out-of-stock');

// FUNCIÓN PARA ACTUALIZAR DASHBOARD
const updateDashboard = () => {
    // Verificamos si las tarjetas existen en la página actual
    if (!totalProductsEl || !lowStockEl || !outOfStockEl) return;

    // Total es el número de elementos en el array
    totalProductsEl.textContent = inventory.length;

    // Filtramos para crear un nuevo array con los que tienen poco stock y contamos su longitud
    const lowStockCount = inventory.filter(product => product.stock > 0 && product.stock <= 10).length;
    lowStockEl.textContent = lowStockCount;

    // Filtramos agotados
    const outOfStockCount = inventory.filter(product => product.stock === 0).length;
    outOfStockEl.textContent = outOfStockCount;
};

// FUNCIÓN PARA PINTAR LA CUADRÍCULA (GRID) EN PRODUCTOS.HTML
const productGrid = document.querySelector('#product-grid');

const renderGrid = (productsToShow = inventory) => {
    // Si no estamos en productos.html, evitamos error
    if (!productGrid) return;

    productGrid.innerHTML = '';

    // Si la búsqueda no arroja resultados, mostramos un mensaje amigable
    if (productsToShow.length === 0) {
        productGrid.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; color: var(--clr-text-muted); padding: 2rem;">No se encontraron productos que coincidan con tu búsqueda.</div>';
        return;
    }

    productsToShow.forEach(product => {
        // Lógica de imágenes por defecto según categoría
        let imgUrl = "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80"; // Default Laptop
        if (product.category === 'Accesorios') imgUrl = "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=400&q=80";
        if (product.category === 'Pantallas') imgUrl = "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=400&q=80";

        let badgeClass = product.stock > 10 ? 'badge-success' : (product.stock > 0 ? 'badge-warning' : 'badge-danger');
        let statusText = product.stock > 10 ? `${product.stock} en Stock` : (product.stock > 0 ? 'Bajo Stock' : 'Agotado');
        let emptyStockClass = product.stock === 0 ? 'empty-stock' : '';

        const cardHTML = `
            <div class="product-card">
                <div class="product-img ${emptyStockClass}">
                    <img src="${imgUrl}" alt="${product.name}">
                    <span class="product-badge badge ${badgeClass}">${statusText}</span>
                </div>
                <div class="product-info">
                    <span class="product-category">${product.category}</span>
                    <h3 class="product-title">${product.name}</h3>
                    <div class="product-price">$${product.price.toFixed(2)}</div>
                    <div class="product-actions">
                        <button class="btn-secondary" onclick="editProduct(${product.id})">Editar</button>
                        <button class="btn-icon" onclick="deleteProduct(${product.id})">🗑️</button>
                    </div>
                </div>
            </div>
        `;

        productGrid.insertAdjacentHTML('beforeend', cardHTML);
    });
};

// ==========================================
// GRÁFICOS EN REPORTES.HTML (Usando Chart.js)
// ==========================================
const ctx = document.getElementById('categoryChart');
let myChart = null; // Guardamos referencia al gráfico para poder actualizarlo

const renderCharts = () => {
    // Si no estamos en reportes.html, no hacemos nada
    if (!ctx) return;

    // Calcular cuántos productos hay por cada categoría
    const categoryCounts = inventory.reduce((acc, product) => {
        const cat = product.category || 'Otros';
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
    }, {});

    const labels = Object.keys(categoryCounts);
    const data = Object.values(categoryCounts);

    // Destruimos el gráfico anterior si existe
    if (myChart) {
        myChart.destroy();
    }

    // Crear el nuevo gráfico con Chart.js
    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                label: 'Cantidad de Productos',
                data: data,
                backgroundColor: [
                    '#4f46e5', // Indigo (Electrónica)
                    '#10b981', // Verde (Pantallas)
                    '#f59e0b', // Naranja (Accesorios)
                    '#ef4444'  // Rojo (Otros)
                ],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right'
                }
            }
        }
    });

    // Actualizar también los números del resumen rápido estático
    const totalValue = inventory.reduce((total, p) => total + (p.price * p.stock), 0);
    const statBoxes = document.querySelectorAll('.stat-box h3');
    if (statBoxes.length >= 2) {
        statBoxes[0].textContent = '$' + totalValue.toLocaleString('es-MX', { minimumFractionDigits: 2 });
        statBoxes[0].previousElementSibling.textContent = 'Valor del Inventario';
        statBoxes[1].textContent = inventory.reduce((total, p) => total + p.stock, 0);
        statBoxes[1].previousElementSibling.textContent = 'Artículos Totales';
    }
};

// Modifica la parte final del archivo para llamar a esto también
const initApp = () => {
    renderTable();        // Se ejecuta si existe la tabla
    updateDashboard();    // Se ejecuta si existen las tarjetas
    renderGrid();         // Se ejecuta si existe la cuadrícula
    renderCharts();       // Se ejecuta si existe el canvas del gráfico
};

initApp(); // Llamamos a la inicialización al cargar el script

// Buscamos cualquier formulario con ID 'new-product-form' de forma específica (por si hay más de 1 formulario en el HTML)
const actualForm = document.querySelector('#new-product-form') || document.querySelector('.product-form');

// EVENT LISTENER PARA BOTÓN "NUEVO PRODUCTO" (Limpiar formulario)
const btnNewProduct = document.querySelector('#btn-new-product');
if (btnNewProduct && actualForm) {
    btnNewProduct.addEventListener('click', () => {
        actualForm.reset();
        document.querySelector('#product-id').value = '';
        document.querySelector('.modal-header h2').textContent = 'Agregar Nuevo Producto';
        document.querySelector('#save-product-btn').textContent = 'Guardar Producto';
    });
}

// EVENT LISTENER PARA GUARDAR O EDITAR PRODUCTO
if (actualForm) {
    actualForm.addEventListener('submit', (e) => {
        // 1. Evita que la página se recargue (comportamiento por defecto de html)
        e.preventDefault();

        // 2. Extraer los valores de los inputs
        const editId = document.querySelector('#product-id').value;
        const newName = document.querySelector('#product-name').value;
        const newSku = document.querySelector('#product-sku').value;
        const newCategory = document.querySelector('#product-category').value;
        const newPrice = Number(document.querySelector('#product-price').value);
        const newStock = Number(document.querySelector('#product-stock').value);

        if (editId) {
            // Es una edición: buscamos su índice y actualizamos los campos
            const index = inventory.findIndex(p => p.id === Number(editId));
            if (index !== -1) {
                inventory[index].name = newName;
                inventory[index].sku = newSku;
                inventory[index].category = newCategory;
                inventory[index].price = newPrice;
                inventory[index].stock = newStock;
            }
        } else {
            // Es nuevo: 3. Crear un nuevo objeto 
            const newProduct = {
                id: Date.now(), // Truco rápido para generar un ID único
                name: newName,
                sku: newSku,
                category: newCategory,
                stock: newStock,
                price: newPrice
            };

            // 4. Agregar al inventario principal
            inventory.push(newProduct);
        }

        // Guardar en localStorage cada vez que modificamos datos
        saveToLocalStorage();

        // 5. Volver a renderizar la UI
        renderTable();
        updateDashboard();
        renderGrid();
        renderCharts();

        // 6. Limpiar el formulario y resetear el ID oculto
        actualForm.reset();
        document.querySelector('#product-id').value = '';

        // 7. Cerrar el modal desmarcando el checkbox
        document.querySelector('#modal-toggle').checked = false;
    });
}

// FUNCIÓN PARA EDITAR UN PRODUCTO
window.editProduct = (id) => {
    // Buscar el producto en nuestro estado
    const product = inventory.find(p => p.id === id);
    if (!product) return;

    // Llenar el formulario con sus datos actuales
    document.querySelector('#product-id').value = product.id;
    document.querySelector('#product-name').value = product.name;
    document.querySelector('#product-sku').value = product.sku;
    document.querySelector('#product-category').value = product.category;
    document.querySelector('#product-price').value = product.price;
    document.querySelector('#product-stock').value = product.stock;

    // Actualizar visualmente la ventana modal
    document.querySelector('.modal-header h2').textContent = 'Editar Producto';
    document.querySelector('#save-product-btn').textContent = 'Actualizar Producto';

    // Abrir el modal artificialmente
    document.querySelector('#modal-toggle').checked = true;
};

// FUNCIÓN PARA ELIMINAR UN PRODUCTO
window.deleteProduct = (id) => {
    if (confirm('¿Estás seguro de que deseas eliminar este producto?')) {
        inventory = inventory.filter(product => product.id !== id);

        saveToLocalStorage();
        renderTable();
        updateDashboard();
        renderGrid();
        renderCharts();
    }
};

// ==========================================
// FUNCIONALIDAD DE BÚSQUEDA Y FILTROS EN PRODUCTOS.HTML
// ==========================================
const searchInput = document.querySelector('.search-input');
const filterSelect = document.querySelector('.filter-select');

const applyFilters = () => {
    if (!searchInput || !filterSelect) return;

    const searchTerm = searchInput.value.toLowerCase();
    const categoryTerm = filterSelect.value;

    const filteredProducts = inventory.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) ||
            product.sku.toLowerCase().includes(searchTerm);

        const matchesCategory = categoryTerm === 'Todas las categorías' || product.category === categoryTerm;

        return matchesSearch && matchesCategory;
    });

    renderGrid(filteredProducts);
};

if (searchInput && filterSelect) {
    searchInput.addEventListener('input', applyFilters);
    filterSelect.addEventListener('change', applyFilters);
}
