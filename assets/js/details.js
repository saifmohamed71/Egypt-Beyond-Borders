document.addEventListener('DOMContentLoaded', async () => {
  const host = document.getElementById('artifact-detail');
  const id = new URLSearchParams(location.search).get('id');
  try {
    const {artifacts,products,credits} = await EgyptSite.loadData();
    const item = artifacts.find(record => record.id === id);
    if (!item) {
      host.innerHTML = `<div class="page-intro"><p class="eyebrow">مجموعة المشروع</p><h1>تفاصيل القطع والمواقع</h1><p>تُعرض التفاصيل عند اختيار «معرفة المزيد» بجوار البطاقة.</p></div><a class="btn gold" href="artifacts.html">عرض القطع</a>`;
      return;
    }
    const fields = [['الحقبة',EgyptSite.periodNames[item.period]],['النطاق الزمني',item.dated],['الدولة الحالية',item.country],['المكان الحالي',item.institution],['مكان الاكتشاف',item.foundAt],['صاحب التكليف أو المصمم',item.creator],['صاحب القطعة',item.owner],['رقم القطعة',item.objectNumber],['الخامة',item.material]].filter(([,value]) => value);
    const sources = [['الموقع الرسمي للمتحف',item.museumUrl],['صفحة المصدر',item.sourceUrl]].filter(([,url]) => EgyptSite.safeExternal(url));
    const journey = item.movement || 'يوضح المسار على الخريطة مكان الاكتشاف ومكان العرض الحالي عند توافر الإحداثيات.';
    const related = artifacts.filter(record => record.period === item.period && record.id !== item.id).slice(0,3);
    const suggestions = products.filter(product => product.artifactId === item.id).slice(0,4);
    host.innerHTML = `<a class="detail-back" href="artifacts.html">← الرجوع إلى القطع</a>
      <section class="detail-hero"><div class="detail-photo" aria-label="صورة ${EgyptSite.esc(item.name)}"><img src="${EgyptSite.root}/images/${encodeURIComponent(item.id)}.jpg" alt="${EgyptSite.esc(item.name)}" onerror="EgyptSite.recoverImage(this)"><small class="credit" ${credits[item.id] || item.imageCredit ? '' : 'hidden'}>${credits[item.id] || item.imageCredit ? `صورة: ${EgyptSite.esc(credits[item.id] || item.imageCredit)}` : ''}</small></div>
      <div class="detail-title"><h1>${EgyptSite.esc(item.name)}</h1><dl class="info-grid">${fields.map(([label,value]) => `<div class="info-item"><dt>${EgyptSite.esc(label)}</dt><dd>${EgyptSite.esc(value)}</dd></div>`).join('')}</dl></div></section>
      <section class="detail-section"><h2>نبذة عن القطعة</h2><p>${EgyptSite.esc(item.description || 'لا تتوفر نبذة مكتوبة عن هذه القطعة.')}</p></section>
      <section class="detail-section"><h2>تاريخ القطعة</h2>${item.timeline?.length ? `<ol class="history">${item.timeline.map(entry => `<li><span class="when">${EgyptSite.esc(entry.when || '')}</span><p>${EgyptSite.esc(entry.text || '')}</p></li>`).join('')}</ol>` : '<p class="muted">لا تتوفر محطات زمنية مفصلة لهذه القطعة.</p>'}</section>
      <section class="detail-section"><h2>رحلة القطعة</h2><p>${EgyptSite.esc(journey)}</p><div id="journey-map" class="journey-map" aria-label="خريطة رحلة القطعة"></div></section>
      <section class="detail-section"><h2>المصادر</h2>${sources.length ? `<div class="source-links">${sources.map(([label,url]) => `<a href="${EgyptSite.esc(EgyptSite.safeExternal(url))}" target="_blank" rel="noopener">${label}</a>`).join('')}</div>` : '<p class="muted">لا توجد روابط مصادر متاحة لهذه القطعة.</p>'}</section>
      <section class="detail-section"><div class="product-suggestions"><div><h2>منتجات مستوحاة من القطعة</h2></div><a class="btn" href="store.html?artifact=${encodeURIComponent(item.id)}">المنتجات المرتبطة</a></div>${suggestions.length ? `<p>${suggestions.map(product => `${EgyptSite.esc(product.icon || '𓋹')} ${EgyptSite.esc(product.name)}`).join(' · ')}</p>` : ''}</section>
      ${related.length ? `<section class="detail-section"><h2>قطع أخرى من الحقبة نفسها</h2><div class="cards-grid related-cards">${related.map(record => EgyptSite.card(record,credits)).join('')}</div></section>` : ''}`;
    if (window.L && document.getElementById('journey-map')) {
      const points = [item.originPosition,item.position].filter(point => Array.isArray(point) && point.length === 2);
      const map = L.map('journey-map').setView(points[0] || [26.8,30.8],5);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(map);
      points.forEach((point,index) => L.circleMarker(point,{radius:7,color:index ? '#8b2f27' : '#9c7a2c',fillColor:index ? '#c94b3d' : '#c9a24b',fillOpacity:.9}).addTo(map).bindPopup(index ? 'المكان الحالي أو مكان العرض' : 'مكان الاكتشاف'));
      if (points.length > 1) L.polyline(points,{color:'#c9a24b',dashArray:'6 8'}).addTo(map);
      if (points.length > 1) map.fitBounds(points,{padding:[28,28]});
    }
  } catch {
    host.innerHTML = '<p class="empty-state">تعذّر تحميل التفاصيل. يتطلب عرض الموقع تشغيل خادم محلي مثل Live Server.</p>';
  }
});


