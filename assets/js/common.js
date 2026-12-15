(() => {
  const root = document.body.dataset.root || '.';
  const pageLink = name => `${root}/pages/${name}`;
  const periods = [
    {key:'predynastic',name:'ما قبل الأسرات',dates:'قبل حوالي 3100 ق.م',text:'حضارات صعيد مصر وشمالها قبل توحيد القطرين، مثل البداري ونقادة والمعادي.'},
    {key:'early',name:'العصر العتيق',dates:'حوالي 3100–2686 ق.م',text:'بداية الدولة الموحدة، ومقابر الملوك الأوائل في أبيدوس وسقارة.'},
    {key:'old',name:'الدولة القديمة',dates:'حوالي 2686–2181 ق.م',text:'عصر الأهرامات في سقارة ودهشور والجيزة، وتماثيل ملوكها وأمرائها.'},
    {key:'middle',name:'الدولة الوسطى',dates:'حوالي 2055–1650 ق.م',text:'عودة توحيد البلاد وصعود طيبة، ومعابد ومقابر الأقاليم.'},
    {key:'new',name:'الدولة الحديثة',dates:'حوالي 1550–1069 ق.م',text:'عصر معابد طيبة: الكرنك والأقصر ووادي الملوك وأبو سمبل، ومقبرة توت عنخ آمون.'},
    {key:'late',name:'العصر المتأخر',dates:'حوالي 664–332 ق.م',text:'آخر فترات حكم المصريين القدماء قبل قدوم الإسكندر الأكبر.'},
    {key:'ptolemaic',name:'العصر البطلمي',dates:'حوالي 305–30 ق.م',text:'حكم خلفاء الإسكندر الأكبر، وبناء معابد إدفو ودندرة وكوم أمبو وفيلة، وحجر رشيد.'},
    {key:'roman',name:'العصر الروماني',dates:'30 ق.م – 395م',text:'مصر ولاية رومانية، وفي الإسكندرية عمود السواري وكتاكومبات كوم الشقافة.'},
    {key:'coptic',name:'العصر القبطي',dates:'من القرن 4م حتى 641م',text:'انتشار المسيحية ونشأة الرهبنة في مصر، بأديرتها وكنائسها.'},
    {key:'islamic',name:'العصر الإسلامي',dates:'641–1805م',text:'من الفتح الإسلامي والفسطاط إلى القاهرة الفاطمية والمملوكية، وجوامعها وقلاعها.'},
    {key:'alawite',name:'أسرة محمد علي',dates:'1805–1952م',text:'مصر الحديثة: القصور الملكية وقناة السويس وبدايات الجامعة والمتاحف.'},
    {key:'modern',name:'مصر الجمهورية',dates:'من 1952م حتى اليوم',text:'السد العالي وقناة السويس الجديدة والمتحف المصري الكبير والعاصمة الإدارية.'}
  ];
  const periodNames = Object.fromEntries(periods.map(item => [item.key,item.name]));
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const safeExternal = value => /^https:\/\//i.test(value || '') ? value : '';
  const readJson = async (file, fallback) => {
    try {
      const response = await fetch(`${root}/data/${file}`);
      return response.ok ? await response.json() : fallback;
    } catch { return fallback; }
  };
  async function loadData() {
    const [base, extra, details, products, credits, imageSources] = await Promise.all([
      readJson('artifacts.json', []), readJson('more.json', []),
      readJson('details.json', {}), readJson('products.json', []), readJson('credits.json', {}),
      readJson('image-sources.json', {})
    ]);
    const byId = new Map();
    [...base, ...extra].forEach(item => {
      if (item?.id) byId.set(item.id, {...(byId.get(item.id) || {}), ...item});
    });
    const artifacts = [...byId.values()].map(item => ({...item, ...(details[item.id] || {})}));
    const imageCredits = {...credits};
    Object.entries(imageSources).forEach(([id, image]) => {
      if (image?.artist || image?.license) imageCredits[id] = [image.artist, 'Wikimedia Commons', image.license].filter(Boolean).join(' · ');
    });
    return {artifacts, products, credits:imageCredits, imageSources};
  }
  const detailUrl = id => `${pageLink('details.html')}?id=${encodeURIComponent(id)}`;
  function card(item, credits = {}) {
    const name = esc(item.name);
    const image = `${root}/images/${encodeURIComponent(item.id)}.jpg`;
    const creditText = credits[item.id] || item.imageCredit;
    const credit = creditText ? `<small class="credit">صورة: ${esc(creditText)}</small>` : '<small class="credit" hidden></small>';
    return `<article class="artifact-card">
      <a class="card-link" href="${detailUrl(item.id)}" aria-label="تفاصيل ${name}">
        <div class="thumb"><img loading="lazy" src="${image}" alt="${name}" onerror="EgyptSite.recoverImage(this)">${credit}</div>
        <div class="artifact-body"><span class="chip">${esc(periodNames[item.period] || 'موقع أثري')}</span><h3>${name}</h3><p>${esc(item.institution || '')}${item.country ? `، ${esc(item.country)}` : ''}</p><p>مكان الاكتشاف: ${esc(item.foundAt || 'غير محدد')}</p></div>
      </a><a class="btn" href="${detailUrl(item.id)}">معرفة المزيد</a>
    </article>`;
  }
  const imageCache = new Map();
  const imageRequests = new Map();
  async function findCommonsImage(name) {
    const params = new URLSearchParams({action:'query',generator:'search',gsrnamespace:'6',gsrsearch:`${name} Egypt`,gsrlimit:'1',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'800',format:'json',origin:'*'});
    const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`);
    if (!response.ok) return null;
    const result = await response.json();
    const file = Object.values(result.query?.pages || {}).find(page => page.imageinfo?.[0]?.thumburl);
    if (!file) return null;
    const info = file.imageinfo[0];
    const metadata = info.extmetadata || {};
    const text = document.createElement('div');
    text.innerHTML = metadata.Artist?.value || metadata.Credit?.value || '';
    const licenseText = document.createElement('div');
    licenseText.innerHTML = metadata.LicenseShortName?.value || '';
    return {url:info.thumburl,credit:text.textContent.trim(),page:safeExternal(info.descriptionurl),license:licenseText.textContent.trim(),licenseUrl:safeExternal(metadata.LicenseUrl?.value)};
  }
  async function recoverImage(img) {
    if (img.dataset.recovered) { img.hidden = true; return; }
    img.dataset.recovered = 'true';
    const name = img.alt || '';
    try {
      if (!imageRequests.has(name)) imageRequests.set(name, findCommonsImage(name).then(image => {imageCache.set(name,image);return image;}).catch(() => null));
      const image = imageCache.has(name) ? imageCache.get(name) : await imageRequests.get(name);
      imageRequests.delete(name);
      if (!image?.url || !img.isConnected) { img.hidden = true; return; }
      img.onerror = () => { img.hidden = true; };
      img.src = image.url;
      const credit = img.parentElement?.querySelector('.credit');
      if (credit && image.credit) {
        credit.hidden = false;
        const artist = image.credit ? `${esc(image.credit)} · ` : '';
        const source = image.page ? `<a href="${esc(image.page)}" target="_blank" rel="noopener">المصدر</a>` : 'Wikimedia Commons';
        const license = image.license && image.licenseUrl ? ` · <a href="${esc(image.licenseUrl)}" target="_blank" rel="noopener">${esc(image.license)}</a>` : '';
        credit.innerHTML = `الصورة: ${artist}${source}${license}`;
      }
    } catch { img.hidden = true; }
  }
  window.EgyptSite = {root, periods, periodNames, esc, safeExternal, loadData, card, detailUrl, pageLink, recoverImage};
})();



