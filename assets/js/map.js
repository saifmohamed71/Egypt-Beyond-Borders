document.addEventListener('DOMContentLoaded', async () => {
  const host = document.getElementById('map');
  const count = document.getElementById('map-count');
  try {
    const {artifacts,imageSources} = await EgyptSite.loadData();
    if (!window.L) throw new Error('Map library unavailable');
    const map = L.map(host).setView([26.8,30.8],5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(map);
    const markers = L.markerClusterGroup ? L.markerClusterGroup() : L.layerGroup();
    let placed = 0;
    artifacts.forEach(item => {
      if (!Array.isArray(item.position) || item.position.length < 2) return;
      const source = imageSources[item.id];
      const photoCredit = source?.sourceUrl ? `<p class="map-photo-credit"><a href="${EgyptSite.esc(source.sourceUrl)}" target="_blank" rel="noopener">${EgyptSite.esc(source.artist || 'Wikimedia Commons')} · ${EgyptSite.esc(source.license || '')}</a></p>` : '';
      const popup = `<img class="map-popup-photo" loading="lazy" src="${EgyptSite.root}/images/${encodeURIComponent(item.id)}.jpg" alt="${EgyptSite.esc(item.name)}" onerror="EgyptSite.recoverImage(this)"><h3>${EgyptSite.esc(item.name)}</h3><p>${EgyptSite.esc(item.institution || item.country || '')}</p>${photoCredit}<a href="${EgyptSite.detailUrl(item.id)}">تفاصيل القطعة ←</a>`;
      L.marker(item.position).bindPopup(popup).addTo(markers);
      if (Array.isArray(item.originPosition) && item.originPosition.length === 2) {
        L.circleMarker(item.originPosition,{radius:4,color:'#9c7a2c',fillColor:'#c9a24b',fillOpacity:.9}).bindPopup(`<strong>مكان الاكتشاف</strong><br>${EgyptSite.esc(item.name)}`).addTo(markers);
      }
      placed++;
    });
    markers.addTo(map);
    count.textContent = `${placed} موقع مسجل`;
  } catch {
    host.innerHTML = '<p class="empty-state">يتطلب تحميل الخريطة اتصالًا بالإنترنت؛ أعد تحميل الصفحة بعد عودة الاتصال.</p>';
  }
});


