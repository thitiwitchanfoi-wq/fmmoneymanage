let sales = [];
let categories = [];
let products = [];
let currentFilter = { categoryId: '' };
let accounts = {
  water: { balance: 0, capital: 0, profit: 0, transactions: [], version: 2 },
  shrimp: { balance: 0, capital: 0, profit: 0, transactions: [], version: 2 }
};
let rentGoalData = {
  goal: 10000,
  saved: 0,
  history: []
};

function getEl(id) {
  return document.getElementById(id);
}

function setValue(id, value) {
  const el = getEl(id);
  if (el) el.value = value;
}

function getValue(id) {
  const el = getEl(id);
  return el ? el.value : '';
}

function setHTML(id, html) {
  const el = getEl(id);
  if (el) el.innerHTML = html;
}

function setText(id, text) {
  const el = getEl(id);
  if (el) el.textContent = text;
}

function setDisplay(id, display) {
  const el = getEl(id);
  if (el) el.style.display = display;
}

function initData() {
  const savedSales = localStorage.getItem('sales');
  const savedCategories = localStorage.getItem('categories');
  const savedProducts = localStorage.getItem('products');
  const savedAccounts = localStorage.getItem('accounts');
  
  sales = savedSales ? JSON.parse(savedSales) : [];
  categories = savedCategories ? JSON.parse(savedCategories) : [];
  products = savedProducts ? JSON.parse(savedProducts) : [];
  accounts = savedAccounts ? JSON.parse(savedAccounts) : {
    water: { balance: 0, capital: 0, profit: 0, transactions: [], version: 2 },
    shrimp: { balance: 0, capital: 0, profit: 0, transactions: [], version: 2 }
  };
  
  migrateAccounts();
  loadRentGoal();
  
  if (categories.length === 0) {
    categories = [
      { id: 1, name: 'อาหาร' },
      { id: 2, name: 'เครื่องดื่ม' },
      { id: 3, name: 'ของใช้' }
    ];
    saveCategories();
  }
  
  if (products.length === 0) {
    products = [
      { id: 1, name: 'ข้าวผัด' },
      { id: 2, name: 'กาแฟ' },
      { id: 3, name: 'น้ำดื่ม' }
    ];
    saveProducts();
  }
}

function migrateAccounts() {
  ['water', 'shrimp'].forEach(accountType => {
    const account = accounts[accountType];
    
    if (!account.version || account.version < 2) {
      account.capital = 0;
      account.profit = 0;
      account.version = 2;
      
      if (account.transactions && Array.isArray(account.transactions)) {
        account.transactions.forEach(t => {
          if (t.type === 'deposit') {
            const depositCapital = t.amount - (t.profit || 0);
            const depositProfit = t.profit || 0;
            t.capitalDelta = depositCapital;
            t.profitDelta = depositProfit;
            account.capital += depositCapital;
            account.profit += depositProfit;
          } else if (t.type === 'withdraw_profit') {
            t.capitalDelta = 0;
            t.profitDelta = -t.amount;
            account.profit -= t.amount;
          } else if (t.type === 'withdraw') {
            t.capitalDelta = -t.amount;
            t.profitDelta = 0;
            account.capital -= t.amount;
          }
        });
      }
      
      account.balance = account.capital + account.profit;
      
      saveAccounts();
    }
  });
}

function saveSales() {
  try {
    localStorage.setItem('sales', JSON.stringify(sales));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      showAlert('formAlert', 'พื้นที่จัดเก็บเต็ม ไม่สามารถบันทึกข้อมูลได้', 'error');
    }
    throw e;
  }
}

function saveAccounts() {
  try {
    localStorage.setItem('accounts', JSON.stringify(accounts));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      showFloatingNotification('พื้นที่จัดเก็บเต็ม ไม่สามารถบันทึกข้อมูลได้', 'danger');
    }
    throw e;
  }
}

function saveCategories() {
  try {
    localStorage.setItem('categories', JSON.stringify(categories));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      showAlert('categoryAlert', 'พื้นที่จัดเก็บเต็ม กรุณาลบรูปภาพบางส่วนหรือลดขนาดรูปภาพ', 'error');
    }
    throw e;
  }
}

