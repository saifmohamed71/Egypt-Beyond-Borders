document.addEventListener('DOMContentLoaded', async () => {
  const host = document.getElementById('featured-artifacts');
  try {
    const {artifacts, products, credits} = await EgyptSite.loadData();
    document.getElementById('artifact-count').textContent = artifacts.length;
    document.getElementById('product-count').textContent = products.length;
    const picks = ['great-pyramid','rosetta-stone','tutankhamun-mask'].map(id => artifacts.find(item => item.id === id)).filter(Boolean);
    host.innerHTML = picks.map(item => EgyptSite.card(item, credits)).join('');
  } catch {
    host.innerHTML = '<p class="empty-state">تعذّر تحميل المجموعة. يتطلب عرض الموقع تشغيل خادم محلي مثل Live Server.</p>';
  }
});

