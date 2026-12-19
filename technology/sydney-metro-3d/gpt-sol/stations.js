// Official station names/order: https://www.sydneymetro.info/text-version-interactive-map
// Approximate coordinates for a schematic model, not surveyed alignment.
export const stations = [
 ['Tallawong',-33.6919,150.9064,'elevated'],
 ['Rouse Hill',-33.6913,150.9245,'elevated'],
 ['Kellyville',-33.7138,150.9353,'elevated'],
 ['Bella Vista',-33.7313,150.9444,'surface'],
 ['Norwest',-33.7333,150.9639,'underground'],
 ['Hills Showground',-33.7277,150.9872,'underground'],
 ['Castle Hill',-33.7310,151.0045,'underground'],
 ['Cherrybrook',-33.7364,151.0319,'underground'],
 ['Epping',-33.7724,151.0824,'underground'],
 ['Macquarie University',-33.7753,151.1184,'underground'],
 ['Macquarie Park',-33.7811,151.1285,'underground'],
 ['North Ryde',-33.7945,151.1378,'underground'],
 ['Chatswood',-33.7969,151.1807,'surface'],
 ['Crows Nest',-33.8241,151.2016,'underground'],
 ['Victoria Cross',-33.8377,151.2072,'underground'],
 ['Barangaroo',-33.8585,151.2025,'underground'],
 ['Martin Place',-33.8673,151.2117,'underground'],
 ['Gadigal',-33.8730,151.2089,'underground'],
 ['Central',-33.8833,151.2061,'underground'],
 ['Waterloo',-33.8969,151.2015,'underground'],
 ['Sydenham',-33.9149,151.1662,'surface'],
 ['Marrickville',-33.9142,151.1543,'surface'],
 ['Dulwich Hill',-33.9171,151.1409,'surface'],
 ['Hurlstone Park',-33.9090,151.1298,'surface'],
 ['Canterbury',-33.9110,151.1185,'surface'],
 ['Campsie',-33.9105,151.1041,'surface'],
 ['Belmore',-33.9174,151.0883,'surface'],
 ['Lakemba',-33.9192,151.0758,'surface'],
 ['Wiley Park',-33.9233,151.0671,'surface'],
 ['Punchbowl',-33.9255,151.0561,'surface'],
 ['Bankstown',-33.9173,151.0332,'surface']
].map(([name,lat,lon,kind],i)=>({name,lat,lon,kind,extension:i>20,interchange:[8,12,16,18,20,22,30].includes(i)}));
export const stages=[
 {id:'opening',label:'車門開啟',duration:1.5,note:'列車停穩，車門與月台門同步開啟'},
 {id:'alighting',label:'乘客下車',duration:4,note:'先下後上 · 請讓下車乘客先行'},
 {id:'boarding',label:'乘客上車',duration:5,note:'乘客依序上車，請勿阻擋車門'},
 {id:'closing',label:'車門關閉',duration:1.5,note:'乘客已完成上下車，列車準備出發'},
 {id:'travel',label:'列車行駛中',duration:9,note:'示意時間加速 · 正在前往下一站'}
];
