/* Funding discovery UI. Filters the supplied snapshot only; no live service or eligibility matching. */
(() => {
  'use strict';
  const definitions = [
    ['all', 'All routes'], ['grants', 'Grants'], ['loans', 'Loans'],
    ['investment', 'Investment'], ['conservation', 'Conservation'],
  ];
  const matchesFamily = (row, family) => {
    if (family === 'all') return true;
    const route = row[2].toLowerCase();
    return family === 'grants' ? route.includes('grant')
      : family === 'loans' ? route.includes('loan')
      : family === 'investment' ? route.includes('investment')
      : family === 'conservation' ? route.includes('conservation') : false;
  };
  const selectRecords = (records, {family = 'all', query = '', type = '', timing = ''} = {}) =>
    window.NHAResources.fundingRecords(records, {query, type, timing}).filter(row => matchesFamily(row, family));
  const routeFamilies = records => definitions.map(([key, label]) => ({key, label, count: selectRecords(records, {family: key}).length}));

  function mount(container, records, helpers) {
    const {esc, a, modal} = helpers;
    if (!container || typeof esc !== 'function' || typeof a !== 'function' || typeof modal !== 'function' || !window.NHAResources) {
      throw Error('The funding hub requires its container, shared presentation helpers and resource filters.');
    }
    const source = window.NHAResources.fundingRecords(records);
    const families = routeFamilies(source);
    const state = {family: 'all', query: '', type: '', timing: ''};
    const options = (values, first) => `<option value="">${esc(first)}</option>${values.map(value => `<option value="${esc(value)}">${esc(value)}</option>`).join('')}`;
    const timings = window.NHAResources.fundingTimingOptions(source);
    container.innerHTML = `<div class="funding-ui">
      <section class="funding-ui-intro"><div class="funding-ui-wrap">
        <span class="funding-ui-eyebrow">Industry resources / Funding</span>
        <h1>Funding opportunities</h1>
        <p>Explore grants, loans, investment and conservation support. Start with your project, then check the program’s route and agency guidance.</p>
        <div class="funding-ui-snapshot"><span>December 15, 2026 snapshot</span><span>${source.length} funding programs</span></div>
      </div></section>
      <section class="funding-ui-workspace"><div class="funding-ui-wrap">
        <div class="funding-ui-section-heading"><div><span class="funding-ui-eyebrow">Find a route to explore</span><h2>Grant Matrix</h2></div><p>A listing is a research lead. It does not confirm eligibility, an award or current availability.</p></div>
        <div class="funding-ui-route-tabs" role="group" aria-label="Funding route families">${families.map(({key, label, count}) => `<button type="button" data-funding-family="${key}" aria-pressed="${key === 'all'}">${esc(label)}<span>${count}</span></button>`).join('')}</div>
        <p class="funding-ui-overlap">Route counts can overlap: a loan / grant program appears under both Grants and Loans.</p>
        <div class="funding-ui-filters">
          <label class="funding-ui-search">Search by project or program<input id="funding-ui-query" type="search" placeholder="Water, equipment, soil, energy…" maxlength="180" autocomplete="off"></label>
          <label>Funding type<select id="funding-ui-type"></select></label>
          <label>Deadline or timing<select id="funding-ui-timing">${options(timings, 'All timing')}</select></label>
          <button type="button" id="funding-ui-reset">Reset filters</button>
        </div>
        <div class="funding-ui-results-heading"><p id="funding-ui-count" role="status" aria-live="polite" aria-atomic="true"></p><span>Based on the December 2026 bulletin.</span></div>
        <div id="funding-ui-results" class="funding-ui-results"></div>
        <aside class="funding-ui-archive" aria-label="Original funding source documents"><div><span class="funding-ui-eyebrow">Supporting documents</span><h2>Keep the sources close.</h2><p>The original bulletin and workbook provide the archived reference edition. Filters above do not change those downloads.</p></div><div class="funding-ui-archive-links">${a('Monthly bulletin · PDF ↗', 'assets/bulletin.pdf')}${a('Original grant matrix · XLSX ↓', 'assets/matrix.xlsx')}${a('Banking & capital ↗', '#finance')}</div></aside>
        <p class="funding-ui-footnote">Confirm dates, applicant requirements, eligible expenses and terms directly with the relevant agency or lender. Program descriptions include potential uses and limitations.</p>
      </div></section>
    </div>`;
    const find = name => container.querySelector('#funding-ui-' + name);
    const controls = {query: find('query'), type: find('type'), timing: find('timing')};
    const results = find('results');
    const familyButtons = [...container.querySelectorAll('[data-funding-family]')];
    const setTypes = () => {
      const types = [...new Set(selectRecords(source, {family: state.family}).map(row => row[2]))].sort();
      controls.type.innerHTML = options(types, 'All funding routes');
      controls.type.value = state.type;
    };
    function render() {
      const selected = selectRecords(source, state);
      const active = families.find(item => item.key === state.family);
      const context = [state.family === 'all' ? '' : active.label, state.type, state.timing, state.query.trim() ? `Search: “${state.query.trim()}”` : ''].filter(Boolean);
      find('count').textContent = `${selected.length} ${selected.length === 1 ? 'program' : 'programs'}${context.length ? ' · ' + context.join(' · ') : ''}`;
      familyButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.fundingFamily === state.family)));
      results.innerHTML = selected.length ? selected.map(row => {
        const index = source.indexOf(row);
        const host = new URL(row[4]).hostname.replace(/^www\./, '');
        return `<article class="funding-ui-program"><div class="funding-ui-program-body"><div class="funding-ui-program-meta"><span class="funding-ui-route-tag">${esc(row[2])}</span><span>Timing: ${esc(row[1])}</span></div><h3><button type="button" data-funding-details="${index}">${esc(row[0])}</button></h3><p>${esc(row[3])}</p></div><div class="funding-ui-program-actions"><button type="button" data-funding-details="${index}">Program details <span aria-hidden="true">↗</span></button>${a('Agency guidance ↗', row[4])}<small>${esc(host)}</small></div></article>`;
      }).join('') : '<div class="funding-ui-empty"><h3>No programs match these filters.</h3><p>Try a broader project term, another route or all timing. Reset filters to return to the complete snapshot.</p><button type="button" data-funding-reset>Show all programs</button></div>';
    }
    function reset() {
      Object.assign(state, {family: 'all', query: '', type: '', timing: ''});
      controls.query.value = controls.timing.value = '';
      setTypes(); render();
    }
    familyButtons.forEach(button => button.addEventListener('click', () => {
      state.family = button.dataset.fundingFamily;
      state.type = '';
      setTypes(); render();
    }));
    controls.query.addEventListener('input', () => { state.query = controls.query.value; render(); });
    controls.type.addEventListener('change', () => { state.type = controls.type.value; render(); });
    controls.timing.addEventListener('change', () => { state.timing = controls.timing.value; render(); });
    find('reset').addEventListener('click', reset);
    results.addEventListener('click', event => {
      const resetButton = event.target.closest('[data-funding-reset]');
      if (resetButton && results.contains(resetButton)) { reset(); controls.query.focus(); return; }
      const button = event.target.closest('[data-funding-details]');
      if (!button || !results.contains(button)) return;
      const row = source[Number(button.dataset.fundingDetails)];
      if (!row) return;
      modal(`<span class="eyebrow">${esc(row[2])} / ${esc(row[1])}</span><h2>${esc(row[0])}</h2><p>${esc(row[3])}</p><div class="actions">${a('Agency guidance ↗', row[4])}</div><p class="small">December 15, 2026 snapshot. Confirm current terms and eligibility directly with the source.</p>`);
    });
    setTypes(); render();
    return Object.freeze({reset, getState: () => ({...state}), getResults: () => selectRecords(source, state)});
  }
  window.NHAFundingUI = Object.freeze({mount, selectRecords, routeFamilies});
})();
