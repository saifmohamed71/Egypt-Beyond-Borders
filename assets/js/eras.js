document.addEventListener('DOMContentLoaded', async () => {
  const host = document.getElementById('eras-list');
  try {
    const {artifacts} = await EgyptSite.loadData();
    host.innerHTML = EgyptSite.periods.map(era => {
      const count = artifacts.filter(item => item.period === era.key).length;
      const href = `artifacts.html?period=${encodeURIComponent(era.key)}`;
      return `<article class="era-card"><span class="era-dates">${era.dates}</span><h2>${era.name}</h2><p>${era.text}</p><div class="era-foot"><span class="era-count">${count} قطعة أو موقع</span><a class="btn" href="${href}">استعراض المجموعة</a></div></article>`;
    }).join('');
  } catch {
    host.innerHTML = '<p class="empty-state">تعذّر تحميل بيانات الحقب. يتطلب عرض الموقع تشغيل خادم محلي مثل Live Server.</p>';
  }
});