function saveProducts() {
  try {
    localStorage.setItem('products', JSON.stringify(products));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      showAlert('productAlert', 'พื้นที่จัดเก็บเต็ม กรุณาลบรูปภาพบางส่วนหรือลดขนาดรูปภาพ', 'error');
    }
    throw e;
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function formatMonth(monthStr) {
  if (!monthStr) return '';
  const monthNames = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
                      'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  const parts = monthStr.split('-');
  if (parts.length === 2) {
    const monthIndex = parseInt(parts[1], 10) - 1;
    return `${monthNames[monthIndex]} ${parseInt(parts[0]) + 543}`;
  }
  return monthStr;
}

function formatNumber(num) {
  return parseFloat(num || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function showAlert(elementId, message, type) {
  showFloatingNotification(message, type);
}

function showFloatingNotification(message, type) {
  const notification = getEl('floatingNotification');
  const textEl = getEl('notificationText');
  
  if (!notification || !textEl) return;
  
  notification.className = 'floating-notification';
  textEl.textContent = message;
  
  setTimeout(() => {
    notification.classList.add('show', type);
  }, 10);
  
  setTimeout(() => {
    notification.classList.remove('show');
  }, 3000);
  
  setTimeout(() => {
    notification.classList.remove(type);
  }, 3500);
}

function showFloatingConfirm(message, onConfirm, onCancel) {
  const dialog = getEl('floatingConfirm');
  const messageEl = getEl('floatingConfirmMessage');
  const okBtn = getEl('floatingConfirmOk');
  const cancelBtn = getEl('floatingConfirmCancel');
  
  if (!dialog || !messageEl || !okBtn || !cancelBtn) return;
  
  messageEl.textContent = message;
  dialog.classList.add('show');
  
  function handleConfirm() {
    dialog.classList.remove('show');
    cleanup();
    if (onConfirm) onConfirm();
  }
  
  function handleCancel() {
    dialog.classList.remove('show');
    cleanup();
    if (onCancel) onCancel();
  }
  
  function cleanup() {
    okBtn.removeEventListener('click', handleConfirm);
    cancelBtn.removeEventListener('click', handleCancel);
  }
  
  okBtn.addEventListener('click', handleConfirm);
  cancelBtn.addEventListener('click', handleCancel);
}

function showConfirm(message, onConfirm) {
  const modal = getEl('confirmModal');
  const messageEl = getEl('confirmMessage');
  const okBtn = getEl('confirmOk');
  const cancelBtn = getEl('confirmCancel');
  const overlay = modal.querySelector('.confirm-overlay');
  
  if (!modal || !messageEl || !okBtn || !cancelBtn) return;
  
  messageEl.textContent = message;
  modal.classList.add('show');
  
  function handleConfirm() {
    modal.classList.remove('show');
    cleanup();
    if (onConfirm) onConfirm();
  }
  
  function handleCancel() {
    modal.classList.remove('show');
    cleanup();
  }
  
  function cleanup() {
    okBtn.removeEventListener('click', handleConfirm);
    cancelBtn.removeEventListener('click', handleCancel);
    overlay.removeEventListener('click', handleCancel);
  }
  
  okBtn.addEventListener('click', handleConfirm);
  cancelBtn.addEventListener('click', handleCancel);
  overlay.addEventListener('click', handleCancel);
}

function showPage(page) {
  setDisplay('homePage', page === 'home' ? 'block' : 'none');
  setDisplay('categoriesPage', page === 'categories' ? 'block' : 'none');
  setDisplay('productsPage', page === 'products' ? 'block' : 'none');
  setDisplay('calculatorPage', page === 'calculator' ? 'block' : 'none');
  setDisplay('waterAccountPage', page === 'waterAccount' ? 'block' : 'none');
  setDisplay('shrimpAccountPage', page === 'shrimpAccount' ? 'block' : 'none');
  setDisplay('rentGoalPage', page === 'rentGoal' ? 'block' : 'none');
  
  if (page === 'categories') {
    renderCategories();
    renderCategoryOptions();
  } else if (page === 'products') {
    renderProducts();
    renderProductOptions();
  } else if (page === 'calculator') {
    loadCalcSettings();
    loadShrimpSettings();
  } else if (page === 'waterAccount') {
    renderAccountPage('water');
  } else if (page === 'shrimpAccount') {
    renderAccountPage('shrimp');
  } else if (page === 'rentGoal') {
    renderRentGoalPage();
  } else {
    renderAll();
  }
}

function renderCategories() {
  const tbody = getEl('categoriesTableBody');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  categories.forEach((cat, index) => {
    const imgHtml = cat.image 
      ? `<img src="${cat.image}" class="item-icon" alt="${cat.name}">` 
      : '<div class="item-icon-placeholder">📁</div>';
    
    const row = `
      <tr>
        <td>${index + 1}</td>
        <td>${imgHtml}</td>
        <td>${cat.name}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-1" onclick="editCategory(${cat.id})">แก้ไข</button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteCategory(${cat.id})">ลบ</button>
        </td>
      </tr>
    `;
    tbody.innerHTML += row;
  });
}

function renderCategoryOptions() {
  const selects = [getEl('categoryId'), getEl('filterCategory')];
  
  selects.forEach(select => {
    if (!select) return;
    const currentValue = select.value;
    const isFilter = select.id === 'filterCategory';
    
    select.innerHTML = isFilter ? '<option value="">ทุกหมวดหมู่</option>' : '<option value="">-- เลือกหมวดหมู่ --</option>';
    
    categories.forEach(cat => {
      const option = document.createElement('option');
      option.value = cat.id;
      option.textContent = cat.name;
      select.appendChild(option);
    });
    
    select.value = currentValue;
  });
}

function renderProducts() {
  const tbody = getEl('productsTableBody');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  products.forEach((prod, index) => {
    const imgHtml = prod.image 
      ? `<img src="${prod.image}" class="item-icon" alt="${prod.name}">` 
      : '<div class="item-icon-placeholder">🛍️</div>';
    
    const row = `
      <tr>
        <td>${index + 1}</td>
        <td>${imgHtml}</td>
        <td>${prod.name}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-1" onclick="editProduct(${prod.id})">แก้ไข</button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteProduct(${prod.id})">ลบ</button>
        </td>
      </tr>
    `;
    tbody.innerHTML += row;
  });
}

function renderProductOptions() {
  const select = getEl('saleItem');
  if (!select) return;
  
  const currentValue = select.value;
  
  select.innerHTML = '<option value="">-- เลือกสินค้า --</option>';
  
  products.forEach(prod => {
    const option = document.createElement('option');
    option.value = prod.name;
    option.textContent = prod.name;
    if (prod.image) {
      option.setAttribute('data-image', prod.image);
    }
    select.appendChild(option);
  });
  
  select.value = currentValue;
}

function getProductImage(productName) {
  const product = products.find(p => p.name === productName);
  return product && product.image ? product.image : null;
}

function getFilteredSales() {
  let filtered = sales;
  
  if (currentFilter.categoryId) {
    filtered = filtered.filter(s => s.category_id == currentFilter.categoryId);
  }
  
  return filtered;
}

function getDailySummary(limit = 30) {
  const filteredSales = getFilteredSales();
  const grouped = {};
  
  filteredSales.forEach(s => {
    const date = s.sale_date;
    if (!grouped[date]) {
      grouped[date] = { sale_date: date, total_sales: 0, total_profit: 0, count: 0 };
    }
    grouped[date].total_sales += parseFloat(s.amount || 0);
    grouped[date].total_profit += parseFloat(s.profit || 0);
    grouped[date].count++;
  });
  
  return Object.values(grouped)
    .sort((a, b) => b.sale_date.localeCompare(a.sale_date))
    .slice(0, limit);
}

function getMonthlySummary(limit = 24) {
  const filteredSales = getFilteredSales();
  const grouped = {};
  
  filteredSales.forEach(s => {
    const month = s.sale_date.substring(0, 7);
    if (!grouped[month]) {
      grouped[month] = { month, total_sales: 0, total_profit: 0, count: 0 };
    }
    grouped[month].total_sales += parseFloat(s.amount || 0);
    grouped[month].total_profit += parseFloat(s.profit || 0);
    grouped[month].count++;
  });
  
  return Object.values(grouped)
    .sort((a, b) => b.month.localeCompare(a.month))
    .slice(0, limit);
}

function renderLatestSales() {
  const tbody = getEl('latestSalesBody');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  const latest = [...sales]
    .sort((a, b) => b.id - a.id)
    .slice(0, 50);
  
  latest.forEach(s => {
    const productImage = getProductImage(s.item);
    const imgHtml = productImage 
      ? `<img src="${productImage}" class="item-icon" alt="${s.item}">` 
      : '<div class="item-icon-placeholder">🛍️</div>';
    
    const row = `
      <tr>
        <td>${s.id}</td>
        <td>${formatDate(s.sale_date)}</td>
        <td>
          <div class="d-flex align-items-center gap-2">
            ${imgHtml}
            <span>${s.item}</span>
          </div>
        </td>
        <td class="text-end">${formatNumber(s.amount)}</td>
        <td class="text-end text-muted">${formatNumber(s.profit)}</td>
        <td class="text-center">
          <button class="btn btn-sm btn-outline-primary me-1" onclick="editSale(${s.id})">แก้ไข</button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteSale(${s.id}, '${s.item}')">ลบ</button>
        </td>
      </tr>
    `;
    tbody.innerHTML += row;
  });
}

function renderDailySummary() {
  const list = getEl('dailySummaryList');
  if (!list) return;
  
  list.innerHTML = '';
  
  const daily = getDailySummary(30);
  
  daily.forEach(d => {
    const ts = parseFloat(d.total_sales || 0);
    const tp = parseFloat(d.total_profit || 0);
    const cost = ts - tp;
    
    const daySales = sales.filter(s => s.sale_date === d.sale_date);
    const uniqueProducts = [...new Set(daySales.map(s => s.item))];
    const productImages = uniqueProducts
      .map(productName => {
        const img = getProductImage(productName);
        return img ? `<img src="${img}" class="item-icon-small" alt="${productName}" title="${productName}">` : '';
      })
      .filter(img => img)
      .slice(0, 5)
      .join('');
    
    const item = `
      <li class="list-group-item d-flex justify-content-between align-items-center">
        <div class="me-auto">
          <a href="#" onclick="viewDayDetail('${d.sale_date}'); return false;" class="text-decoration-none fw-semibold text-dark">${formatDate(d.sale_date)}</a>
          <div class="small text-muted">${d.sale_date}</div>
          ${productImages ? `<div class="mt-1 d-flex gap-1">${productImages}</div>` : ''}
        </div>
        <div class="text-end">
          <div>รวม ${formatNumber(ts)}</div>
          <div class="small text-muted">กำไร ${formatNumber(tp)}</div>
          <div class="small text-muted">เฉพาะทุน ${formatNumber(cost)}</div>
        </div>
      </li>
    `;
    list.innerHTML += item;
  });
}

function renderMonthlySummary() {
  const list = getEl('monthlySummaryList');
  if (!list) return;
  
  list.innerHTML = '';
  
  const monthly = getMonthlySummary(24);
  
  monthly.forEach(m => {
    const mts = parseFloat(m.total_sales || 0);
    const mtp = parseFloat(m.total_profit || 0);
    const mcost = mts - mtp;
    
    const item = `
      <li class="list-group-item d-flex justify-content-between align-items-center">
        <div class="me-auto">
          <a href="#" onclick="viewMonthDetail('${m.month}'); return false;" class="text-decoration-none fw-semibold text-dark">${formatMonth(m.month)}</a>
          <div class="small text-muted">${m.month}</div>
        </div>
        <div class="text-end">
          <div>รวม ${formatNumber(mts)}</div>
          <div class="small text-muted">กำไร ${formatNumber(mtp)}</div>
          <div class="small text-muted">เฉพาะทุน ${formatNumber(mcost)}</div>
        </div>
      </li>
    `;
    list.innerHTML += item;
  });
}

function renderAll() {
  renderCategoryOptions();
  renderProductOptions();
  renderLatestSales();
  renderDailySummary();
  renderMonthlySummary();
}

function addCategory(name, image) {
  const maxId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) : 0;
  const newCategory = { id: maxId + 1, name, image: image || '' };
  categories.push(newCategory);
  try {
    saveCategories();
    renderCategories();
    renderCategoryOptions();
    showAlert('categoryAlert', 'เพิ่มหมวดหมู่สำเร็จ', 'success');
  } catch (e) {
    categories.pop();
    renderCategories();
  }
}

let editingCategoryImage = null;

function editCategory(id) {
  const cat = categories.find(c => c.id === id);
  if (!cat) return;
  
  setValue('editCategoryId', cat.id);
  setValue('categoryName', cat.name);
  
  editingCategoryImage = cat.image || null;
  
  const preview = getEl('categoryImagePreview');
  if (cat.image && preview) {
    const img = preview.querySelector('img');
    if (img) img.src = cat.image;
    preview.style.display = 'block';
  }
  
  setText('categoryFormLabel', 'แก้ไขหมวดหมู่');
  setText('categorySubmitBtn', 'บันทึกการแก้ไข');
  setDisplay('categoryCancelBtn', 'block');
  
  getEl('categoryName').scrollIntoView({ behavior: 'smooth' });
}

function cancelEditCategory() {
  const form = getEl('addCategoryForm');
  if (form) form.reset();
  
  setValue('editCategoryId', '');
  editingCategoryImage = null;
  setText('categoryFormLabel', 'ชื่อหมวดหมู่ใหม่');
  setText('categorySubmitBtn', 'เพิ่ม');
  setDisplay('categoryCancelBtn', 'none');
  
  const preview = getEl('categoryImagePreview');
  if (preview) preview.style.display = 'none';
}

function removeCategoryImage() {
  editingCategoryImage = null;
  const preview = getEl('categoryImagePreview');
  if (preview) preview.style.display = 'none';
  
  const imageInput = getEl('categoryImage');
  if (imageInput) imageInput.value = '';
}

function updateCategory(id, name, image) {
  const index = categories.findIndex(c => c.id === id);
  if (index !== -1) {
    const oldCategory = { ...categories[index] };
    categories[index] = { id, name, image: image || '' };
    try {
      saveCategories();
      renderCategories();
      renderCategoryOptions();
      showAlert('categoryAlert', 'แก้ไขหมวดหมู่สำเร็จ', 'success');
    } catch (e) {
      categories[index] = oldCategory;
      renderCategories();
    }
  }
}

function deleteCategory(id) {
  showConfirm('คุณแน่ใจที่จะลบหมวดหมู่นี้หรือไม่?', function() {
    categories = categories.filter(c => c.id !== id);
    
    sales.forEach(s => {
      if (s.category_id == id) {
        s.category_id = '';
      }
    });
    
    saveCategories();
    saveSales();
    renderCategories();
    renderCategoryOptions();
    showAlert('categoryAlert', 'ลบหมวดหมู่สำเร็จ', 'success');
  });
}

function addProduct(name, image) {
  const maxId = products.length > 0 ? Math.max(...products.map(p => p.id)) : 0;
  const newProduct = { id: maxId + 1, name, image: image || '' };
  products.push(newProduct);
  try {
    saveProducts();
    renderProducts();
    renderProductOptions();
    showAlert('productAlert', 'เพิ่มสินค้าสำเร็จ', 'success');
  } catch (e) {
    products.pop();
    renderProducts();
  }
}

function readImageFile(file, callback) {
  if (!file) {
    callback(null);
    return;
  }
  
  const maxWidth = 400;
  const maxHeight = 400;
  const quality = 0.7;
  
  const img = new Image();
  const reader = new FileReader();
  
  reader.onload = function(e) {
    img.src = e.target.result;
  };
  
  img.onload = function() {
    let width = img.width;
    let height = img.height;
    
    if (width > maxWidth || height > maxHeight) {
      if (width > height) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      } else {
        width = Math.round((width * maxHeight) / height);
        height = maxHeight;
      }
    }
    
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);
    
    const compressedData = canvas.toDataURL('image/jpeg', quality);
    callback(compressedData);
  };
  
  img.onerror = function() {
    callback(null);
  };
  
  reader.readAsDataURL(file);
}

let editingProductImage = null;

function editProduct(id) {
  const prod = products.find(p => p.id === id);
  if (!prod) return;
  
  setValue('editProductId', prod.id);
  setValue('productName', prod.name);
  
  editingProductImage = prod.image || null;
  
  const preview = getEl('productImagePreview');
  if (prod.image && preview) {
    const img = preview.querySelector('img');
    if (img) img.src = prod.image;
    preview.style.display = 'block';
  }
  
  setText('productFormLabel', 'แก้ไขสินค้า');
  setText('productSubmitBtn', 'บันทึกการแก้ไข');
  setDisplay('productCancelBtn', 'block');
  
  getEl('productName').scrollIntoView({ behavior: 'smooth' });
}

function cancelEditProduct() {
  const form = getEl('addProductForm');
  if (form) form.reset();
  
  setValue('editProductId', '');
  editingProductImage = null;
  setText('productFormLabel', 'ชื่อสินค้าใหม่');
  setText('productSubmitBtn', 'เพิ่ม');
  setDisplay('productCancelBtn', 'none');
  
  const preview = getEl('productImagePreview');
  if (preview) preview.style.display = 'none';
}

