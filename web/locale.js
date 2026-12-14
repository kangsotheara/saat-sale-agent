// Keep the market codes and local-first language order in sync with SAAT Business.
export const localeName={VN:'vi',KH:'km',LA:'lo'}
const labels={
 vi:['Quốc gia','Ngôn ngữ','Việt Nam','Campuchia','Lào'],
 km:['ប្រទេស','ភាសា','វៀតណាម','កម្ពុជា','ឡាវ'],
 lo:['ປະເທດ','ພາສາ','ຫວຽດນາມ','ກຳປູເຈຍ','ລາວ'],
 en:['Country','Language','Vietnam','Cambodia','Laos']
}
const markets=Object.keys(localeName)
export const languagesForMarket=k=>[localeName[k],'en']
export const languageForMarket=(k,lang)=>languagesForMarket(k).includes(lang)?lang:localeName[k]
export const countryName=(k,lang)=>labels[lang][2+markets.indexOf(k)]
export const productLanguage=lang=>({en:0,km:1,vi:2,lo:3})[lang]
export function initialLocale(params,storedMarket,readLanguage){
 const requested=params.get('market')?.toUpperCase()
 const market=[requested,storedMarket].find(k=>markets.includes(k))||'VN'
 const lang=languageForMarket(market,params.get('lang')??readLanguage(market))
 return {market,lang}
}
export function localeControls(k,lang,localName,prefix=''){
 const [country,language]=labels[lang]
 const select=(id,label,values,chosen,display)=>`<label>${label}<select id="${prefix+id}">${values.map(v=>`<option value="${v}"${v===chosen?' selected':''}>${display(v)}</option>`).join('')}</select></label>`
 return `<div class="localeControls">${select('country',country,markets,k,v=>countryName(v,lang))}${select('language',language,languagesForMarket(k),lang,v=>v==='en'?'English':localName)}</div>`
}
