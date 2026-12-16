// Shared resource filtering and validation. No storage, network calls, or DOM mutations.
(() => {
  'use strict';
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const sourceURL = value => {
    if (typeof value !== 'string' || !value.trim()) return false;
    try {
      const url = new URL(value);
      return ['http:','https:'].includes(url.protocol) && !!url.hostname;
    } catch { return false; }
  };
  const daysInMonth = (year, month) => [31,year%4===0&&(year%100!==0||year%400===0)?29:28,31,30,31,30,31,31,30,31,30,31][month-1];
  const eventDate = value => {
    if (typeof value !== 'string' || !/^\d{4}$/.test(value)) return false;
    const month = Number(value.slice(0,2)), day = Number(value.slice(2));
    return month>=1 && month<=12 && day>=1 && day<=daysInMonth(2027,month);
  };
  const stringRow = (row, length) => Array.isArray(row) && row.length===length && row.every(value=>typeof value==='string');
  const eventRow = row => stringRow(row,12) && eventDate(row[0]) && eventDate(row[1]) && row[0]<=row[1] && sourceURL(row[8]) && (!row[10] || sourceURL(row[10]));
  const fundingRow = row => stringRow(row,5) && sourceURL(row[4]);
  const validRecords = (value,kind) => {
    const validator = kind==='events'||kind==='event' ? eventRow : kind==='funding'||kind==='grants'||kind==='grant' ? fundingRow : null;
    return !!validator && Array.isArray(value) && value.every(validator);
  };
  const parseTiming = timing => {
    if (typeof timing!=='string') return null;
    const match = timing.match(/\b(JAN(?:UARY)?|FEB(?:RUARY)?|MAR(?:CH)?|APR(?:IL)?|MAY|JUN(?:E)?|JUL(?:Y)?|AUG(?:UST)?|SEP(?:T(?:EMBER)?)?|OCT(?:OBER)?|NOV(?:EMBER)?|DEC(?:EMBER)?)\.?\s+(?:(\d{1,2})(?:st|nd|rd|th)?(?:,\s*|\s+))?(\d{4})\b/i);
    if (!match) return null;
    const month = months.findIndex(value=>value.slice(0,3).toUpperCase()===match[1].slice(0,3).toUpperCase());
    const year = Number(match[3]);
    if (month<0 || year<1 || (match[2] && (Number(match[2])<1 || Number(match[2])>daysInMonth(year,month+1)))) return null;
    return {month,year,label:months[month]+' '+year};
  };
  const fundingTimingLabel = timing => parseTiming(timing)?.label || 'Other timing';
  const fundingTimingOptions = records => {
    const choices = new Map();
    for (const row of Array.isArray(records)?records:[]) {
      if (!fundingRow(row)) continue;
      const timing = parseTiming(row[1]);
      if (timing) choices.set(timing.label,timing);
    }
    return [...choices.values()].sort((a,b)=>a.year-b.year || a.month-b.month).map(value=>value.label).concat('Other timing');
  };
  const countries = Object.freeze({
    'united states': ['United States','US'],
    malaysia: ['Malaysia','MY'],
    germany: ['Germany','DE'],
    france: ['France','FR'],
    argentina: ['Argentina','AR'],
    japan: ['Japan','JP'],
    brazil: ['Brazil','BR'],
    'united kingdom': ['United Kingdom','GB'],
  });
  const countryInfo = (country,state='') => {
    // A state is deliberately not used to infer a country or manufacture a flag.
    const name = typeof country==='string' ? country.trim() : '';
    const key = name.toLowerCase();
    const known = Object.hasOwn(countries,key) ? countries[key] : null;
    if (!known) return {name,code:'',flag:''};
    const [canonical,code] = known;
    return {name:canonical,code,flag:String.fromCodePoint(...Array.from(code,letter=>127397+letter.charCodeAt(0)))};
  };
  const topics = value => typeof value==='string' ? value.split(',').map(topic=>topic.trim()).filter(Boolean) : [];
  const eventCategories = records => [...new Set((Array.isArray(records)?records:[]).filter(eventRow).flatMap(row=>topics(row[6])))].sort();
  const matches = (row,query) => row.join(' ').toLowerCase().includes(String(query??'').toLowerCase().trim());
  const eventRecords = (records,{region=0,month=0,place='',kind='',format='',category='',query=''}={}) => {
    if (!Array.isArray(records) || !Number.isInteger(region) || region<0 || region>2 || !Number.isInteger(month) || month<0 || month>12) return [];
    return records.filter(row=>eventRow(row) &&
      (!region || (region===1)===!!row[4]) &&
      (!month || (Number(row[0].slice(0,2))<=month && Number(row[1].slice(0,2))>=month)) &&
      (!place || place===(row[4]||row[5])) &&
      (!kind || kind===row[9]) &&
      (!category || topics(row[6]).includes(category)) &&
      (!format || row[11].split(',').map(value=>value.trim()).includes(format)) &&
      matches(row,query));
  };
  const fundingRecords = (records,{query='',type='',timing=''}={}) =>
    (Array.isArray(records)?records:[]).filter(row=>fundingRow(row) && matches(row,query) && (!type || type===row[2]) && (!timing || timing===fundingTimingLabel(row[1])));
  window.NHAResources = Object.freeze({validRecords,fundingTimingOptions,fundingTimingLabel,eventRecords,fundingRecords,countryInfo,eventCategories});
})();