function removeProductImage() {
  editingProductImage = null;
  const preview = getEl('productImagePreview');
  if (preview) preview.style.display = 'none';
  
  const imageInput = getEl('productImage');
  if (imageInput) imageInput.value = '';
}

function updateProduct(id, name, image) {
  const index = products.findIndex(p => p.id === id);
  if (index !== -1) {
    const oldProduct = { ...products[index] };
    products[index] = { id, name, image: image || '' };
    try {
      saveProducts();
      renderProducts();
      renderProductOptions();
      showAlert('productAlert', 'แก้ไขสินค้าสำเร็จ', 'success');
    } catch (e) {
      products[index] = oldProduct;
      renderProducts();
    }
  }
}

function deleteProduct(id) {
  showConfirm('คุณแน่ใจที่จะลบสินค้านี้หรือไม่?', function() {
    products = products.filter(p => p.id !== id);
    saveProducts();
    renderProducts();
    renderProductOptions();
    showAlert('productAlert', 'ลบสินค้าสำเร็จ', 'success');
  });
}

function addSale(saleData) {
  const maxId = sales.length > 0 ? Math.max(...sales.map(s => s.id)) : 0;
  sales.push({
    id: maxId + 1,
    ...saleData
  });
  saveSales();
  renderAll();
  showAlert('formAlert', 'บันทึกการขายสำเร็จ', 'success');
}

function saveAndSendToAccount(accountType) {
  const saleData = {
    sale_date: getValue('saleDate'),
    category_id: getValue('categoryId'),
    item: getValue('saleItem'),
    amount: parseFloat(getValue('saleAmount')),
    profit: parseFloat(getValue('saleProfit'))
  };
  
  if (!saleData.sale_date || !saleData.item || isNaN(saleData.amount) || isNaN(saleData.profit)) {
    showAlert('formAlert', 'กรุณากรอกข้อมูลให้ครบถ้วน', 'danger');
    return;
  }
  
  addSale(saleData);
  
  const form = getEl('saleForm');
  if (form) form.reset();
  const today = new Date().toISOString().split('T')[0];
  setValue('saleDate', today);
  
  showFloatingNotification(`✓ บันทึกและส่งไปบัญชี${accountType === 'water' ? 'น้ำ' : 'กุ้ง'}สำเร็จ`, 'success');
  
  setTimeout(() => {
    if (accountType === 'water') {
      showPage('waterAccount');
    } else if (accountType === 'shrimp') {
      showPage('shrimpAccount');
    }
  }, 500);
}

function updateSale(id, saleData) {
  const index = sales.findIndex(s => s.id === id);
  if (index !== -1) {
    sales[index] = { id, ...saleData };
    saveSales();
    renderAll();
    showAlert('formAlert', 'แก้ไขการขายสำเร็จ', 'success');
  }
}

function deleteSale(id, item) {
  showConfirm(`คุณแน่ใจที่จะลบ: "${item}" ?`, function() {
    sales = sales.filter(s => s.id !== id);
    saveSales();
    renderAll();
    showAlert('formAlert', 'ลบการขายสำเร็จ', 'success');
  });
}

