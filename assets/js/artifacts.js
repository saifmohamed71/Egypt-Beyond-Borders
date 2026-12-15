document.addEventListener('DOMContentLoaded', async () => {
  const host = document.getElementById('artifacts-list');
  const search = document.getElementById('search');
  const period = document.getElementById('period');
  const country = document.getElementById('country');
  const count = document.getElementById('result-count');
  const more = document.getElementById('more-btn');
  const pageSize = 24;
  let artifacts = [], credits = {}, shown = pageSize;
  const params = new URLSearchParams(location.search);
  try {
    ({artifacts,credits} = await EgyptSite.loadData());
    EgyptSite.periods.forEach(item => period.add(new Option(item.name,item.key)));
    [...new Set(artifacts.map(item => item.country).filter(Boolean))].sort((a,b) => a.localeCompare(b,'ar')).forEach(item => country.add(new Option(item,item)));
    period.value = params.get('period') || '';
    function render() {
      const q = search.value.trim().toLocaleLowerCase('ar');
      const results = artifacts.filter(item => (!period.value || item.period === period.value) && (!country.value || item.country === country.value) && (!q || [item.name,item.institution,item.foundAt,item.country].filter(Boolean).join(' ').toLocaleLowerCase('ar').includes(q)));
      count.textContent = `عرض ${Math.min(shown,results.length)} من ${results.length} نتيجة`;
      host.innerHTML = results.slice(0,shown).map(item => EgyptSite.card(item,credits)).join('') || '<p class="empty-state">لا توجد نتائج مطابقة. جرّبي تغيير كلمات البحث أو التصفية.</p>';
      more.hidden = shown >= results.length;
    }
    [search,period,country].forEach(control => control.addEventListener(control === search ? 'input' : 'change', () => {shown = pageSize;render();}));
    document.getElementById('clear-filters').addEventListener('click', () => {search.value='';period.value='';country.value='';shown=pageSize;render();});
    more.addEventListener('click', () => {shown += pageSize;render();});
    render();
  } catch {
    host.innerHTML = '<p class="empty-state">تعذّر تحميل القطع. يتطلب عرض الموقع تشغيل خادم محلي مثل Live Server.</p>';
  }
});

