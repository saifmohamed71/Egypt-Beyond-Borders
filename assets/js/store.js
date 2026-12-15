document.addEventListener('DOMContentLoaded', async () => {
  const host = document.getElementById('products-list');
  const search = document.getElementById('product-search');
  const more = document.getElementById('products-more');
  const cartHost = document.getElementById('cart-items');
  const cartTotal = document.getElementById('cart-total');
  const cartCount = document.getElementById('cart-count');
  const checkoutButton = document.getElementById('checkout-button');
  const message = document.getElementById('checkout-message');
  const invoiceDialog = document.getElementById('invoice-dialog');
  const invoiceContent = document.getElementById('invoice-content');
  const viewInvoice = document.getElementById('view-invoice');
  viewInvoice.addEventListener('click', () => invoiceDialog.showModal());
  document.getElementById('close-invoice').addEventListener('click', () => invoiceDialog.close());
  document.getElementById('print-invoice').addEventListener('click', () => window.print());
  const pageSize = 24;
  const shippingRates = {'القاهرة':40,'الجيزة':40,'القليوبية':40,'الإسكندرية':60,'البحيرة':60,'الغربية':60,'الدقهلية':60,'الشرقية':60,'المنوفية':60,'كفر الشيخ':60,'دمياط':60,'بورسعيد':60,'الإسماعيلية':60,'السويس':60,'الفيوم':75,'بني سويف':75,'المنيا':75,'أسيوط':75,'سوهاج':90,'قنا':90,'الأقصر':90,'أسوان':90,'مطروح':120,'البحر الأحمر':120,'الوادي الجديد':120,'شمال سيناء':120,'جنوب سيناء':120};
  const governorate = document.getElementById('buyer-governorate');
  Object.keys(shippingRates).forEach(name => governorate.add(new Option(name,name)));
  let products = [], artifacts = [], imageSources = {}, shown = pageSize;
  const requestedArtifact = new URLSearchParams(location.search).get('artifact') || '';
  try { var saved = JSON.parse(localStorage.getItem('egypt-beyond-borders-cart') || '{}'); } catch { var saved = {}; }
  let cart = saved && typeof saved === 'object' ? saved : {};

  try {
    ({products,artifacts,imageSources} = await EgyptSite.loadData());
    const validIds = new Set(products.map(product => product.id));
    Object.keys(cart).forEach(id => { if (!validIds.has(id) || !Number.isInteger(cart[id]) || cart[id] < 1) delete cart[id]; });
    function filteredProducts() {
      const query = search.value.trim().toLocaleLowerCase('ar');
      return products.filter(product => {
        const artifact = artifacts.find(item => item.id === product.artifactId);
        return (!requestedArtifact || product.artifactId === requestedArtifact) && (!query || `${product.name} ${artifact?.name || ''} ${product.description || ''}`.toLocaleLowerCase('ar').includes(query));
      });
    }
    function renderProducts() {
      const results = filteredProducts();
      document.getElementById('product-count').textContent = `${results.length} منتج`;
      host.innerHTML = results.slice(0,shown).map(product => {
        const artifact = artifacts.find(item => item.id === product.artifactId);
        const imageType = ['poster','bookmark','magnet','ring'].includes(product.imageType) ? product.imageType : 'poster';
        const imageLabels = {poster:'ملصق',bookmark:'علامة كتاب',magnet:'مغناطيس',ring:'خاتم'};
        const source = imageSources[product.artifactId];
        const sourceLink = source?.sourceUrl ? `<a class="product-source" href="${EgyptSite.esc(source.sourceUrl)}" target="_blank" rel="noopener" aria-label="مصدر الصورة: ${EgyptSite.esc(source.artist || 'Wikimedia Commons')}">المصدر</a>` : '';
        return `<article class="product-card"><div class="product-image ${imageType}"><img loading="lazy" src="${EgyptSite.root}/images/${encodeURIComponent(product.artifactId)}.jpg" alt="${EgyptSite.esc(artifact?.name || product.name)}" onerror="EgyptSite.recoverImage(this)"><span>${imageLabels[imageType]}</span>${sourceLink}</div><div class="product-info"><h2>${EgyptSite.esc(product.name)}</h2><p>${EgyptSite.esc(artifact?.name || product.description || 'منتج مستوحى من التراث المصري')}</p><div class="product-meta"><span class="product-price">${Number(product.price) || 0} جنيه</span><button class="btn" type="button" data-add="${EgyptSite.esc(product.id)}">إضافة إلى السلة</button></div></div></article>`;
      }).join('') || '<p class="empty-state">لا توجد منتجات مطابقة لهذا الاختيار.</p>';
      more.hidden = shown >= results.length;
    }
    function renderCart() {
      const items = Object.entries(cart).map(([id,qty]) => {
        const product = products.find(entry => entry.id === id);
        return product ? {...product,qty} : null;
      }).filter(Boolean);
      const units = items.reduce((sum,item) => sum + item.qty,0);
      const subtotal = items.reduce((sum,item) => sum + item.qty * (Number(item.price) || 0),0);
      cartCount.textContent = units;
      cartHost.innerHTML = items.map(item => `<div class="cart-row"><strong>${EgyptSite.esc(item.name)}</strong><span class="line-price">${item.qty * (Number(item.price) || 0)} جنيه</span><div class="quantity-tools"><button type="button" data-cart-act="dec" data-id="${EgyptSite.esc(item.id)}" aria-label="تقليل الكمية">−</button><span>${item.qty}</span><button type="button" data-cart-act="inc" data-id="${EgyptSite.esc(item.id)}" aria-label="زيادة الكمية">+</button><button class="remove" type="button" data-cart-act="remove" data-id="${EgyptSite.esc(item.id)}" aria-label="حذف المنتج">×</button></div></div>`).join('') || '<p class="muted">السلة فارغة حتى الآن.</p>';
      const selectedRate = shippingRates[governorate.value];
      cartTotal.innerHTML = `<div>مجموع المنتجات: ${subtotal} جنيه</div><div class="muted">${selectedRate ? `الشحن: ${selectedRate} جنيه · الإجمالي: ${subtotal + selectedRate} جنيه` : 'يلزم تحديد المحافظة لحساب الشحن.'}</div>`;
      checkoutButton.disabled = items.length === 0;
      localStorage.setItem('egypt-beyond-borders-cart',JSON.stringify(cart));
    }
    host.addEventListener('click', event => {
      const button = event.target.closest('[data-add]');
      if (!button) return;
      const id = button.dataset.add;
      cart[id] = (cart[id] || 0) + 1;
      message.textContent = 'أُضيف المنتج إلى سلة التسوق.';
      message.classList.remove('error');
      renderCart();
    });
    cartHost.addEventListener('click', event => {
      const button = event.target.closest('[data-cart-act]');
      if (!button) return;
      const id = button.dataset.id;
      const action = button.dataset.cartAct;
      if (action === 'remove' || (action === 'dec' && cart[id] <= 1)) delete cart[id];
      else if (action === 'inc') cart[id] = (cart[id] || 0) + 1;
      else if (action === 'dec') cart[id]--;
      renderCart();
    });
    search.addEventListener('input', () => {shown = pageSize;renderProducts();});
    more.addEventListener('click', () => {shown += pageSize;renderProducts();});
    governorate.addEventListener('change', renderCart);
    document.getElementById('checkout-form').addEventListener('submit', event => {
      event.preventDefault();
      message.classList.add('error');
      const name = document.getElementById('buyer-name').value.trim();
      const phone = document.getElementById('buyer-phone').value.replace(/\s/g,'');
      const address = document.getElementById('buyer-address').value.trim();
      if (name.length < 3) {message.textContent='يُرجى إدخال الاسم بالكامل.';return;}
      if (!/^01[0125][0-9]{8}$/.test(phone)) {message.textContent='رقم الموبايل المصري يجب أن يتكون من 11 رقمًا.';return;}
      if (!governorate.value) {message.textContent='تحديد المحافظة.';return;}
      if (address.length < 8) {message.textContent='يُرجى إدخال عنوان تفصيلي.';return;}
      const order = `EBB-${Math.floor(100000 + Math.random() * 900000)}`;
      const orderItems = Object.entries(cart).map(([id,qty]) => {const item=products.find(product => product.id===id);return item?{...item,qty}:null;}).filter(Boolean);
      const subtotal = orderItems.reduce((sum,item) => sum + item.qty * (Number(item.price) || 0),0);
      const shipping = shippingRates[governorate.value] || 0;
      const money = value => `${new Intl.NumberFormat('ar-EG').format(value)} جنيه`;
      const rows = orderItems.map(item => `<tr><td>${EgyptSite.esc(item.name)}<small>${EgyptSite.esc(artifacts.find(entry => entry.id===item.artifactId)?.name || '')}</small></td><td>${item.qty}</td><td>${money(Number(item.price)||0)}</td><td>${money(item.qty*(Number(item.price)||0))}</td></tr>`).join('');
      const date = new Intl.DateTimeFormat('ar-EG',{dateStyle:'long',timeStyle:'short'}).format(new Date());
      invoiceContent.innerHTML = `<div class="invoice-meta"><p><strong>رقم الفاتورة:</strong> ${order}</p><p><strong>التاريخ:</strong> ${date}</p><p><strong>الاسم:</strong> ${EgyptSite.esc(name)}</p><p><strong>الهاتف:</strong> ${EgyptSite.esc(phone)}</p><p><strong>العنوان:</strong> ${EgyptSite.esc(governorate.value)}، ${EgyptSite.esc(address)}</p><p><strong>الدفع:</strong> عند الاستلام</p></div><table class="invoice-table"><thead><tr><th>المنتج</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead><tbody>${rows}</tbody></table><div class="invoice-totals"><p>مجموع المنتجات <strong>${money(subtotal)}</strong></p><p>الشحن <strong>${money(shipping)}</strong></p><p class="invoice-grand-total">الإجمالي المستحق <strong>${money(subtotal+shipping)}</strong></p></div>`;
      viewInvoice.hidden = false;
      cart = {};
      renderCart();
      message.classList.remove('error');
      message.textContent = `تم استلام طلبك بنجاح. رقم الطلب ${order}.`;
      event.currentTarget.reset();
      governorate.value = '';
      renderCart();
    });
    invoiceDialog.addEventListener('click', event => {if(event.target===invoiceDialog)invoiceDialog.close();});
    renderProducts();
    renderCart();
  } catch {
    host.innerHTML = '<p class="empty-state">تعذّر تحميل المنتجات. يتطلب عرض الموقع تشغيل خادم محلي مثل Live Server.</p>';
  }
});