function editSale(id) {
  const sale = sales.find(s => s.id === id);
  if (!sale) return;
  
  setValue('editSaleId', sale.id);
  setValue('saleDate', sale.sale_date);
  setValue('categoryId', sale.category_id || '');
  setValue('saleItem', sale.item);
  setValue('saleAmount', sale.amount);
  setValue('saleProfit', sale.profit);
  
  setText('formTitle', 'แก้ไขบันทึกการขาย');
  setText('submitBtn', 'บันทึกการแก้ไข');
  setDisplay('cancelBtn', 'inline-block');
  
  const saleItemEl = getEl('saleItem');
  if (saleItemEl) saleItemEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function cancelEdit() {
  const form = getEl('saleForm');
  if (form) form.reset();
  
  setValue('editSaleId', '');
  setText('formTitle', 'เพิ่มบันทึกการขาย');
  setText('submitBtn', 'บันทึก');
  setDisplay('cancelBtn', 'none');
  
  const today = new Date().toISOString().split('T')[0];
  setValue('saleDate', today);
}

function viewDayDetail(date) {
  const filteredSales = getFilteredSales();
  const daySales = filteredSales.filter(s => s.sale_date === date);
  
  if (daySales.length === 0) {
    showAlert('formAlert', 'ไม่มีข้อมูลสำหรับวันนี้', 'warning');
    return;
  }
  
  let sumSales = 0;
  let sumProfit = 0;
  daySales.forEach(s => {
    sumSales += parseFloat(s.amount || 0);
    sumProfit += parseFloat(s.profit || 0);
  });
  const sumCost = sumSales - sumProfit;
  
  setText('detailTitle', `รายละเอียดวันที่ ${formatDate(date)}`);
  setHTML('detailSummary', `
    <strong>รวม ${formatNumber(sumSales)}</strong>
    <div class="small text-muted">กำไร ${formatNumber(sumProfit)} &nbsp; เฉพาะทุน ${formatNumber(sumCost)}</div>
  `);
  
  const tbody = getEl('detailTableBody');
  if (tbody) {
    tbody.innerHTML = '';
    daySales.forEach(s => {
      const productImage = getProductImage(s.item);
      const imgHtml = productImage 
        ? `<img src="${productImage}" class="item-icon" alt="${s.item}">` 
        : '<div class="item-icon-placeholder">🛍️</div>';
      
      tbody.innerHTML += `
        <tr>
          <td>${s.id}</td>
          <td>${formatDate(s.sale_date)}</td>
          <td>
            <div class="d-flex align-items-center gap-2">
              ${imgHtml}
              <span>${s.item}</span>
            </div>
          </td>
          <td class="text-end">${formatNumber(s.amount)}</td>
          <td class="text-end">${formatNumber(s.profit)}</td>
        </tr>
      `;
    });
  }
  
  setDisplay('detailCard', 'block');
  const detailCard = getEl('detailCard');
  if (detailCard) detailCard.scrollIntoView({ behavior: 'smooth' });
}

function viewMonthDetail(month) {
  const filteredSales = getFilteredSales();
  const monthSales = filteredSales.filter(s => s.sale_date.startsWith(month));
  
  if (monthSales.length === 0) {
    showAlert('formAlert', 'ไม่มีข้อมูลสำหรับเดือนนี้', 'warning');
    return;
  }
  
  let sumSales = 0;
  let sumProfit = 0;
  monthSales.forEach(s => {
    sumSales += parseFloat(s.amount || 0);
    sumProfit += parseFloat(s.profit || 0);
  });
  const sumCost = sumSales - sumProfit;
  
  setText('detailTitle', `รายละเอียดเดือน ${formatMonth(month)}`);
  setHTML('detailSummary', `
    <strong>รวม ${formatNumber(sumSales)}</strong>
    <div class="small text-muted">กำไร ${formatNumber(sumProfit)} &nbsp; เฉพาะทุน ${formatNumber(sumCost)}</div>
  `);
  
  const tbody = getEl('detailTableBody');
  if (tbody) {
    tbody.innerHTML = '';
    monthSales.forEach(s => {
      const productImage = getProductImage(s.item);
      const imgHtml = productImage 
        ? `<img src="${productImage}" class="item-icon" alt="${s.item}">` 
        : '<div class="item-icon-placeholder">🛍️</div>';
      
      tbody.innerHTML += `
        <tr>
          <td>${s.id}</td>
          <td>${formatDate(s.sale_date)}</td>
          <td>
            <div class="d-flex align-items-center gap-2">
              ${imgHtml}
              <span>${s.item}</span>
            </div>
          </td>
          <td class="text-end">${formatNumber(s.amount)}</td>
          <td class="text-end">${formatNumber(s.profit)}</td>
        </tr>
      `;
    });
  }
  
  setDisplay('detailCard', 'block');
  const detailCard = getEl('detailCard');
  if (detailCard) detailCard.scrollIntoView({ behavior: 'smooth' });
}

function closeDetail() {
  setDisplay('detailCard', 'none');
}

function showGrandTotal() {
  const filteredSales = getFilteredSales();
  
  let gtSales = 0;
  let gtProfit = 0;
  filteredSales.forEach(s => {
    gtSales += parseFloat(s.amount || 0);
    gtProfit += parseFloat(s.profit || 0);
  });
  const gtCost = gtSales - gtProfit;
  
  setText('gtSales', formatNumber(gtSales));
  setText('gtProfit', formatNumber(gtProfit));
  setText('gtCost', formatNumber(gtCost));
  setText('gtRecords', filteredSales.length);
  
  const daily = getDailySummary(1000);
  const tbody = getEl('allDailySummaryBody');
  if (tbody) {
    tbody.innerHTML = '';
    
    daily.forEach(d => {
      const ts = parseFloat(d.total_sales || 0);
      const tp = parseFloat(d.total_profit || 0);
      const tc = ts - tp;
      
      tbody.innerHTML += `
        <tr>
          <td>${formatDate(d.sale_date)}<br><small class="text-muted">${d.sale_date}</small></td>
          <td class="text-end">${formatNumber(ts)}</td>
          <td class="text-end text-success">${formatNumber(tp)}</td>
          <td class="text-end text-warning">${formatNumber(tc)}</td>
        </tr>
      `;
    });
  }
  
  setDisplay('grandTotalCard', 'block');
  const grandTotalCard = getEl('grandTotalCard');
  if (grandTotalCard) grandTotalCard.scrollIntoView({ behavior: 'smooth' });
}

function closeGrandTotal() {
  setDisplay('grandTotalCard', 'none');
}

function filterByCategory() {
  const categoryId = getValue('filterCategory');
  currentFilter.categoryId = categoryId;
  renderAll();
}

let calculatorData = {
  cost: 0,
  profit: 0,
  price: 0
};

function loadCalcSettings() {
  const packSize = localStorage.getItem('calcPackSize') || '23';
  const profitMultiplier = localStorage.getItem('calcProfitMultiplier') || '3';
  setValue('calcPackSize', packSize);
  setValue('calcProfitMultiplier', profitMultiplier);
}

function saveCalcSettings() {
  const packSize = getValue('calcPackSize');
  const profitMultiplier = getValue('calcProfitMultiplier');
  localStorage.setItem('calcPackSize', packSize);
  localStorage.setItem('calcProfitMultiplier', profitMultiplier);
  showFloatingNotification('✓ บันทึกค่าตั้งต้นแล้ว', 'success');
}

function toggleCalcSettings() {
  const settings = getEl('calcSettings');
  if (settings) {
    const isHidden = settings.style.display === 'none';
    settings.style.display = isHidden ? 'block' : 'none';
  }
}

function roundToNice(num) {
  if (num >= 250) {
    return Math.ceil(num / 100) * 100;
  } else {
    return Math.ceil(num / 10) * 10;
  }
}

function calculateProfit() {
  const amount = parseFloat(getValue('calcAmount') || 0);
  const packSize = parseFloat(getValue('calcPackSize') || 23);
  const profitMultiplier = parseFloat(getValue('calcProfitMultiplier') || 3);
  
  if (amount <= 0 || packSize <= 0) {
    showFloatingNotification('กรุณาใส่จำนวนเงินที่ถูกต้อง', 'warning');
    return;
  }
  
  const perUnit = Math.floor(amount / packSize);
  const rawProfit = perUnit * profitMultiplier;
  const roundedProfit = roundToNice(rawProfit);
  const cost = amount - roundedProfit;
  
  calculatorData.cost = Math.round(cost);
  calculatorData.profit = roundedProfit;
  calculatorData.price = amount;
  
  getEl('resultCost').textContent = calculatorData.cost.toLocaleString();
  getEl('resultProfit').textContent = calculatorData.profit.toLocaleString();
  getEl('resultPrice').textContent = calculatorData.price.toLocaleString();
  
  setDisplay('calcResult', 'block');
  
  const resultEl = getEl('calcResult');
  if (resultEl) resultEl.scrollIntoView({ behavior: 'smooth' });
}

function sendToSaleForm() {
  setValue('saleAmount', calculatorData.price);
  setValue('saleProfit', calculatorData.profit);
  showPage('home');
  showFloatingNotification('✓ ข้อมูลถูกส่งไปยังฟอร์มบันทึกแล้ว', 'success');
  
  const amountInput = getEl('saleAmount');
  if (amountInput) {
    setTimeout(() => {
      amountInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      amountInput.focus();
    }, 300);
  }
}

function sendToWaterAccount() {
  showFloatingNotification('✓ ข้อมูลน้ำถูกส่งไปบัญชีน้ำแล้ว', 'success');
  
  setTimeout(() => {
    showPage('waterAccount');
    
    setTimeout(() => {
      addMoneyToAccount('water');
      
      setTimeout(() => {
        setValue('transactionAmount', calculatorData.price);
        setValue('transactionProfit', calculatorData.profit);
        setValue('transactionDescription', 'ฝากเงินน้ำ (จากการคำนวณ)');
        
        const profitContainer = getEl('profitFieldContainer');
        if (profitContainer) {
          profitContainer.style.display = 'block';
        }
        
        const amountInput = getEl('transactionAmount');
        if (amountInput) {
          amountInput.focus();
        }
      }, 100);
    }, 300);
  }, 300);
}

let shrimpCalculatorData = {
  cost: 0,
  profit: 0,
  price: 0
};

function loadShrimpSettings() {
  const costPerKg = localStorage.getItem('shrimpCostPerKg') || '250';
  const pricePerKg = localStorage.getItem('shrimpPricePerKg') || '380';
  setValue('shrimpCostPerKg', costPerKg);
  setValue('shrimpPricePerKg', pricePerKg);
}

function saveShrimpSettings() {
  const costPerKg = getValue('shrimpCostPerKg');
  const pricePerKg = getValue('shrimpPricePerKg');
  localStorage.setItem('shrimpCostPerKg', costPerKg);
  localStorage.setItem('shrimpPricePerKg', pricePerKg);
  showFloatingNotification('✓ บันทึกค่าตั้งต้นกุ้งแล้ว', 'success');
}

function toggleShrimpSettings() {
  const settings = getEl('shrimpSettings');
  if (settings) {
    const isHidden = settings.style.display === 'none';
    settings.style.display = isHidden ? 'block' : 'none';
  }
}

function calculateShrimpProfit() {
  const kg = parseFloat(getValue('shrimpKg') || 0);
  const costPerKg = parseFloat(getValue('shrimpCostPerKg') || 250);
  const pricePerKg = parseFloat(getValue('shrimpPricePerKg') || 380);
  
  if (kg <= 0) {
    showFloatingNotification('กรุณาใส่จำนวนกิโลกรัมที่ถูกต้อง', 'warning');
    return;
  }
  
  const totalPrice = kg * pricePerKg;
  const totalCost = kg * costPerKg;
  const profit = totalPrice - totalCost;
  
  shrimpCalculatorData.cost = Math.round(totalCost);
  shrimpCalculatorData.profit = Math.round(profit);
  shrimpCalculatorData.price = Math.round(totalPrice);
  
  getEl('shrimpResultCost').textContent = shrimpCalculatorData.cost.toLocaleString();
  getEl('shrimpResultProfit').textContent = shrimpCalculatorData.profit.toLocaleString();
  getEl('shrimpResultPrice').textContent = shrimpCalculatorData.price.toLocaleString();
  
  setDisplay('shrimpResult', 'block');
  
  const resultEl = getEl('shrimpResult');
  if (resultEl) resultEl.scrollIntoView({ behavior: 'smooth' });
}

function sendShrimpToSaleForm() {
  setValue('saleAmount', shrimpCalculatorData.price);
  setValue('saleProfit', shrimpCalculatorData.profit);
  showPage('home');
  showFloatingNotification('✓ ข้อมูลกุ้งถูกส่งไปยังฟอร์มบันทึกแล้ว', 'success');
  
  const amountInput = getEl('saleAmount');
  if (amountInput) {
    setTimeout(() => {
      amountInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      amountInput.focus();
    }, 300);
  }
}

function sendToShrimpAccount() {
  showFloatingNotification('✓ ข้อมูลกุ้งถูกส่งไปบัญชีกุ้งแล้ว', 'success');
  
  setTimeout(() => {
    showPage('shrimpAccount');
    
    setTimeout(() => {
      addMoneyToAccount('shrimp');
      
      setTimeout(() => {
        setValue('transactionAmount', shrimpCalculatorData.price);
        setValue('transactionProfit', shrimpCalculatorData.profit);
        setValue('transactionDescription', 'ฝากเงินกุ้ง (จากการคำนวณ)');
        
        const profitContainer = getEl('profitFieldContainer');
        if (profitContainer) {
          profitContainer.style.display = 'block';
        }
        
        const amountInput = getEl('transactionAmount');
        if (amountInput) {
          amountInput.focus();
        }
      }, 100);
    }, 300);
  }, 300);
}

document.addEventListener('DOMContentLoaded', function() {
  initData();
  
  const toggle = getEl('darkToggle');
  const body = document.body;
  
  if (toggle) {
    function applyMode(mode, showNotification = false) {
      if (mode === 'dark') {
        body.classList.add('dark-mode');
        toggle.innerHTML = 'Light ✓';
        toggle.classList.remove('btn-outline-dark');
        toggle.classList.add('btn-outline-light');
        toggle.setAttribute('aria-pressed', 'true');
      } else {
        body.classList.remove('dark-mode');
        toggle.innerHTML = 'Dark ✓';
        toggle.classList.remove('btn-outline-light');
        toggle.classList.add('btn-outline-dark');
        toggle.setAttribute('aria-pressed', 'false');
      }
      
      if (showNotification) {
        const modeText = mode === 'dark' ? 'Dark Mode' : 'Light Mode';
        showFloatingNotification(`✓ ${modeText} บันทึกเป็นค่าเริ่มต้นแล้ว`, 'success');
      }
    }
    
    const saved = localStorage.getItem('theme') || 'light';
    applyMode(saved, false);
    
    toggle.addEventListener('click', function() {
      const cur = body.classList.contains('dark-mode') ? 'dark' : 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', next);
      applyMode(next, true);
    });
  }
  
  const today = new Date().toISOString().split('T')[0];
  setValue('saleDate', today);
  
  const currentMonth = today.substring(0, 7);
  setValue('viewMonth', currentMonth);
  
  const saleForm = getEl('saleForm');
  if (saleForm) {
    saleForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      const saleData = {
        sale_date: getValue('saleDate'),
        category_id: getValue('categoryId'),
        item: getValue('saleItem'),
        amount: parseFloat(getValue('saleAmount')),
        profit: parseFloat(getValue('saleProfit'))
      };
      
      const editId = getValue('editSaleId');
      
      if (editId) {
        updateSale(parseInt(editId), saleData);
        cancelEdit();
      } else {
        addSale(saleData);
        this.reset();
        setValue('saleDate', today);
      }
    });
  }
  
  const categoryImageInput = getEl('categoryImage');
  if (categoryImageInput) {
    categoryImageInput.addEventListener('change', function(e) {
      const file = e.target.files[0];
      const preview = getEl('categoryImagePreview');
      if (file) {
        readImageFile(file, function(imageData) {
          if (preview) {
            const img = preview.querySelector('img');
            if (img) img.src = imageData;
            preview.style.display = 'block';
          }
        });
      } else {
        if (preview) preview.style.display = 'none';
      }
    });
  }
  
  const addCategoryForm = getEl('addCategoryForm');
  if (addCategoryForm) {
    addCategoryForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const name = getValue('categoryName').trim();
      const imageFile = getEl('categoryImage').files[0];
      const editId = getValue('editCategoryId');
      
      if (name) {
        if (editId) {
          if (imageFile) {
            readImageFile(imageFile, function(imageData) {
              updateCategory(parseInt(editId), name, imageData);
              cancelEditCategory();
            });
          } else {
            updateCategory(parseInt(editId), name, editingCategoryImage);
            cancelEditCategory();
          }
        } else {
          if (imageFile) {
            readImageFile(imageFile, function(imageData) {
              addCategory(name, imageData);
              addCategoryForm.reset();
              const preview = getEl('categoryImagePreview');
              if (preview) preview.style.display = 'none';
            });
          } else {
            addCategory(name, null);
            addCategoryForm.reset();
          }
        }
      }
    });
  }
  
  const productImageInput = getEl('productImage');
  if (productImageInput) {
    productImageInput.addEventListener('change', function(e) {
      const file = e.target.files[0];
      const preview = getEl('productImagePreview');
      if (file) {
        readImageFile(file, function(imageData) {
          if (preview) {
            const img = preview.querySelector('img');
            if (img) img.src = imageData;
            preview.style.display = 'block';
          }
        });
      } else {
        if (preview) preview.style.display = 'none';
      }
    });
  }
  
  const addProductForm = getEl('addProductForm');
  if (addProductForm) {
    addProductForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const name = getValue('productName').trim();
      const imageFile = getEl('productImage').files[0];
      const editId = getValue('editProductId');
      
      if (name) {
        if (editId) {
          if (imageFile) {
            readImageFile(imageFile, function(imageData) {
              updateProduct(parseInt(editId), name, imageData);
              cancelEditProduct();
            });
          } else {
            updateProduct(parseInt(editId), name, editingProductImage);
            cancelEditProduct();
          }
        } else {
          if (imageFile) {
            readImageFile(imageFile, function(imageData) {
              addProduct(name, imageData);
              addProductForm.reset();
              const preview = getEl('productImagePreview');
              if (preview) preview.style.display = 'none';
            });
          } else {
            addProduct(name, null);
            addProductForm.reset();
          }
        }
      }
    });
  }
  
  const viewDayForm = getEl('viewDayForm');
  if (viewDayForm) {
    viewDayForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const date = getValue('viewDate');
      if (date) {
        viewDayDetail(date);
      }
    });
  }
  
  const viewMonthForm = getEl('viewMonthForm');
  if (viewMonthForm) {
    viewMonthForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const month = getValue('viewMonth');
      if (month) {
        viewMonthDetail(month);
      }
    });
  }
  
  const calculatorForm = getEl('calculatorForm');
  if (calculatorForm) {
    calculatorForm.addEventListener('submit', function(e) {
      e.preventDefault();
      calculateProfit();
    });
  }
  
  const shrimpCalculatorForm = getEl('shrimpCalculatorForm');
  if (shrimpCalculatorForm) {
    shrimpCalculatorForm.addEventListener('submit', function(e) {
      e.preventDefault();
      calculateShrimpProfit();
    });
  }
  
  showPage('home');
});

function renderAccountPage(accountType) {
  if (!accountType || !accounts[accountType]) return;
  
  const account = accounts[accountType];
  const prefix = accountType === 'water' ? 'water' : 'shrimp';
  
  let totalIncome = 0;
  let totalExpense = 0;
  
  if (account.transactions && Array.isArray(account.transactions)) {
    account.transactions.forEach(t => {
      if (t.type === 'deposit') {
        totalIncome += t.amount;
      } else if (t.type === 'withdraw') {
        totalExpense += t.amount;
      }
    });
  }
  
  const balanceEl = getEl(`${prefix}Balance`);
  const capitalEl = getEl(`${prefix}Capital`);
  const profitEl = getEl(`${prefix}Profit`);
  const profitStatEl = getEl(`${prefix}ProfitStat`);
  const incomeEl = getEl(`${prefix}Income`);
  const expenseEl = getEl(`${prefix}Expense`);
  
  if (balanceEl) {
    balanceEl.textContent = formatNumber(account.balance);
    balanceEl.setAttribute('data-balance', account.balance);
  }
  if (capitalEl) {
    capitalEl.textContent = formatNumber(account.capital);
    capitalEl.setAttribute('data-capital', account.capital);
  }
  if (profitEl) {
    profitEl.textContent = formatNumber(account.profit);
    profitEl.setAttribute('data-profit', account.profit);
  }
  if (profitStatEl) {
    profitStatEl.textContent = formatNumber(account.profit);
    profitStatEl.setAttribute('data-profit', account.profit);
  }
  if (incomeEl) {
    incomeEl.textContent = formatNumber(totalIncome);
    incomeEl.setAttribute('data-income', totalIncome);
  }
  if (expenseEl) {
    expenseEl.textContent = formatNumber(totalExpense);
    expenseEl.setAttribute('data-expense', totalExpense);
  }
  
  const tbody = getEl(`${prefix}TransactionList`);
  if (!tbody) return;
  
  tbody.style.display = 'none';
  tbody.innerHTML = '';
  
  if (account.transactions.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">ยังไม่มีรายการ</td></tr>';
    tbody.style.display = '';
    return;
  }
  
  const sorted = [...account.transactions].sort((a, b) => b.id - a.id);
  let html = '';
  sorted.forEach(t => {
    let amountClass, amountSign;
    if (t.type === 'deposit') {
      amountClass = 'text-success';
      amountSign = '+';
    } else if (t.type === 'withdraw_profit') {
      amountClass = 'text-warning';
      amountSign = '-';
    } else {
      amountClass = 'text-danger';
      amountSign = '-';
    }
    const profitDisplay = t.type === 'deposit' && t.profit ? formatNumber(t.profit) : '-';
    
    let descriptionText = t.description;
    if (t.paymentType === 'split' && t.type === 'deposit') {
      descriptionText += `<br><small class="text-muted">💵 สด: ${formatNumber(t.cashAmount || 0)} | 💳 โอน: ${formatNumber(t.transferAmount || 0)}</small>`;
    }
    
    html += `
      <tr>
        <td>${formatDate(t.date)}</td>
        <td>${descriptionText}</td>
        <td class="text-end ${amountClass}">${amountSign}${formatNumber(t.amount)}</td>
        <td class="text-end text-success">${profitDisplay}</td>
        <td class="text-end fw-bold">${formatNumber(t.balance)}</td>
      </tr>
    `;
  });
  tbody.innerHTML = html;
  tbody.offsetHeight;
  tbody.style.display = '';
}

function addMoneyToAccount(accountType) {
  currentEditAccountType = accountType;
  const accountName = accountType === 'water' ? 'บัญชีน้ำ 💧' : 'บัญชีกุ้ง 🦐';
  
  setText('accountEditTitle', `ฝากเงินเข้า${accountName}`);
  
  const modal = getEl('accountEditModal');
  if (modal) {
    modal.classList.add('show');
    
    const container = getEl('addTransactionFormContainer');
    const form = getEl('addTransactionForm');
    
    if (container && form) {
      setValue('editTransactionId', '');
      form.reset();
      
      const today = new Date().toISOString().split('T')[0];
      setValue('transactionDate', today);
      setValue('transactionType', 'deposit');
      setValue('transactionProfit', '0');
      setValue('transactionDescription', 'ฝากเงิน');
      setValue('cashAmount', '0');
      setValue('transferAmount', '0');
      
      const typeContainer = getEl('transactionTypeContainer');
      if (typeContainer) {
        typeContainer.style.display = 'none';
      }
      
      const paymentTypeContainer = getEl('paymentTypeContainer');
      if (paymentTypeContainer) {
        paymentTypeContainer.style.display = 'block';
      }
      
      const singleRadio = getEl('paymentTypeSingle');
      if (singleRadio) {
        singleRadio.checked = true;
      }
      
      const singleContainer = getEl('singleAmountContainer');
      const splitContainer = getEl('splitAmountContainer');
      if (singleContainer) singleContainer.style.display = 'block';
      if (splitContainer) splitContainer.style.display = 'none';
      
      const profitContainer = getEl('profitFieldContainer');
      if (profitContainer) {
        profitContainer.style.display = 'block';
      }
      
      const amountInput = getEl('transactionAmount');
      if (amountInput) {
        amountInput.required = true;
      }
      
      setText('addTransactionFormTitle', 'ฝากเงินเข้าบัญชี');
      setText('submitTransactionBtn', 'บันทึก');
      
      container.style.display = 'block';
      
      setTimeout(() => {
        if (amountInput) {
          amountInput.removeAttribute('max');
          amountInput.placeholder = '';
          amountInput.focus();
        }
      }, 300);
    }
    
    renderAccountEditTable();
  }
}

function withdrawMoneyFromAccount(accountType) {
  currentEditAccountType = accountType;
  const accountName = accountType === 'water' ? 'บัญชีน้ำ 💧' : 'บัญชีกุ้ง 🦐';
  const account = accounts[accountType];
  
  if (account.capital <= 0) {
    showFloatingNotification('ไม่มีทุนให้ถอน', 'warning');
    return;
  }
  
  setText('accountEditTitle', `ถอนทุนจาก${accountName} (ทุนคงเหลือ: ${formatNumber(account.capital)} บาท)`);
  
  const modal = getEl('accountEditModal');
  if (modal) {
    modal.classList.add('show');
    
    const container = getEl('addTransactionFormContainer');
    const form = getEl('addTransactionForm');
    
    if (container && form) {
      setValue('editTransactionId', '');
      form.reset();
      
      const today = new Date().toISOString().split('T')[0];
      setValue('transactionDate', today);
      setValue('transactionType', 'withdraw');
      setValue('transactionProfit', '0');
      setValue('transactionDescription', 'ถอนทุน');
      
      const typeSelect = getEl('transactionType');
      const typeContainer = typeSelect ? typeSelect.closest('.mb-2') : null;
      if (typeContainer) {
        typeContainer.style.display = 'none';
      }
      if (typeSelect) {
        typeSelect.removeAttribute('required');
      }
      
      const profitContainer = getEl('profitFieldContainer');
      if (profitContainer) {
        profitContainer.style.display = 'none';
      }
      
      const amountLabel = document.querySelector('label[for="transactionAmount"]');
      if (amountLabel) {
        amountLabel.innerHTML = `จำนวนทุนที่ต้องการถอน (บาท) <small class="text-danger fw-bold">ทุนที่มี: ${formatNumber(account.capital)} บาท</small>`;
      }
      
      setText('addTransactionFormTitle', 'ถอนทุนออกจากบัญชี');
      setText('submitTransactionBtn', 'ถอนทุน');
      
      container.style.display = 'block';
      
      setTimeout(() => {
        const amountInput = getEl('transactionAmount');
        if (amountInput) {
          amountInput.setAttribute('max', account.capital);
          amountInput.placeholder = `ถอนได้สูงสุด ${formatNumber(account.capital)} บาท`;
          amountInput.focus();
        }
      }, 300);
    }
    
    renderAccountEditTable();
  }
}

function calculateAvailableProfit(accountType) {
  const account = accounts[accountType];
  let totalProfitDeposited = 0;
  let totalProfitWithdrawn = 0;
  
  if (account.transactions && Array.isArray(account.transactions)) {
    account.transactions.forEach(t => {
      if (t.type === 'deposit') {
        totalProfitDeposited += (t.profit || 0);
      } else if (t.type === 'withdraw_profit') {
        totalProfitWithdrawn += t.amount;
      }
    });
  }
  
  return totalProfitDeposited - totalProfitWithdrawn;
}

function withdrawProfitFromAccount(accountType) {
  currentEditAccountType = accountType;
  const accountName = accountType === 'water' ? 'บัญชีน้ำ 💧' : 'บัญชีกุ้ง 🦐';
  const account = accounts[accountType];
  
  if (account.profit <= 0) {
    showFloatingNotification('ไม่มีกำไรให้ถอน', 'warning');
    return;
  }
  
  setText('accountEditTitle', `ถอนกำไรจาก${accountName} (กำไรคงเหลือ: ${formatNumber(account.profit)} บาท)`);
  
  const modal = getEl('accountEditModal');
  if (modal) {
    modal.classList.add('show');
    
    const container = getEl('addTransactionFormContainer');
    const form = getEl('addTransactionForm');
    
    if (container && form) {
      setValue('editTransactionId', '');
      form.reset();
      
      const today = new Date().toISOString().split('T')[0];
      setValue('transactionDate', today);
      setValue('transactionType', 'withdraw_profit');
      setValue('transactionProfit', '0');
      setValue('transactionDescription', 'ถอนกำไร');
      
      const typeSelect = getEl('transactionType');
      const typeContainer = typeSelect ? typeSelect.closest('.mb-2') : null;
      if (typeContainer) {
        typeContainer.style.display = 'none';
      }
      if (typeSelect) {
        typeSelect.removeAttribute('required');
      }
      
      const profitContainer = getEl('profitFieldContainer');
      if (profitContainer) {
        profitContainer.style.display = 'none';
      }
      
      const amountLabel = document.querySelector('label[for="transactionAmount"]');
      if (amountLabel) {
        amountLabel.innerHTML = `จำนวนกำไรที่ต้องการถอน (บาท) <small class="text-success fw-bold">กำไรที่มี: ${formatNumber(account.profit)} บาท</small>`;
      }
      
      setText('addTransactionFormTitle', 'ถอนกำไรออกจากบัญชี');
      setText('submitTransactionBtn', 'ถอนกำไร');
      
      container.style.display = 'block';
      
      setTimeout(() => {
        const amountInput = getEl('transactionAmount');
        if (amountInput) {
          amountInput.setAttribute('max', account.profit);
          amountInput.placeholder = `ถอนได้สูงสุด ${formatNumber(account.profit)} บาท`;
          amountInput.focus();
        }
      }, 300);
    }
    
    renderAccountEditTable();
  }
}

function editAccountTransaction(accountType, transactionId) {
  const account = accounts[accountType];
  const transaction = account.transactions.find(t => t.id === transactionId);
  
  if (!transaction) {
    showFloatingNotification('ไม่พบรายการที่ต้องการแก้ไข', 'danger');
    return;
  }
  
  const accountName = accountType === 'water' ? 'บัญชีน้ำ 💧' : 'บัญชีกุ้ง 🦐';
  
  const newAmount = prompt(`แก้ไขจำนวนเงิน (${accountName})\n\nจำนวนเงินปัจจุบัน: ${formatNumber(transaction.amount)} บาท\n\nระบุจำนวนเงินใหม่:`, transaction.amount);
  
  if (newAmount === null) return;
  
  const numAmount = parseFloat(newAmount);
  if (isNaN(numAmount) || numAmount <= 0) {
    showFloatingNotification('กรุณาระบุจำนวนเงินที่ถูกต้อง', 'danger');
    return;
  }
  
  const newDescription = prompt('แก้ไขรายละเอียด:', transaction.description) || transaction.description;
  
  const accountTypeToRefresh = accountType;
  
  transaction.amount = numAmount;
  transaction.description = newDescription;
  
  if (transaction.type === 'deposit') {
    const currentProfit = transaction.profit || 0;
    const newProfit = prompt(`แก้ไขจำนวนกำไร (${accountName})\n\nกำไรปัจจุบัน: ${formatNumber(currentProfit)} บาท\n\nระบุจำนวนกำไรใหม่:`, currentProfit);
    
    if (newProfit !== null) {
      const numProfit = parseFloat(newProfit);
      if (!isNaN(numProfit) && numProfit >= 0 && numProfit <= numAmount) {
        transaction.profit = numProfit;
      }
    }
  }
  
  account.balance = 0;
  account.capital = 0;
  account.profit = 0;
  
  account.transactions.forEach((t, i) => {
    if (t.type === 'deposit') {
      const depositCapital = t.amount - (t.profit || 0);
      const depositProfit = t.profit || 0;
      t.capitalDelta = depositCapital;
      t.profitDelta = depositProfit;
      account.capital += depositCapital;
      account.profit += depositProfit;
      account.balance += t.amount;
    } else if (t.type === 'withdraw_profit') {
      t.capitalDelta = 0;
      t.profitDelta = -t.amount;
      account.profit -= t.amount;
      account.balance -= t.amount;
    } else if (t.type === 'withdraw') {
      t.capitalDelta = -t.amount;
      t.profitDelta = 0;
      account.capital -= t.amount;
      account.balance -= t.amount;
    }
    t.balance = account.balance;
  });
  
  saveAccounts();
  showFloatingNotification('✓ แก้ไขรายการสำเร็จ', 'success');
  
  setTimeout(function() {
    const pageName = accountTypeToRefresh === 'water' ? 'waterAccount' : 'shrimpAccount';
    showPage(pageName);
  }, 100);
}

function deleteAccountTransaction(accountType, transactionId) {
  const account = accounts[accountType];
  const transaction = account.transactions.find(t => t.id === transactionId);
  
  if (!transaction) {
    showFloatingNotification('ไม่พบรายการที่ต้องการลบ', 'danger');
    return;
  }
  
  showConfirm(`คุณแน่ใจที่จะลบรายการ: "${transaction.description}" (${formatNumber(transaction.amount)} บาท)?`, function() {
    const index = account.transactions.findIndex(t => t.id === transactionId);
    const accountTypeToRefresh = accountType;
    
    account.transactions.splice(index, 1);
    
    account.balance = 0;
    account.capital = 0;
    account.profit = 0;
    
    account.transactions.forEach((t, i) => {
      if (t.type === 'deposit') {
        const depositCapital = t.amount - (t.profit || 0);
        const depositProfit = t.profit || 0;
        t.capitalDelta = depositCapital;
        t.profitDelta = depositProfit;
        account.capital += depositCapital;
        account.profit += depositProfit;
        account.balance += t.amount;
      } else if (t.type === 'withdraw_profit') {
        t.capitalDelta = 0;
        t.profitDelta = -t.amount;
        account.profit -= t.amount;
        account.balance -= t.amount;
      } else if (t.type === 'withdraw') {
        t.capitalDelta = -t.amount;
        t.profitDelta = 0;
        account.capital -= t.amount;
        account.balance -= t.amount;
      }
      t.balance = account.balance;
    });
    
    saveAccounts();
    showFloatingNotification('✓ ลบรายการสำเร็จ', 'success');
    
    setTimeout(function() {
      const pageName = accountTypeToRefresh === 'water' ? 'waterAccount' : 'shrimpAccount';
      showPage(pageName);
    }, 100);
  });
}

let currentEditAccountType = null;

function openAccountEditModal(accountType) {
  currentEditAccountType = accountType;
  const accountName = accountType === 'water' ? 'บัญชีน้ำ 💧' : 'บัญชีกุ้ง 🦐';
  
  setText('accountEditTitle', `จัดการรายการ${accountName}`);
  
  const modal = getEl('accountEditModal');
  if (modal) {
    modal.classList.add('show');
    hideAddTransactionForm();
    renderAccountEditTable();
  }
}

function closeAccountEditModal(skipRefresh) {
  const modal = getEl('accountEditModal');
  if (modal) {
    modal.classList.remove('show');
    hideAddTransactionForm();
    if (currentEditAccountType && !skipRefresh) {
      renderAccountPage(currentEditAccountType);
    }
    currentEditAccountType = null;
  }
}

function resetAllAccountData() {
  if (!currentEditAccountType) {
    showFloatingNotification('ไม่พบข้อมูลบัญชี', 'danger');
    return;
  }
  
  const accountName = currentEditAccountType === 'water' ? 'บัญชีน้ำ 💧' : 'บัญชีกุ้ง 🦐';
  const accountTypeToReset = currentEditAccountType;
  
  showConfirm(`คุณแน่ใจที่จะรีเซ็ตข้อมูลทั้งหมดใน${accountName}หรือไม่?\n\nการดำเนินการนี้จะลบข้อมูลทั้งหมดและไม่สามารถกู้คืนได้`, function() {
    if (!accounts[accountTypeToReset]) {
      accounts[accountTypeToReset] = { balance: 0, capital: 0, profit: 0, transactions: [], version: 2 };
    }
    
    accounts[accountTypeToReset].balance = 0;
    accounts[accountTypeToReset].capital = 0;
    accounts[accountTypeToReset].profit = 0;
    accounts[accountTypeToReset].transactions = [];
    accounts[accountTypeToReset].version = 2;
    
    saveAccounts();
    
    showFloatingNotification('✓ รีเซ็ตข้อมูลสำเร็จ ค่าทั้งหมดถูกตั้งเป็น 0', 'success');
    
    renderAccountEditTable();
    
    setTimeout(function() {
      renderAccountPage(accountTypeToReset);
    }, 100);
  });
}

function renderAccountEditTable() {
  if (!currentEditAccountType) return;
  
  const account = accounts[currentEditAccountType];
  const tbody = getEl('accountEditTableBody');
  
  if (!tbody) return;
  
  tbody.style.display = 'none';
  tbody.innerHTML = '';
  
  if (account.transactions.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">ยังไม่มีรายการ</td></tr>';
    tbody.style.display = '';
    return;
  }
  
  const sorted = [...account.transactions].sort((a, b) => b.id - a.id);
  let html = '';
  sorted.forEach(t => {
    let amountClass, amountSign;
    if (t.type === 'deposit') {
      amountClass = 'text-success';
      amountSign = '+';
    } else if (t.type === 'withdraw_profit') {
      amountClass = 'text-warning';
      amountSign = '-';
    } else {
      amountClass = 'text-danger';
      amountSign = '-';
    }
    const profitDisplay = t.type === 'deposit' && t.profit ? formatNumber(t.profit) : '-';
    
    html += `
      <tr>
        <td>${formatDate(t.date)}</td>
        <td>${t.description}</td>
        <td class="text-end ${amountClass}">${amountSign}${formatNumber(t.amount)}</td>
        <td class="text-end text-success">${profitDisplay}</td>
        <td class="text-end fw-bold">${formatNumber(t.balance)}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-1" onclick="editTransactionInModal(${t.id})">แก้ไข</button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteTransactionInModal(${t.id})">ลบ</button>
        </td>
      </tr>
    `;
  });
  tbody.innerHTML = html;
  tbody.offsetHeight;
  tbody.style.display = '';
}

function showAddTransactionForm() {
  const container = getEl('addTransactionFormContainer');
  const form = getEl('addTransactionForm');
  
  if (container && form) {
    setValue('editTransactionId', '');
    form.reset();
    
    const today = new Date().toISOString().split('T')[0];
    setValue('transactionDate', today);
    setValue('transactionType', 'deposit');
    setValue('transactionProfit', '0');
    
    const profitContainer = getEl('profitFieldContainer');
    if (profitContainer) {
      profitContainer.style.display = 'block';
    }
    
    setText('addTransactionFormTitle', 'เพิ่มรายการใหม่');
    setText('submitTransactionBtn', 'บันทึก');
    
    container.style.display = 'block';
  }
}

function hideAddTransactionForm() {
  const container = getEl('addTransactionFormContainer');
  const form = getEl('addTransactionForm');
  
  if (container && form) {
    container.style.display = 'none';
    form.reset();
    setValue('editTransactionId', '');
  }
}

function editTransactionInModal(transactionId) {
  if (!currentEditAccountType) return;
  
  const account = accounts[currentEditAccountType];
  const transaction = account.transactions.find(t => t.id === transactionId);
  
  if (!transaction) {
    showFloatingNotification('ไม่พบรายการที่ต้องการแก้ไข', 'danger');
    return;
  }
  
  setValue('editTransactionId', transaction.id);
  setValue('transactionType', transaction.type);
  setValue('transactionAmount', transaction.amount);
  setValue('transactionProfit', transaction.profit || 0);
  setValue('transactionDescription', transaction.description);
  setValue('transactionDate', transaction.date);
  
  const profitContainer = getEl('profitFieldContainer');
  if (profitContainer) {
    profitContainer.style.display = transaction.type === 'deposit' ? 'block' : 'none';
  }
  
  setText('addTransactionFormTitle', 'แก้ไขรายการ');
  setText('submitTransactionBtn', 'บันทึกการแก้ไข');
  
  const container = getEl('addTransactionFormContainer');
  if (container) {
    container.style.display = 'block';
    getEl('transactionAmount').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function deleteTransactionInModal(transactionId) {
  if (!currentEditAccountType) return;
  
  const accountType = currentEditAccountType;
  const account = accounts[accountType];
  const transaction = account.transactions.find(t => t.id === transactionId);
  
  if (!transaction) {
    showFloatingNotification('ไม่พบรายการที่ต้องการลบ', 'danger');
    return;
  }
  
  showConfirm(`คุณแน่ใจที่จะลบรายการ: "${transaction.description}" (${formatNumber(transaction.amount)} บาท)?`, function() {
    const index = account.transactions.findIndex(t => t.id === transactionId);
    
    account.transactions.splice(index, 1);
    
    account.balance = 0;
    account.transactions.forEach((t, i) => {
      if (t.type === 'deposit') {
        account.balance += t.amount;
      } else {
        account.balance -= t.amount;
      }
      t.balance = account.balance;
    });
    
    saveAccounts();
    renderAccountPage(accountType);
    closeAccountEditModal(true);
    showFloatingNotification('✓ ลบรายการสำเร็จ', 'success');
  });
}

document.addEventListener('DOMContentLoaded', function() {
  const transactionTypeSelect = getEl('transactionType');
  if (transactionTypeSelect) {
    transactionTypeSelect.addEventListener('change', function() {
      const profitContainer = getEl('profitFieldContainer');
      if (profitContainer) {
        profitContainer.style.display = this.value === 'deposit' ? 'block' : 'none';
        if (this.value !== 'deposit') {
          setValue('transactionProfit', '0');
        }
      }
    });
  }
  
  const paymentTypeSingle = getEl('paymentTypeSingle');
  const paymentTypeSplit = getEl('paymentTypeSplit');
  
  if (paymentTypeSingle) {
    paymentTypeSingle.addEventListener('change', function() {
      if (this.checked) {
        const singleContainer = getEl('singleAmountContainer');
        const splitContainer = getEl('splitAmountContainer');
        const amountInput = getEl('transactionAmount');
        
        if (singleContainer) singleContainer.style.display = 'block';
        if (splitContainer) splitContainer.style.display = 'none';
        if (amountInput) amountInput.required = true;
        
        setValue('cashAmount', '0');
        setValue('transferAmount', '0');
      }
    });
  }
  
  if (paymentTypeSplit) {
    paymentTypeSplit.addEventListener('change', function() {
      if (this.checked) {
        const singleContainer = getEl('singleAmountContainer');
        const splitContainer = getEl('splitAmountContainer');
        const amountInput = getEl('transactionAmount');
        
        if (singleContainer) singleContainer.style.display = 'none';
        if (splitContainer) splitContainer.style.display = 'block';
        if (amountInput) amountInput.required = false;
        
        setValue('transactionAmount', '0');
        updateTotalAmount();
      }
    });
  }
  
  const cashAmountInput = getEl('cashAmount');
  const transferAmountInput = getEl('transferAmount');
  
  if (cashAmountInput) {
    cashAmountInput.addEventListener('input', updateTotalAmount);
  }
  
  if (transferAmountInput) {
    transferAmountInput.addEventListener('input', updateTotalAmount);
  }
  
  function updateTotalAmount() {
    const cash = parseFloat(getValue('cashAmount')) || 0;
    const transfer = parseFloat(getValue('transferAmount')) || 0;
    const total = cash + transfer;
    
    const totalAmountInput = getEl('totalAmount');
    if (totalAmountInput) {
      totalAmountInput.value = formatNumber(total);
    }
  }
  
  const addTransactionForm = getEl('addTransactionForm');
  if (addTransactionForm) {
    addTransactionForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      if (!currentEditAccountType) return;
      
      const editId = getValue('editTransactionId');
      const type = getValue('transactionType');
      const description = getValue('transactionDescription').trim();
      const date = getValue('transactionDate');
      
      let amount = 0;
      let paymentType = 'single';
      let cashAmount = 0;
      let transferAmount = 0;
      
      const paymentTypeSingleRadio = getEl('paymentTypeSingle');
      const paymentTypeSplitRadio = getEl('paymentTypeSplit');
      
      if (type === 'deposit' && paymentTypeSplitRadio && paymentTypeSplitRadio.checked) {
        paymentType = 'split';
        cashAmount = parseFloat(getValue('cashAmount')) || 0;
        transferAmount = parseFloat(getValue('transferAmount')) || 0;
        amount = cashAmount + transferAmount;
        
        if (amount <= 0) {
          showFloatingNotification('กรุณาระบุจำนวนเงินสดหรือเงินโอนอย่างน้อยหนึ่งรายการ', 'danger');
          return;
        }
      } else {
        amount = parseFloat(getValue('transactionAmount'));
        
        if (isNaN(amount) || amount <= 0) {
          showFloatingNotification('กรุณาระบุจำนวนเงินที่ถูกต้อง', 'danger');
          return;
        }
      }
      
      const profit = type === 'deposit' ? (parseFloat(getValue('transactionProfit')) || 0) : 0;
      
      if (!description) {
        showFloatingNotification('กรุณาระบุรายละเอียด', 'danger');
        return;
      }
      
      const account = accounts[currentEditAccountType];
      
      if (editId) {
        const transaction = account.transactions.find(t => t.id == editId);
        if (transaction) {
          transaction.type = type;
          transaction.amount = amount;
          transaction.profit = profit;
          transaction.description = description;
          transaction.date = date;
          
          if (type === 'deposit' && paymentType === 'split') {
            transaction.paymentType = paymentType;
            transaction.cashAmount = cashAmount;
            transaction.transferAmount = transferAmount;
          } else {
            delete transaction.paymentType;
            delete transaction.cashAmount;
            delete transaction.transferAmount;
          }
          
          account.balance = 0;
          account.capital = 0;
          account.profit = 0;
          
          account.transactions.forEach((t, i) => {
            if (t.type === 'deposit') {
              const depositCapital = t.amount - (t.profit || 0);
              const depositProfit = t.profit || 0;
              t.capitalDelta = depositCapital;
              t.profitDelta = depositProfit;
              account.capital += depositCapital;
              account.profit += depositProfit;
              account.balance += t.amount;
            } else if (t.type === 'withdraw_profit') {
              t.capitalDelta = 0;
              t.profitDelta = -t.amount;
              account.profit -= t.amount;
              account.balance -= t.amount;
            } else if (t.type === 'withdraw') {
              t.capitalDelta = -t.amount;
              t.profitDelta = 0;
              account.capital -= t.amount;
              account.balance -= t.amount;
            }
            t.balance = account.balance;
          });
        }
      } else {
        let capitalDelta = 0;
        let profitDelta = 0;
        
        if (type === 'deposit') {
          capitalDelta = amount - profit;
          profitDelta = profit;
          account.capital += capitalDelta;
          account.profit += profitDelta;
          account.balance += amount;
        } else if (type === 'withdraw_profit') {
          if (amount > account.profit) {
            showFloatingNotification(`กำไรไม่เพียงพอ (มีกำไรเหลือ ${formatNumber(account.profit)} บาท)`, 'danger');
            return;
          }
          if (amount > account.balance) {
            showFloatingNotification('ยอดเงินไม่เพียงพอ', 'danger');
            return;
          }
          capitalDelta = 0;
          profitDelta = -amount;
          account.profit -= amount;
          account.balance -= amount;
        } else {
          if (amount > account.balance) {
            showFloatingNotification('ยอดเงินไม่เพียงพอ', 'danger');
            return;
          }
          capitalDelta = -amount;
          profitDelta = 0;
          account.capital -= amount;
          account.balance -= amount;
        }
        
        const maxId = account.transactions.length > 0 ? Math.max(...account.transactions.map(t => t.id)) : 0;
        const newTransaction = {
          id: maxId + 1,
          date: date,
          type: type,
          description: description,
          amount: amount,
          profit: profit,
          capitalDelta: capitalDelta,
          profitDelta: profitDelta,
          balance: account.balance
        };
        
        if (type === 'deposit' && paymentType === 'split') {
          newTransaction.paymentType = paymentType;
          newTransaction.cashAmount = cashAmount;
          newTransaction.transferAmount = transferAmount;
        }
        
        account.transactions.push(newTransaction);
      }
      
      const accountType = currentEditAccountType;
      
      saveAccounts();
      renderAccountPage(accountType);
      closeAccountEditModal(true);
      
      if (!editId && type === 'withdraw_profit') {
        showFloatingNotification('✓ ถอนกำไรสำเร็จ', 'success');
        setTimeout(() => {
          showFloatingConfirm(
            `ต้องการส่งเงิน ${formatNumber(amount)} บาท ไปยังค่าที่หรือไม่?`,
            () => {
              sendProfitToRentGoal(amount, accountType);
            }
          );
        }, 500);
      } else {
        showFloatingNotification(editId ? '✓ แก้ไขรายการสำเร็จ' : '✓ เพิ่มรายการสำเร็จ', 'success');
      }
    });
  }

  const rentGoalForm = getEl('rentGoalForm');
  if (rentGoalForm) {
    rentGoalForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const goal = parseFloat(getValue('rentGoalInput')) || 0;
      if (goal <= 0) {
        showFloatingNotification('กรุณาระบุเป้าหมายที่มากกว่า 0', 'warning');
        return;
      }
      rentGoalData.goal = goal;
      saveRentGoal();
      renderRentGoalPage();
      showFloatingNotification('✓ ตั้งเป้าหมายสำเร็จ', 'success');
      setValue('rentGoalInput', '');
    });
  }

  const addRentMoneyForm = getEl('addRentMoneyForm');
  if (addRentMoneyForm) {
    addRentMoneyForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const amount = parseFloat(getValue('rentAmountInput')) || 0;
      const note = getValue('rentNoteInput') || '';
      if (amount <= 0) {
        showFloatingNotification('กรุณาระบุจำนวนเงินที่มากกว่า 0', 'warning');
        return;
      }
      addMoneyToRentGoal(amount, note);
    });
  }
});

function saveRentGoal() {
  try {
    localStorage.setItem('rentGoalData', JSON.stringify(rentGoalData));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      showFloatingNotification('พื้นที่จัดเก็บเต็ม', 'error');
    }
  }
}

function loadRentGoal() {
  const saved = localStorage.getItem('rentGoalData');
  if (saved) {
    rentGoalData = JSON.parse(saved);
  }
}

function addMoneyToRentGoal(amount, note) {
  const today = new Date().toISOString().split('T')[0];
  const maxId = rentGoalData.history.length > 0 ? Math.max(...rentGoalData.history.map(h => h.id)) : 0;
  
  const newEntry = {
    id: maxId + 1,
    date: today,
    amount: amount,
    note: note || 'เพิ่มเงิน'
  };
  
  rentGoalData.saved += amount;
  rentGoalData.history.push(newEntry);
  saveRentGoal();
  renderRentGoalPage();
  showFloatingNotification('✓ เพิ่มเงินสำเร็จ', 'success');
  setValue('rentAmountInput', '');
  setValue('rentNoteInput', '');
}

function deleteRentEntry(id) {
  const entry = rentGoalData.history.find(h => h.id === id);
  if (!entry) return;
  
  showConfirm(`ลบรายการเงิน ${formatNumber(entry.amount)} บาท?`, () => {
    rentGoalData.saved -= entry.amount;
    rentGoalData.history = rentGoalData.history.filter(h => h.id !== id);
    saveRentGoal();
    renderRentGoalPage();
    showFloatingNotification('✓ ลบรายการสำเร็จ', 'success');
  });
}

function renderRentGoalPage() {
  setText('rentGoal', formatNumber(rentGoalData.goal));
  setText('rentSaved', formatNumber(rentGoalData.saved));
  
  const remaining = Math.max(0, rentGoalData.goal - rentGoalData.saved);
  setText('rentRemaining', formatNumber(remaining));
  
  const percent = rentGoalData.goal > 0 ? Math.min(100, (rentGoalData.saved / rentGoalData.goal) * 100) : 0;
  setText('rentPercent', percent.toFixed(1));
  
  const progressBar = getEl('rentProgress');
  if (progressBar) {
    progressBar.style.width = percent + '%';
  }
  
  renderCalendar();
  checkTodayGoal();
  
  const sortedHistory = [...rentGoalData.history].sort((a, b) => new Date(b.date) - new Date(a.date));
  
  const waterHistory = sortedHistory.filter(entry => {
    const note = (entry.note || '').toLowerCase();
    return note.includes('น้ำ') || note.includes('water');
  });
  
  const shrimpHistory = sortedHistory.filter(entry => {
    const note = (entry.note || '').toLowerCase();
    return note.includes('กุ้ง') || note.includes('shrimp');
  });
  
  const otherHistory = sortedHistory.filter(entry => {
    const note = (entry.note || '').toLowerCase();
    return !note.includes('น้ำ') && !note.includes('water') && !note.includes('กุ้ง') && !note.includes('shrimp');
  });
  
  const waterList = getEl('rentHistoryWaterList');
  if (waterList) {
    if (waterHistory.length === 0) {
      setHTML('rentHistoryWaterList', '<tr><td colspan="4" class="text-center text-muted">ยังไม่มีรายการ</td></tr>');
    } else {
      const rows = waterHistory.map(entry => `
        <tr>
          <td>${formatDate(entry.date)}</td>
          <td class="text-success fw-bold">+${formatNumber(entry.amount)}</td>
          <td class="text-end">
            <button class="btn btn-sm btn-outline-primary me-1" onclick="editRentEntry(${entry.id})">แก้ไข</button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteRentEntry(${entry.id})">ลบ</button>
          </td>
        </tr>
      `).join('');
      setHTML('rentHistoryWaterList', rows);
    }
  }
  
  const shrimpList = getEl('rentHistoryShrimpList');
  if (shrimpList) {
    if (shrimpHistory.length === 0) {
      setHTML('rentHistoryShrimpList', '<tr><td colspan="4" class="text-center text-muted">ยังไม่มีรายการ</td></tr>');
    } else {
      const rows = shrimpHistory.map(entry => `
        <tr>
          <td>${formatDate(entry.date)}</td>
          <td class="text-success fw-bold">+${formatNumber(entry.amount)}</td>
          <td class="text-end">
            <button class="btn btn-sm btn-outline-primary me-1" onclick="editRentEntry(${entry.id})">แก้ไข</button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteRentEntry(${entry.id})">ลบ</button>
          </td>
        </tr>
      `).join('');
      setHTML('rentHistoryShrimpList', rows);
    }
  }
  
  const otherList = getEl('rentHistoryOtherList');
  if (otherList) {
    if (otherHistory.length === 0) {
      setHTML('rentHistoryOtherList', '<tr><td colspan="4" class="text-center text-muted">ยังไม่มีรายการ</td></tr>');
    } else {
      const rows = otherHistory.map(entry => `
        <tr>
          <td>${formatDate(entry.date)}</td>
          <td class="text-success fw-bold">+${formatNumber(entry.amount)}</td>
          <td class="text-end">
            <button class="btn btn-sm btn-outline-primary me-1" onclick="editRentEntry(${entry.id})">แก้ไข</button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteRentEntry(${entry.id})">ลบ</button>
          </td>
        </tr>
      `).join('');
      setHTML('rentHistoryOtherList', rows);
    }
  }
}

function sendProfitToRentGoal(amount, accountType) {
  const accountName = accountType === 'water' ? 'บัญชีน้ำ' : 'บัญชีกุ้ง';
  const note = `ถอนกำไรจาก${accountName}`;
  
  setValue('rentAmountInput', amount.toString());
  setValue('rentNoteInput', note);
  
  showPage('rentGoal');
  
  setTimeout(() => {
    const amountInput = getEl('rentAmountInput');
    if (amountInput) {
      amountInput.focus();
      amountInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, 300);
  
  showFloatingNotification(`ส่งข้อมูล ${formatNumber(amount)} บาท ไปหน้าค่าที่แล้ว กรุณากดบันทึก`, 'info');
}

function renderCalendar() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  
  const monthNames = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 
                      'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  setText('calendarCurrentMonth', `${monthNames[month]} ${year + 543}`);
  setText('calendarToday', `${today} ${monthNames[month]} ${year + 543}`);
  
  const daysPassed = today - 1;
  const daysRemaining = daysInMonth - today;
  
  setText('daysPassed', daysPassed);
  setText('daysRemaining', daysRemaining);
  
  const remaining = Math.max(0, rentGoalData.goal - rentGoalData.saved);
  const dailyGoal = daysRemaining > 0 ? remaining / daysRemaining : 0;
  setText('dailyGoal', formatNumber(dailyGoal));
  
  const calendarBody = getEl('calendarBody');
  if (!calendarBody) return;
  
  let html = '';
  let day = 1;
  
  for (let week = 0; week < 6; week++) {
    html += '<tr>';
    
    for (let weekday = 0; weekday < 7; weekday++) {
      if ((week === 0 && weekday < firstDay) || day > daysInMonth) {
        html += '<td class="text-muted" style="background-color: #f8f9fa;">-</td>';
      } else {
        let cellClass = '';
        let bgColor = '';
        let textColor = 'text-dark';
        
        if (day === today) {
          cellClass = 'fw-bold';
          bgColor = '#0d6efd';
          textColor = 'text-white';
        } else if (day < today) {
          bgColor = '#198754';
          textColor = 'text-white';
        } else {
          bgColor = '#e9ecef';
        }
        
        html += `<td class="${cellClass} ${textColor}" style="background-color: ${bgColor}; padding: 8px;">${day}</td>`;
        day++;
      }
    }
    
    html += '</tr>';
    
    if (day > daysInMonth) {
      break;
    }
  }
  
  setHTML('calendarBody', html);
}

function checkTodayGoal() {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysRemaining = daysInMonth - now.getDate();
  
  const remaining = Math.max(0, rentGoalData.goal - rentGoalData.saved);
  const dailyGoal = daysRemaining > 0 ? remaining / daysRemaining : 0;
  
  const todayEntries = rentGoalData.history.filter(entry => entry.date === today);
  const todayAmount = todayEntries.reduce((sum, entry) => sum + entry.amount, 0);
  
  const todayStatus = getEl('todayStatus');
  if (!todayStatus) return;
  
  if (todayAmount >= dailyGoal && dailyGoal > 0) {
    todayStatus.className = 'alert alert-success mb-2';
    setText('todayStatusText', 'เก็บครบเป้าแล้ว!');
    setHTML('todayStatusIcon', '<span class="badge bg-success fs-5">✓</span>');
    setText('todayAmount', formatNumber(todayAmount));
    todayStatus.style.display = 'block';
  } else if (todayAmount > 0) {
    todayStatus.className = 'alert alert-warning mb-2';
    setText('todayStatusText', `เก็บได้ ${formatNumber(todayAmount)} / ${formatNumber(dailyGoal)} บาท`);
    setHTML('todayStatusIcon', '<span class="badge bg-warning">⏱️</span>');
    setText('todayAmount', formatNumber(todayAmount));
    todayStatus.style.display = 'block';
  } else if (dailyGoal > 0) {
    todayStatus.className = 'alert alert-info mb-2';
    setText('todayStatusText', 'ยังไม่ได้เก็บเงินวันนี้');
    setHTML('todayStatusIcon', '<span class="badge bg-secondary">-</span>');
    setText('todayAmount', '0');
    todayStatus.style.display = 'block';
  } else {
    todayStatus.style.display = 'none';
  }
}

function editRentEntry(id) {
  const entry = rentGoalData.history.find(h => h.id === id);
  if (!entry) return;
  
  const newAmount = prompt(`แก้ไขจำนวนเงิน (ปัจจุบัน: ${formatNumber(entry.amount)} บาท):`, entry.amount);
  if (newAmount === null) return;
  
  const amount = parseFloat(newAmount);
  if (isNaN(amount) || amount <= 0) {
    showFloatingNotification('กรุณาระบุจำนวนเงินที่ถูกต้อง', 'warning');
    return;
  }
  
  const newNote = prompt(`แก้ไขหมายเหตุ (ปัจจุบัน: ${entry.note}):`, entry.note);
  if (newNote === null) return;
  
  const oldAmount = entry.amount;
  entry.amount = amount;
  entry.note = newNote;
  
  rentGoalData.saved = rentGoalData.saved - oldAmount + amount;
  
  saveRentGoal();
  renderRentGoalPage();
  showFloatingNotification('✓ แก้ไขรายการสำเร็จ', 'success');
}
