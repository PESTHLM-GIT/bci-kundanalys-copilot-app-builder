
// ── State ──────────────────────────────────────────────────────────────────
let G={
  rawRows:[],analysis:[],allYears:[],allMonths:[],
  currentLoc:'Totalt',currentView:'dashboard',
  currentEntity:'ALL',hasEntityData:false,currentDivision:'ALL',
  statusFilter:'ALL',sizeFilter:'ALL',searchQuery:'',
  sortCol:'Int_2025',sortDir:-1,
  charts:{},filename:'',
  yr1:2025,yr2:2026,mo1:null,mo2:null,
  p1label:'2025',p2label:'2026',
  granularity:'year',
  dashTopN:10,
  // Trend state
  trendDim:'segment',
  trendSelections:[],
  trendTimeAxis:'year',
  // Custom segment mappings {custName: segmentName}
  customSegMap:{},
  segmapSearch:'',
  segmapFilter:'all',
  customGroupMap:{},
  groupmapSearch:'',
  groupmapFilter:'all',
  // Group mappings {custName: groupName}
  groupMap:{},
};

const SEGMENT_CLASSES={'Industri & Tillverkning':'seg-industri','Transport & Logistik':'seg-transport','Livsmedel & Dryck':'seg-livsmedel','Mode & Textil':'seg-mode','Emballage & Förpackning':'seg-emballage','Möbel & Inredning':'seg-mobel','Hälsa & Medicin':'seg-halsa','Bygg & Konstruktion':'seg-bygg','Energi':'seg-energi','Handel & Detaljhandel':'seg-handel','Trädgård & Utomhus':'seg-tradgard','Övrigt':'seg-ovrigt'};
const STATUS_COLORS={UP:'#1B5E35',DOWN:'#C0392B',NEW:'#1565C0',LOST:'#D97706',STABLE:'#6B7A6E'};
const SEG_CHART_COLORS=['#1B5E35','#C0392B','#1565C0','#D97706','#6B7A6E','#8A6000','#006064','#6A0080','#E65100','#33691E','#4E342E','#2E7D32'];
const TREND_COLORS=['#1B5E35','#1565C0','#C0392B','#D97706','#6A0080','#006064','#E65100','#33691E'];

const SEG_MAP={'Industri & Tillverkning':['AXELENT','TETRA PAK','TETRAPAK','XYLEM','ALLEIMA','OVAKO','UDDEHOLM','HÖGANÄS','TRELLEBORG','SWEP','EPIROC','ATLAS COPCO','ALFA LAVAL','BIRGMA','LINDE GAS','HYDAL','FERROGLOBE','POLYKEMI','ELKEM','AUTOSTORE','ALIMAK','GUNNEBO','ELECTROLUX PROFESSIONAL','ELECTROLUX LOGISTICS','HUSQVARNA','HITACHI ENERGY','ABB ELECTRIFICATION','ABB ROBOTICS','ABB AB','ABB AS','MIELE','DUNLOP HIFLEX','HYDRO ALUMINIUM','VOESTALPINE','HELLBERG SAFETY','KRISAS','TJB FÖRSÄLJNING','AHLSELL','ELON GROUP','DIERA'],'Transport & Logistik':['BRING CARGO','BRING FREIGHT','BRING INTERMODAL','BRING HOME','BRING E-COMMERCE','BRING NO INCOME','NTG ROAD','FREJA','NTEX','COLLICARE','BLUE WATER SHIP','TT-LINE','DACHSER','SCHENKER','GEODIS','DSV ROAD','DSV CONTRACT','DSV LEAD','POSTNORD','KUEHNE + NAGEL','HELLMANN','RABEN','BANE NOR','UAB FERRY','BIANCHI E C. TRASPORTI','SKANLOG','SCANDINAVIAN SHIPPING'],'Livsmedel & Dryck':['FJORD & FJELLMAT','HVAL SJOKOLADE','KELSEN GROUP','BARRY CALLEBAUT','CARLSBERG','HANSA BORG','DOGMAN','ALMONDY','BUBS GODIS','ORKLA SNACKS','MAARUD','VIVINO','ORKLA','CLOETTA'],'Hälsa & Medicin':['COLOPLAST','LAERDAL MEDICAL','WELLSPECT','VWR INTERNATIONAL','JACOBSEN DENTAL','KAVO DENTAL','SAFEGUARD MEDICAL','TEPE','NOLATO','GETINGE','ARJO'],'Möbel & Inredning':['EFG EUROPEAN FURNITURE','LAMMHULTS MÖBEL','ABSTRACTA','ROWICO','GERDMANS INREDNING','RAGNARS INREDNING','BQ FORM','NOBIA','CONFORM COLLECTION','MACRO DESIGN AB','ROFA DESIGN'],'Bygg & Konstruktion':['ISOPARTNER','PAROC','ROCKWOOL','VEIDEKKE','SKANSKA','NCC','FINNFOAM','SAINT-GOBAIN ECOPHON'],'Energi':['NIBE AB','NIBE INDUSTRIER','DRIV ENERGI','EQUINOR','CORVUS ENERGY','SAFT AKTIEBOLAG','GARO'],'Mode & Textil':['ACTIVE BRANDS','BERGANS FRITID','NUDIE JEANS','CASALL SPORT','STORMBERG','PIERCE AB','WELLA INTERNATIONAL','CUTRIN','HAIR COLLECTION'],'Emballage & Förpackning':['NEFAB','CYKLOP','FROMM SVERIGE','PACKOPLOCK','GLOMMA PAPP','AKTIEBOLAGET TINGSTAD','SWESTRAP'],'Handel & Detaljhandel':['XXL SPORT','XXL EUROPE','XXL GROSSIST','STADIUM','BAUHAUS','AJ PRODUKTER','TOOLS AS'],'Trädgård & Utomhus':['WILLAB GARDEN','GARDENA','AL-KO','HAGS ANEBY']};

// ── Group / koncern mapping ──────────────────────────────────────────────
// Maps partial customer name → koncern display name
const GROUP_MAP=[
  // ── Industri & Tillverkning ──────────────────────────────────────────────
  // ABB-koncernen
  {match:['ABB ELECTRIFICATION','ABB ROBOTICS','ABB AB','ABB AS','ABB LTD','ABB SCHWEIZ','ABB ASEA'],group:'ABB-koncernen'},
  // Alfa Laval
  {match:['ALFA LAVAL'],group:'Alfa Laval'},
  // Atlas Copco (inkl. Epiroc som är utbruten)
  {match:['ATLAS COPCO'],group:'Atlas Copco'},
  {match:['EPIROC'],group:'Epiroc'},
  // Axelent-koncernen
  {match:['AXELENT'],group:'Axelent-koncernen'},
  // Electrolux
  {match:['ELECTROLUX PROFESSIONAL','ELECTROLUX LOGISTICS','ELECTROLUX'],group:'Electrolux-koncernen'},
  // Hitachi Energy
  {match:['HITACHI ENERGY'],group:'Hitachi Energy'},
  // Husqvarna-koncernen (inkl. Gardena, Diamant Boart)
  {match:['HUSQVARNA','GARDENA','DIAMANT BOART'],group:'Husqvarna-koncernen'},
  // Xylem
  {match:['XYLEM'],group:'Xylem'},
  // Trelleborg
  {match:['TRELLEBORG'],group:'Trelleborg'},
  // Höganäs
  {match:['HÖGANÄS'],group:'Höganäs'},
  // Alleima (utbruten från Sandvik)
  {match:['ALLEIMA','SANDVIK'],group:'Sandvik/Alleima-koncernen'},
  // Ovako (Nippon Steel)
  {match:['OVAKO'],group:'Ovako'},
  // Uddeholm (Voestalpine)
  {match:['UDDEHOLM','VOESTALPINE'],group:'Voestalpine/Uddeholm'},
  // Gunnebo
  {match:['GUNNEBO'],group:'Gunnebo'},
  // Alimak
  {match:['ALIMAK'],group:'Alimak'},
  // Autostore
  {match:['AUTOSTORE'],group:'AutoStore'},
  // SWEP (Dover Corporation)
  {match:['SWEP'],group:'SWEP'},
  // Linde Gas
  {match:['LINDE GAS','LINDE AG'],group:'Linde-koncernen'},
  // Hydro Aluminium
  {match:['HYDRO ALUMINIUM','HYDRO AS'],group:'Hydro-koncernen'},
  // Ferroglobe
  {match:['FERROGLOBE'],group:'Ferroglobe'},
  // Elkem
  {match:['ELKEM'],group:'Elkem'},
  // Polykemi
  {match:['POLYKEMI'],group:'Polykemi'},
  // Miele
  {match:['MIELE'],group:'Miele'},
  // Hellberg Safety
  {match:['HELLBERG SAFETY','HELLBERG'],group:'Hellberg'},
  // Tetra Pak
  {match:['TETRA PAK','TETRAPAK'],group:'Tetra Pak'},
  // Ahlsell
  {match:['AHLSELL'],group:'Ahlsell'},
  // Elon Group
  {match:['ELON GROUP','ELON'],group:'Elon Group'},
  // Dunlop Hiflex
  {match:['DUNLOP HIFLEX'],group:'Dunlop Hiflex'},
  // Birgma / Krisas / TJB (små industribolag – behåll separata om ej fler entiteter)
  {match:['BIRGMA'],group:'Birgma'},
  {match:['KRISAS'],group:'Krisas'},
  {match:['TJB FÖRSÄLJNING'],group:'TJB Försäljning'},
  {match:['DIERA'],group:'Diera'},

  // ── Transport & Logistik ─────────────────────────────────────────────────
  // Bring
  {match:['BRING CARGO','BRING FREIGHT','BRING INTERMODAL','BRING HOME','BRING E-COMMERCE','BRING NO INCOME','BRING DIALOG','BRING SUPPLY CHAIN','BRING EXPRESS'],group:'Bring-koncernen'},
  // DSV
  {match:['DSV ROAD','DSV CONTRACT','DSV LEAD','DSV AIR','DSV SOLUTION','DSV'],group:'DSV-koncernen'},
  // DB Schenker
  {match:['DB SCHENKER','SCHENKER'],group:'DB Schenker'},
  // Kuehne+Nagel
  {match:['KUEHNE + NAGEL','KUEHNE+NAGEL','KÜHNE+NAGEL','KÜHNE + NAGEL'],group:'Kuehne+Nagel'},
  // NTG
  {match:['NTG ROAD','NTG NORDIC','NTG AIR','NTG SEA','NTG'],group:'NTG-koncernen'},
  // Geodis (SNCF)
  {match:['GEODIS'],group:'Geodis'},
  // Dachser
  {match:['DACHSER'],group:'Dachser'},
  // Freja Transport
  {match:['FREJA'],group:'Freja Transport'},
  // NTEX
  {match:['NTEX'],group:'NTEX'},
  // Collicare
  {match:['COLLICARE'],group:'Collicare'},
  // PostNord
  {match:['POSTNORD'],group:'PostNord'},
  // Hellmann
  {match:['HELLMANN'],group:'Hellmann'},
  // Raben
  {match:['RABEN'],group:'Raben Group'},
  // Skanlog
  {match:['SKANLOG'],group:'Skanlog'},
  // Blue Water
  {match:['BLUE WATER'],group:'Blue Water Shipping'},
  // TT-Line
  {match:['TT-LINE'],group:'TT-Line'},
  // Bane NOR
  {match:['BANE NOR'],group:'Bane NOR'},

  // ── Livsmedel & Dryck ────────────────────────────────────────────────────
  // Orkla (norsk konglomerat med många varumärken)
  {match:['ORKLA SNACKS','ORKLA FOODS','ORKLA CARE','ORKLA CONFECTIONERY','ORKLA'],group:'Orkla-koncernen'},
  // Carlsberg
  {match:['CARLSBERG','HANSA BORG'],group:'Carlsberg-koncernen'},
  // Barry Callebaut
  {match:['BARRY CALLEBAUT'],group:'Barry Callebaut'},
  // Kelsen Group (Nestlé)
  {match:['KELSEN GROUP','KELSEN'],group:'Kelsen Group'},
  // Cloetta
  {match:['CLOETTA'],group:'Cloetta'},
  // Bubs Godis
  {match:['BUBS GODIS','BUBS'],group:'Bubs'},
  // Dogman
  {match:['DOGMAN'],group:'Dogman'},
  // Almondy
  {match:['ALMONDY'],group:'Almondy'},
  // Maarud
  {match:['MAARUD'],group:'Maarud'},
  // Vivino
  {match:['VIVINO'],group:'Vivino'},
  // Fjord & Fjellmat
  {match:['FJORD & FJELLMAT'],group:'Fjord & Fjellmat'},
  // Hval Sjokolade
  {match:['HVAL SJOKOLADE','HVAL'],group:'Hval Sjokolade'},

  // ── Energi ───────────────────────────────────────────────────────────────
  // NIBE
  {match:['NIBE AB','NIBE INDUSTRIER','NIBE'],group:'NIBE-koncernen'},
  // Equinor
  {match:['EQUINOR'],group:'Equinor'},
  // Corvus Energy
  {match:['CORVUS ENERGY','CORVUS'],group:'Corvus Energy'},
  // SAFT
  {match:['SAFT AKTIEBOLAG','SAFT'],group:'SAFT'},
  // Garo
  {match:['GARO'],group:'Garo'},
  // Driv Energi
  {match:['DRIV ENERGI'],group:'Driv Energi'},

  // ── Hälsa & Medicin ──────────────────────────────────────────────────────
  // Coloplast
  {match:['COLOPLAST'],group:'Coloplast'},
  // Getinge
  {match:['GETINGE'],group:'Getinge'},
  // Arjo (utbruten från Getinge)
  {match:['ARJO'],group:'Arjo'},
  // Nolato
  {match:['NOLATO'],group:'Nolato'},
  // Laerdal
  {match:['LAERDAL MEDICAL','LAERDAL'],group:'Laerdal Medical'},
  // Wellspect (Dentsply Sirona)
  {match:['WELLSPECT'],group:'Wellspect'},
  // VWR / Avantor
  {match:['VWR INTERNATIONAL','VWR'],group:'VWR/Avantor'},
  // Kavo Dental
  {match:['KAVO DENTAL','KAVO'],group:'KaVo Kerr'},
  // Jacobsen Dental
  {match:['JACOBSEN DENTAL'],group:'Jacobsen Dental'},
  // TePe
  {match:['TEPE'],group:'TePe'},
  // Safeguard Medical
  {match:['SAFEGUARD MEDICAL'],group:'Safeguard Medical'},

  // ── Möbel & Inredning ────────────────────────────────────────────────────
  // Nobia (Htmarkt, Marbodal, Myresjökök m.fl.)
  {match:['NOBIA'],group:'Nobia-koncernen'},
  // EFG European Furniture
  {match:['EFG EUROPEAN FURNITURE','EFG'],group:'EFG-koncernen'},
  // Lammhults (inkl. Abstracta)
  {match:['LAMMHULTS MÖBEL','LAMMHULTS','ABSTRACTA'],group:'Lammhults-koncernen'},
  // Rowico
  {match:['ROWICO'],group:'Rowico'},
  // Gerdmans
  {match:['GERDMANS INREDNING','GERDMANS'],group:'Gerdmans'},
  // BQ Form
  {match:['BQ FORM'],group:'BQ Form'},
  // Conform Collection
  {match:['CONFORM COLLECTION'],group:'Conform Collection'},
  // Macro Design
  {match:['MACRO DESIGN AB','MACRO DESIGN'],group:'Macro Design'},
  // Rofa Design
  {match:['ROFA DESIGN'],group:'Rofa Design'},
  // Ragnars Inredning
  {match:['RAGNARS INREDNING'],group:'Ragnars Inredning'},

  // ── Bygg & Konstruktion ──────────────────────────────────────────────────
  // Saint-Gobain (Ecophon, Isover, Gyproc m.fl.)
  {match:['SAINT-GOBAIN ECOPHON','SAINT-GOBAIN','ECOPHON'],group:'Saint-Gobain-koncernen'},
  // Rockwool
  {match:['ROCKWOOL'],group:'Rockwool'},
  // Paroc (Owens Corning)
  {match:['PAROC'],group:'Paroc'},
  // Isopartner
  {match:['ISOPARTNER'],group:'Isopartner'},
  // Finnfoam
  {match:['FINNFOAM'],group:'Finnfoam'},
  // Skanska
  {match:['SKANSKA'],group:'Skanska'},
  // NCC
  {match:['NCC'],group:'NCC'},
  // Veidekke
  {match:['VEIDEKKE'],group:'Veidekke'},

  // ── Emballage & Förpackning ──────────────────────────────────────────────
  // Nefab
  {match:['NEFAB'],group:'Nefab'},
  // Cyklop
  {match:['CYKLOP'],group:'Cyklop'},
  // Fromm
  {match:['FROMM SVERIGE','FROMM'],group:'Fromm'},
  // Glomma Papp
  {match:['GLOMMA PAPP'],group:'Glomma Papp'},
  // Tingstad
  {match:['AKTIEBOLAGET TINGSTAD','TINGSTAD'],group:'Tingstad'},
  // Swestrap
  {match:['SWESTRAP'],group:'Swestrap'},
  // Packoplock
  {match:['PACKOPLOCK'],group:'Packoplock'},

  // ── Handel & Detaljhandel ─────────────────────────────────────────────────
  // XXL
  {match:['XXL SPORT','XXL EUROPE','XXL GROSSIST','XXL AS','XXL'],group:'XXL-koncernen'},
  // Stadium
  {match:['STADIUM'],group:'Stadium'},
  // Bauhaus
  {match:['BAUHAUS'],group:'Bauhaus'},
  // AJ Produkter
  {match:['AJ PRODUKTER','AJ PRODUCTS'],group:'AJ Produkter'},
  // Tools / Momentum Industrial
  {match:['TOOLS AS','TOOLS AB'],group:'Tools/Momentum'},

  // ── Mode & Textil ────────────────────────────────────────────────────────
  // Active Brands (Kari Traa, Bula, Dæhlie m.fl.)
  {match:['ACTIVE BRANDS'],group:'Active Brands'},
  // Bergans
  {match:['BERGANS FRITID','BERGANS'],group:'Bergans'},
  // Nudie Jeans
  {match:['NUDIE JEANS'],group:'Nudie Jeans'},
  // Casall
  {match:['CASALL SPORT','CASALL'],group:'Casall'},
  // Stormberg
  {match:['STORMBERG'],group:'Stormberg'},
  // Pierce (MX-Store, FC-Moto m.fl.)
  {match:['PIERCE AB'],group:'Pierce'},
  // Wella / Coty
  {match:['WELLA INTERNATIONAL','WELLA'],group:'Wella/Coty'},
  // Cutrin
  {match:['CUTRIN'],group:'Cutrin'},
  // Hair Collection
  {match:['HAIR COLLECTION'],group:'Hair Collection'},

  // ── Trädgård & Utomhus ───────────────────────────────────────────────────
  // Husqvarna hanteras ovan (Gardena ingår)
  // Willab Garden
  {match:['WILLAB GARDEN','WILLAB'],group:'Willab Garden'},
  // AL-KO
  {match:['AL-KO'],group:'AL-KO'},
  // Hags Aneby
  {match:['HAGS ANEBY','HAGS'],group:'Hags'},
];


// ── JSON loader (v2) ─────────────────────────────────────────────────────
const DATA_URL = './data.json';

function setFetchProgress(msg){
  const el=document.getElementById('fetch-progress-text');
  if(el)el.textContent=msg;
}

function showFetchError(msg){
  const wrap=document.getElementById('auto-fetch-status');
  if(wrap)wrap.innerHTML=`
    <div style="padding:16px 24px;background:#fff3cd;border:1px solid #ffc107;border-radius:var(--radius);max-width:420px;text-align:center">
      <div style="font-size:18px;margin-bottom:8px">⚠️</div>
      <div style="font-size:13px;font-weight:600;color:#856404;margin-bottom:4px">Kunde inte läsa data.json</div>
      <div style="font-size:12px;color:#856404">${msg}</div>
    </div>`;
  const statusText=document.getElementById('upload-status-text');
  if(statusText)statusText.textContent='Kunde inte ladda data. Kontrollera att data.json ligger i repo-root.';
}

async function loadJsonData(forceRefresh=false){
  const wrap=document.getElementById('auto-fetch-status');
  if(wrap)wrap.innerHTML=`
    <div style="display:flex;align-items:center;gap:12px;padding:20px 32px;background:var(--bg1);border:1px solid var(--border);border-radius:var(--radius-lg);box-shadow:var(--shadow-sm)">
      <div class="spinner"></div>
      <span style="font-size:14px;color:var(--text-secondary)" id="fetch-progress-text">Laddar data.json…</span>
    </div>`;
  try{
    setFetchProgress('Hämtar data…');
    const url = forceRefresh ? `${DATA_URL}?v=${Date.now()}` : DATA_URL;
    const res = await fetch(url, {cache:'no-store'});
    if(!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
    const rows = await res.json();
    G.filename = 'data.json';
    processRawData(rows);
    showLastUpdated(Date.now());
  }catch(err){
    showFetchError(err.message || String(err));
  }
}

function showLastUpdated(ts){
  const el=document.getElementById('last-updated');
  const btn=document.getElementById('refresh-btn');
  if(el){
    const d=new Date(ts);
    const pad=n=>String(n).padStart(2,'0');
    el.textContent=`Uppdaterad ${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    el.style.display='block';
  }
  if(btn)btn.style.display='block';
}

async function autoFetchData(forceRefresh=false){
  // Backwards compatibility: refresh button calls this
  return loadJsonData(forceRefresh);
}

function getGroup(custName){
  if(!custName)return null;
  // Check custom group map first
  if(G.groupMap[custName])return G.groupMap[custName];
  const u=custName.toUpperCase();
  for(const{match,group}of GROUP_MAP){
    for(const m of match){
      if(u.includes(m.toUpperCase()))return group;
    }
  }
  return null;
}

function getSegment(n){
  if(!n)return'Övrigt';
  // Check custom mapping first
  if(G.customSegMap[n])return G.customSegMap[n];
  const u=n.toUpperCase();
  for(const[seg,names]of Object.entries(SEG_MAP))for(const name of names)if(u.includes(name))return seg;
  const kw=[[['LOGISTICS AB','LOGISTICS AS','TRANSPORT AB','TRANSPORT AS','SPEDITION','CARGO AS','CARGO AB','FRAKT AB','FRAKT AS'],'Transport & Logistik'],[['FOOD ','FOODS ','DRINK ','DRINKS ','BAKERY','BREWERY','GODIS','CHOKLAD'],'Livsmedel & Dryck'],[['MEDICAL','DENTAL ','PHARMA','HEALTHCARE'],'Hälsa & Medicin'],[['FASHION','CLOTHING','TEXTILE','TEXTIL'],'Mode & Textil'],[['FURNITURE','MÖBEL ','MÖBLER','SOFA ','INREDNING '],'Möbel & Inredning'],[['CEMENT','BETONG','FASAD ','ISOLERING'],'Bygg & Konstruktion'],[['PACKAGING','EMBALLAGE','PLASTFILM'],'Emballage & Förpackning'],[['INDUSTRI ','MANUFACTURING','MASKIN ','STÅL ','STEEL ','METALL '],'Industri & Tillverkning']];
  for(const[kws,label]of kw)for(const k of kws)if(u.includes(k))return label;
  return'Övrigt';
}

function loadCustomSegMap(){
  try{const s=localStorage.getItem('bci_segmap');if(s)G.customSegMap=JSON.parse(s);}catch(e){}
}
function saveCustomSegMap(){
  try{localStorage.setItem('bci_segmap',JSON.stringify(G.customSegMap));}catch(e){}
  updateSegmapBadge();
}
function updateSegmapBadge(){
  const n=Object.keys(G.customSegMap).length;
  const b=document.getElementById('segmap-badge');
  if(b){b.textContent=n>0?`${n}`:'';b.style.display=n>0?'inline':'none';}
}
// Load on startup
loadCustomSegMap();
function getCountry(cid){
  if(!cid)return'?';
  const p=[['ATU','AT'],['CHE','CH'],['SE','SE'],['NO','NO'],['DE','DE'],['BE','BE'],['CH','CH'],['CZ','CZ'],['FR','FR'],['NL','NL'],['PL','PL'],['FI','FI'],['DK','DK'],['IT','IT'],['ES','ES'],['GB','GB'],['HU','HU'],['LT','LT'],['BG','BG'],['SK','SK'],['SI','SI'],['RS','RS']];
  for(const[px,c]of p)if(cid.startsWith(px))return c;
  if(cid.replace(/\D/g,'').length>=8)return'NO';
  return'?';
}

// ── File loading ─────────────────────────────────────────────────────────
function processRawData(rows){
  G.rawRows=rows.map(r=>{
    const norm={};
    for(const k of Object.keys(r)){
      const lk=k.trim().toLowerCase();
      if(lk==='lokasjon'||lk==='location'){
        // Keep NaN/null rows — assign to 'Okänd avdelning' so they're not dropped
        const v=r[k];
        norm.Lokasjon=(v==null||v===''||v!==v)?'Okänd avdelning':String(v);
      }
      else if(lk==='year'||lk==='år')norm.Year=typeof r[k]==='number'?r[k]:parseInt(r[k]);
      else if(lk==='month'||lk==='månad')norm.Month=typeof r[k]==='number'?r[k]:parseInt(r[k]);
      else if(lk==='periode'||lk==='period'){
        const v=r[k];
        if(v instanceof Date){norm.Year=v.getFullYear();norm.Month=v.getMonth()+1;}
        else if(typeof v==='string'&&v.match(/\d{4}-\d{2}/)){const[y,m]=v.split('-');norm.Year=parseInt(y);norm.Month=parseInt(m);}
        else if(typeof v==='number'&&v>40000){const d=new Date(Math.round((v-25569)*86400*1000));norm.Year=d.getFullYear();norm.Month=d.getMonth()+1;}
      }
      else if(lk==='customer'||lk==='kund'||lk==='organisasjon2')norm.Customer=r[k];
      // Intäkter: prioritera 'sum inntekter' — faller tillbaka på övriga varianter
      // OBS: 'fakturert' ensamt mappas INTE — använd 'sum inntekter' som källa
      else if(lk==='sum inntekter'||lk.includes('intäkt')||lk.includes('intakt')||
              lk.includes('revenue')||lk.includes('income'))
        norm.Intäkter=r[k]==null?null:parseFloat(r[k])||0;
      else if(lk==='ant_ordre_lok'||lk==='ordrar'||lk==='orders'||lk==='ant_ordre'||lk==='antal order')
        norm.Ordrar=parseInt(r[k])||0;
      else if(lk==='valuta'||lk==='currency'||lk==='curr'){
        const v=String(r[k]||'').trim().toUpperCase();
        if(v==='SEK')norm.Entity='BCI SE';
        else if(v==='DKK')norm.Entity='BCI DK';
        else norm.Entity=v||'Övrigt';
      }
      else if(lk==='division_id'||lk==='division'){
        const v=parseInt(r[k]);
        if(v===3)norm.Entity='BCI DK';
        else if(v===1||v===4)norm.Entity='BCI SE';
        else if(v!=null&&!isNaN(v))norm.Entity='Division '+v;
        norm.DivisionID=String(v);
      }
    }
    return norm;
  // Only keep rows with a customer and at least a year
  }).filter(r=>r.Customer&&r.Year);

  // Detect if file has entity/currency data
  const entities=[...new Set(G.rawRows.filter(r=>r.Entity).map(r=>r.Entity))].sort();
  G.hasEntityData=entities.length>0;
  document.getElementById('entity-picker-wrap').style.display=G.hasEntityData?'block':'none';
  if(G.hasEntityData){
    updateEntityBtns();
  }

  G.allYears=[...new Set(G.rawRows.filter(r=>r.Year).map(r=>r.Year))].sort();
  G.allMonths=[...new Set(G.rawRows.filter(r=>r.Year&&r.Month).map(r=>r.Year*100+r.Month))].sort();

  if(G.allYears.length===0){
    alert('Kunde inte hitta Year-kolumn i filen. Kontrollera att filen har en kolumn med namn "Year" eller "År".');
    return;
  }

  const yr1=G.allYears[G.allYears.length-2]||G.allYears[0];
  const yr2=G.allYears[G.allYears.length-1];

  const s1=document.getElementById('sel-yr1'),s2=document.getElementById('sel-yr2');
  s1.innerHTML=G.allYears.map(y=>`<option value="${y}" ${y===yr1?'selected':''}>${y}</option>`).join('');
  s2.innerHTML=G.allYears.map(y=>`<option value="${y}" ${y===yr2?'selected':''}>${y}</option>`).join('');

  ['sel-q-yr1','sel-q-yr1-to','sel-q-yr2','sel-q-yr2-to'].forEach((id,i)=>{
    const el=document.getElementById(id);
    const defYear=i<2?yr1:yr2;
    if(el) el.innerHTML=G.allYears.map(y=>`<option value="${y}" ${y===defYear?'selected':''}>${y}</option>`).join('');
  });

  populateMonthSelectors(yr1,yr2);
  document.getElementById('period-picker-wrap').style.display='block';
  G.granularity='year';
  buildAnalysis(yr1,yr2,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null);
}

function setGranularity(g){
  G.granularity=g;
  document.getElementById('picker-year-mode').style.display=g==='year'?'block':'none';
  document.getElementById('picker-quarter-mode').style.display=g==='quarter'?'block':'none';
  document.getElementById('picker-month-mode').style.display=g==='month'?'block':'none';
  ['year','quarter','month'].forEach(id=>{
    document.getElementById('gran-'+id).classList.toggle('active',id===g);
  });
  // Populate quarter year selectors when switching to quarter mode
  if(g==='quarter'){
    const yr1=G.allYears[G.allYears.length-2]||G.allYears[0];
    const yr2=G.allYears[G.allYears.length-1];
    ['sel-q-yr1','sel-q-yr1-to','sel-q-yr2','sel-q-yr2-to'].forEach((id,i)=>{
      const el=document.getElementById(id);
      const defYear=i<2?yr1:yr2;
      if(el) el.innerHTML=G.allYears.map(y=>`<option value="${y}" ${y===defYear?'selected':''}>${y}</option>`).join('');
    });
  }
}

const MONTH_NAMES=['Jan','Feb','Mar','Apr','Maj','Jun','Jul','Aug','Sep','Okt','Nov','Dec'];

function populateMonthSelectors(yr1,yr2){
  const byYear={};
  for(const ym of G.allMonths){const y=Math.floor(ym/100),m=ym%100;if(!byYear[y])byYear[y]=[];byYear[y].push(m);}
  const fillYrSel=(id,selYear)=>{
    const el=document.getElementById(id);if(!el)return;
    el.innerHTML=G.allYears.map(y=>`<option value="${y}" ${y===selYear?'selected':''}>${y}</option>`).join('');
    el.onchange=()=>updateMonthOptions();
  };
  fillYrSel('sel-m-yr1',yr1);
  fillYrSel('sel-m-yr1-to',yr1);
  fillYrSel('sel-m-yr2',yr2);
  fillYrSel('sel-m-yr2-to',yr2);
  updateMonthOptions();
}

function updateMonthOptions(){
  const byYear={};
  for(const ym of G.allMonths){const y=Math.floor(ym/100),m=ym%100;if(!byYear[y])byYear[y]=[];byYear[y].push(m);}
  const fill=(yrId,moId,defaultFirst)=>{
    const yr=parseInt(document.getElementById(yrId)?.value);
    const months=(byYear[yr]||[1,2,3,4,5,6,7,8,9,10,11,12]);
    const el=document.getElementById(moId);if(!el)return;
    const prev=parseInt(el.value)||0;
    el.innerHTML=months.map(m=>`<option value="${m}" ${m===(prev||(defaultFirst?months[0]:months[months.length-1]))?'selected':''}>${MONTH_NAMES[m-1]}</option>`).join('');
  };
  fill('sel-m-yr1','sel-m-mo1-from',true);
  fill('sel-m-yr1-to','sel-m-mo1-to',false);
  fill('sel-m-yr2','sel-m-mo2-from',true);
  fill('sel-m-yr2-to','sel-m-mo2-to',false);
}

function applyPeriod(){
  if(G.granularity==='year'){
    const yr1=parseInt(document.getElementById('sel-yr1').value);
    const yr2=parseInt(document.getElementById('sel-yr2').value);
    if(yr1===yr2){alert('Välj två olika år.');return;}
    buildAnalysis(Math.min(yr1,yr2),Math.max(yr1,yr2),null,null,null,null,null,null,null,null,null,null);
  } else if(G.granularity==='quarter'){
    // Period 1: från q-yr1/q1-from  till q-yr1-to/q1-to
    // Period 2: från q-yr2/q2-from  till q-yr2-to/q2-to
    const p1YrFrom=parseInt(document.getElementById('sel-q-yr1').value);
    const p1QFrom =parseInt(document.getElementById('sel-q-q1-from').value);
    const p1YrTo  =parseInt(document.getElementById('sel-q-yr1-to').value);
    const p1QTo   =parseInt(document.getElementById('sel-q-q1-to').value);
    const p2YrFrom=parseInt(document.getElementById('sel-q-yr2').value);
    const p2QFrom =parseInt(document.getElementById('sel-q-q2-from').value);
    const p2YrTo  =parseInt(document.getElementById('sel-q-yr2').value);
    const p2QTo   =parseInt(document.getElementById('sel-q-q2-to').value);
    buildAnalysis(null,null,null,null,null,null,
      p1YrFrom,p1QFrom,p1YrTo,p1QTo,
      p2YrFrom,p2QFrom,parseInt(document.getElementById('sel-q-yr2-to').value),p2QTo);
  } else {
    const p1YrFrom=parseInt(document.getElementById('sel-m-yr1').value);
    const p1MoFrom=parseInt(document.getElementById('sel-m-mo1-from').value);
    const p1YrTo  =parseInt(document.getElementById('sel-m-yr1-to').value);
    const p1MoTo  =parseInt(document.getElementById('sel-m-mo1-to').value);
    const p2YrFrom=parseInt(document.getElementById('sel-m-yr2').value);
    const p2MoFrom=parseInt(document.getElementById('sel-m-mo2-from').value);
    const p2YrTo  =parseInt(document.getElementById('sel-m-yr2-to').value);
    const p2MoTo  =parseInt(document.getElementById('sel-m-mo2-to').value);
    buildAnalysis(null,null,null,null,null,null,
      null,null,null,null,null,null,null,null,
      p1YrFrom,p1MoFrom,p1YrTo,p1MoTo,
      p2YrFrom,p2MoFrom,p2YrTo,p2MoTo);
  }
}

function buildAnalysis(yr1,yr2,mo1,mo2,_a,_b,
  // Quarter range params
  p1QYrFrom,p1QFrom,p1QYrTo,p1QTo,
  p2QYrFrom,p2QFrom,p2QYrTo,p2QTo,
  // Month range params
  p1MYrFrom,p1MoFrom,p1MYrTo,p1MoTo,
  p2MYrFrom,p2MoFrom,p2MYrTo,p2MoTo){

  // Detect mode
  const useMonthRange = p1MYrFrom!=null;
  const useQuarterRange = p1QYrFrom!=null;
  const useMonth = !useMonthRange && !useQuarterRange && mo1!=null && mo2!=null;
  // (year mode: yr1/yr2 set, everything else null)

  // Quarter → months mapping
  const qMos=q=>[((q-1)*3+1),((q-1)*3+2),((q-1)*3+3)];

  // Helper: is a year-month within a range defined by [yrFrom,qOrMoFrom]..[yrTo,qOrMoTo]
  // works for both month and quarter ranges (pass month number in both cases)
  const inRange=(rYear,rMonth,yrFrom,moFrom,yrTo,moTo)=>{
    const ym=rYear*100+rMonth;
    return ym>=(yrFrom*100+moFrom)&&ym<=(yrTo*100+moTo);
  };

  // Period labels
  let p1label,p2label;
  if(useQuarterRange){
    const samePeriod=p1QYrFrom===p1QYrTo&&p1QFrom===p1QTo;
    p1label=samePeriod?`Q${p1QFrom} ${p1QYrFrom}`:`Q${p1QFrom} ${p1QYrFrom}–Q${p1QTo} ${p1QYrTo}`;
    const samePeriod2=p2QYrFrom===p2QYrTo&&p2QFrom===p2QTo;
    p2label=samePeriod2?`Q${p2QFrom} ${p2QYrFrom}`:`Q${p2QFrom} ${p2QYrFrom}–Q${p2QTo} ${p2QYrTo}`;
  } else if(useMonthRange){
    const same1=p1MYrFrom===p1MYrTo&&p1MoFrom===p1MoTo;
    p1label=same1?`${MONTH_NAMES[p1MoFrom-1]} ${p1MYrFrom}`:`${MONTH_NAMES[p1MoFrom-1]} ${p1MYrFrom}–${MONTH_NAMES[p1MoTo-1]} ${p1MYrTo}`;
    const same2=p2MYrFrom===p2MYrTo&&p2MoFrom===p2MoTo;
    p2label=same2?`${MONTH_NAMES[p2MoFrom-1]} ${p2MYrFrom}`:`${MONTH_NAMES[p2MoFrom-1]} ${p2MYrFrom}–${MONTH_NAMES[p2MoTo-1]} ${p2MYrTo}`;
  } else if(useMonth){
    p1label=`${MONTH_NAMES[mo1-1]} ${yr1}`;p2label=`${MONTH_NAMES[mo2-1]} ${yr2}`;
  } else {
    p1label=`${yr1}`;p2label=`${yr2}`;
  }
  G.p1label=p1label;G.p2label=p2label;
  // Store period state for R12 and other uses
  G.yr1=yr1||(useQuarterRange?p1QYrFrom:useMonthRange?p1MYrFrom:null);
  G.yr2=yr2||(useQuarterRange?p2QYrFrom:useMonthRange?p2MYrFrom:null);
  G.mo1=mo1||null;G.mo2=mo2||null;

  // Row filters
  const inP1=(r)=>{
    if(!r.Month)return false;
    if(useQuarterRange){
      const moFrom=(p1QFrom-1)*3+1, moTo=p1QTo*3;
      return inRange(r.Year,r.Month,p1QYrFrom,moFrom,p1QYrTo,moTo);
    }
    if(useMonthRange) return inRange(r.Year,r.Month,p1MYrFrom,p1MoFrom,p1MYrTo,p1MoTo);
    if(useMonth) return r.Year===yr1&&r.Month===mo1;
    return r.Year===yr1;
  };
  const inP2=(r)=>{
    if(!r.Month&&(useQuarterRange||useMonthRange))return false;
    if(useQuarterRange){
      const moFrom=(p2QFrom-1)*3+1, moTo=p2QTo*3;
      return inRange(r.Year,r.Month,p2QYrFrom,moFrom,p2QYrTo,moTo);
    }
    if(useMonthRange) return inRange(r.Year,r.Month,p2MYrFrom,p2MoFrom,p2MYrTo,p2MoTo);
    if(useMonth) return r.Year===yr2&&r.Month===mo2;
    return r.Year===yr2;
  };

  const agg={};
  for(const r of G.rawRows){
    if(!r.Lokasjon||!r.Customer)continue;
    if(!inP1(r)&&!inP2(r))continue;
    // Entity filter: if data has entity info, filter by selected entity
    if(G.hasEntityData&&G.currentEntity!=='ALL'&&r.Entity&&r.Entity!==G.currentEntity)continue;
    if(G.currentDivision!=='ALL'&&r.DivisionID&&r.DivisionID!==G.currentDivision)continue;
    const period=inP1(r)?'p1':'p2';
    const key=`${r.Lokasjon}|${r.Customer}|${period}`;
    if(!agg[key])agg[key]={Lokasjon:r.Lokasjon,Customer:r.Customer,period,Int:0,Ord:0};
    agg[key].Int+=(r.Intäkter!=null?parseFloat(r.Intäkter):0)||0;agg[key].Ord+=r.Ordrar||0;
  }
  const cm={};
  for(const v of Object.values(agg)){
    const k=`${v.Lokasjon}|${v.Customer}`;
    if(!cm[k])cm[k]={Lokasjon:v.Lokasjon,Customer:v.Customer,Int_2025:null,Int_2026:null,Ord_2025:0,Ord_2026:0};
    if(v.period==='p1'){cm[k].Int_2025=v.Int;cm[k].Ord_2025=v.Ord;}
    if(v.period==='p2'){cm[k].Int_2026=v.Int;cm[k].Ord_2026=v.Ord;}
  }
  G.analysis=[];
  for(const c of Object.values(cm)){
    const h25=c.Int_2025!=null&&c.Int_2025>0,h26=c.Int_2026!=null&&c.Int_2026>0;
    let status;
    if(h25&&h26){const chg=(c.Int_2026-c.Int_2025)/Math.abs(c.Int_2025);status=chg>=0.05?'UP':chg<=-0.05?'DOWN':'STABLE';}
    else if(h26&&!h25)status='NEW';
    else if(h25&&!h26)status='LOST';
    else continue;
    const parts=c.Customer.split(' - '),cid=parts[0].trim(),cname=parts.slice(1).join(' - ').trim()||c.Customer;
    const changeAmt=(c.Int_2026||0)-(c.Int_2025||0);
    const ordChangeAmt=(c.Ord_2026||0)-(c.Ord_2025||0);
    const ordChangePct=c.Ord_2025?ordChangeAmt/Math.abs(c.Ord_2025)*100:null;
    const autoSeg=getSegment(cname);
    const group=getGroup(cname);
    G.analysis.push({...c,Status:status,CustName:cname,CustID:cid,Country:getCountry(cid),
      Segment:autoSeg,Group:group,
      ChangeAmt:changeAmt,ChangePct:c.Int_2025?changeAmt/Math.abs(c.Int_2025)*100:null,
      OrdChangeAmt:ordChangeAmt,OrdChangePct:ordChangePct,
      Int_2025:c.Int_2025||0,Int_2026:c.Int_2026||0});
  }
  // ── Compute R12 (rolling 12 months) per customer for size categorisation ──
  // Find the latest year-month in rawRows and step back 12 months from there
  const allYM=G.allMonths.length>0?G.allMonths:[...new Set(G.rawRows.map(r=>r.Year*100+(r.Month||12)))].sort();
  const latestYM=allYM[allYM.length-1]||0;
  const latestYr=Math.floor(latestYM/100), latestMo=(latestYM%100)||12;
  // Build list of the 12 YM periods ending at latestYM
  const r12YMs=[];
  for(let i=0;i<12;i++){
    let mo=latestMo-i, yr=latestYr;
    if(mo<=0){mo+=12;yr--;}
    r12YMs.push(yr*100+mo);
  }
  // Sum rawRows for each customer over those 12 months
  const r12Map={};
  for(const r of G.rawRows){
    if(!r.Customer)continue;
    const ym=r.Year*100+(r.Month||0);
    if(!r12YMs.includes(ym))continue;
    if(G.hasEntityData&&G.currentEntity!=='ALL'&&r.Entity&&r.Entity!==G.currentEntity)continue;
    if(G.currentDivision!=='ALL'&&r.DivisionID&&r.DivisionID!==G.currentDivision)continue;
    const parts=r.Customer.split(' - ');
    const cname=parts.slice(1).join(' - ').trim()||r.Customer;
    r12Map[cname]=(r12Map[cname]||0)+((r.Intäkter!=null?parseFloat(r.Intäkter):0)||0);
  }
  // Attach R12 to each analysis row
  for(const row of G.analysis){
    row.R12=r12Map[row.CustName]||Math.max(row.Int_2025,row.Int_2026)||0;
  }
  G.r12Map=r12Map;

  // ── Auto-detect koncerner from customer names not already in GROUP_MAP ──
  // Group customers sharing the same first significant word (≥5 chars, not stopwords)
  const STOPWORDS=new Set([
    // Bolagsformer – ska aldrig bli koncernnamn
    'AKTIE','BOLAGET','AKTIEBOLAG','AKTIEBOLAGET','HANDELS','HANDELSBOLAG',
    'KOMMANDIT','EKONOMISK','FORENING','FÖRENING','STIFTELSE','INVEST','HOLDING',
    'FASTIGHET','FASTIGHETER','FINANS','KAPITAL','GRUPPEN',
    // Generiska ord
    'FÖRETAG','GROUP','GRUPP','NORDIC','SVERIGE','SWEDEN','SWEDISH',
    'INTERNATIONAL','GLOBAL','EUROPE','EUROPEAN','LOGISTIC','LOGISTICS',
    'TRADING','SALES','SUPPLY','CHAIN','SOLUTIONS','SOLUTION','SERVICES',
    'SERVICE','PRODUCTS','PRODUCT','PRODUCTION','INDUSTRI','INDUSTRIES',
    'NORTH','SOUTH','EAST','WEST','NORDEN','SCANDINAVIA','SCANDINAVIAN',
  ]);
  const rootWord=name=>{
    const words=name.toUpperCase().replace(/[^A-ZÅÄÖ0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>=5&&!STOPWORDS.has(w));
    return words[0]||null;
  };
  const autoGroupCandidates={};
  for(const row of G.analysis){
    // Skip if already has a group from static map
    if(row.Group)continue;
    const root=rootWord(row.CustName);
    if(!root)continue;
    if(!autoGroupCandidates[root])autoGroupCandidates[root]=[];
    autoGroupCandidates[root].push(row);
  }
  // Only auto-group if 2+ distinct customers share the root
  for(const[root,rows]of Object.entries(autoGroupCandidates)){
    if(rows.length>=2){
      const shortest=rows.map(r=>r.CustName).sort((a,b)=>a.length-b.length)[0];
      const gname=shortest+'-koncernen';
      for(const row of rows)row.Group=gname;
    }
  }

  // ── Apply manual group overrides (customGroupMap) ──────────────────────────
  // '__NONE__' means explicitly removed from any group
  for(const row of G.analysis){
    const override=G.customGroupMap[row.CustName];
    if(override==='__NONE__')row.Group=null;
    else if(override)row.Group=override;
  }

  const locs=[...new Set(G.analysis.map(r=>r.Lokasjon))].sort();
  G.locations=['Totalt',...locs];
  if(!G.locations.includes(G.currentLoc))G.currentLoc='Totalt';
  G.trendSelections=[];

  document.getElementById('upload-screen').style.display='none';
  document.getElementById('data-info').style.display='block';
  document.getElementById('data-filename').textContent=G.filename.length>22?G.filename.slice(0,20)+'…':G.filename;
  document.getElementById('data-rows').textContent=G.rawRows.length.toLocaleString('sv')+' rader';
  document.getElementById('period-badge').style.display='flex';
  document.getElementById('period-badge').textContent=`${p1label} vs ${p2label}`;
  document.getElementById('period-sidebar').textContent=p2label;
  const entLabel=G.hasEntityData&&G.currentEntity!=='ALL'?G.currentEntity:'BCI SE+DK';
  document.getElementById('topbar-sub').textContent=`${entLabel} · ${p2label} vs ${p1label}`;
  document.getElementById('loc-tab-wrap').style.display='flex';
  buildLocTabs();updateSegmapBadge();
  if(G.hasEntityData)updateEntityBtns();
  renderCurrentView();
}

function setEntity(e){
  G.currentEntity=e;
  G.currentLoc='Totalt';
  G.trendSelections=[];
  updateEntityBtns();
  applyPeriod();
}

function setDivision(d){
  G.currentDivision=d;
  G.currentLoc='Totalt';
  G.trendSelections=[];
  updateEntityBtns();
  applyPeriod();
}

function updateEntityBtns(){
  // Bolag buttons
  document.querySelectorAll('.entity-btn[id^="ent-btn-"]').forEach(btn=>{
    const onclick=btn.getAttribute('onclick')||'';
    const m=onclick.match(/setEntity\('([^']+)'\)/);
    if(m) btn.classList.toggle('active', m[1]===G.currentEntity);
  });
  // Division buttons
  document.querySelectorAll('.entity-btn[id^="div-btn-"]').forEach(btn=>{
    const onclick=btn.getAttribute('onclick')||'';
    const m=onclick.match(/setDivision\('([^']+)'\)/);
    if(m) btn.classList.toggle('active', m[1]===G.currentDivision);
  });
  // Update topbar subtitle
  const sub=document.getElementById('topbar-sub');
  if(sub){
    const ent=G.currentEntity==='ALL'?'BCI SE + DK':G.currentEntity;
    sub.textContent=`${ent} · ${G.p2label} vs ${G.p1label}`;
  }
  // Update logo period badge to include entity
  const ps=document.getElementById('period-sidebar');
  if(ps&&G.hasEntityData){
    const ent=G.currentEntity==='ALL'?'SE+DK':G.currentEntity.replace('BCI ','');
    ps.textContent=`${G.p2label} · ${ent}`;
  }
}

// ── Navigation helpers ───────────────────────────────────────────────────
function getFiltered(loc){const l=loc||G.currentLoc;return l==='Totalt'?G.analysis:G.analysis.filter(r=>r.Lokasjon===l);}
function buildLocTabs(){document.getElementById('loc-tab-wrap').innerHTML=G.locations.map(l=>`<div class="loc-tab ${l===G.currentLoc?'active':''}" onclick="setLoc('${l}')">${l}</div>`).join('');}
function setLoc(loc){G.currentLoc=loc;buildLocTabs();renderCurrentView();}
function setView(v){
  G.currentView=v;
  ['dashboard','customers','segments','trend','segmap','groupmap'].forEach(id=>{
    const el=document.getElementById(`view-${id}`);
    if(el)el.style.display='none';
    const nav=document.getElementById(`nav-${id}`);
    if(nav)nav.classList.toggle('active',id===v);
  });
  document.getElementById(`view-${v}`).style.display='block';
  document.getElementById('page-title').textContent={dashboard:'Dashboard',customers:'Kundöversikt',segments:'Bransch',trend:'Trendanalys',segmap:'Branschinställningar',groupmap:'Koncerninställningar'}[v]||v;
  if(G.analysis.length)renderCurrentView();
}
function renderCurrentView(){
  if(G.currentView==='dashboard')renderDashboard();
  else if(G.currentView==='customers')renderCustomers();
  else if(G.currentView==='segments')renderSegments();
  else if(G.currentView==='trend')renderTrend();
  else if(G.currentView==='segmap')renderSegmap();
  else if(G.currentView==='groupmap')renderGroupmap();
}

// ── Formatters ───────────────────────────────────────────────────────────
const fmt=n=>Math.round(n).toLocaleString('sv');
const currLabel=()=>G.currentEntity==='BCI DK'?'MDKK':'MSEK';
const fmtM=n=>(n/1e6).toFixed(1).replace('.',',') + ' ' + currLabel();
const fmtMchange=n=>(n>=0?'+':'')+(n/1e6).toFixed(1).replace('.',',') + ' ' + currLabel();
const fmtK=n=>Math.abs(n)>=1e6?(n/1e6).toFixed(1)+'M':Math.abs(n)>=1e3?(n/1e3).toFixed(0)+'k':Math.round(n).toString();
const fmtPct=n=>n==null?'—':(n>=0?'+':'')+Math.round(n)+'%';
function getSizeCategory(rev){
  // rev should be R12 (rolling 12m revenue); thresholds in SEK
  if(rev==null||rev===0)return null;
  if(rev<=250000)return'SME';
  if(rev<=2500000)return'MEDIUM';
  return'LARGE';
}
function getR12(row){
  // Prefer pre-computed R12 on the row object; fall back to best available period revenue
  return(row&&row.R12!=null)?row.R12:Math.max((row&&row.Int_2026)||0,(row&&row.Int_2025)||0)||0;
}
function sizePill(rev){
  const s=getSizeCategory(rev);
  if(!s)return'';
  const labels={SME:'Små',MEDIUM:'Medel',LARGE:'Stor'};
  const cls={SME:'sme',MEDIUM:'medium',LARGE:'large'};
  return`<span class="size-pill ${cls[s]}">${labels[s]}</span>`;
}
const segClass=s=>SEGMENT_CLASSES[s]||'seg-ovrigt';
const statusPill=s=>{const l={UP:'⬆ UP',DOWN:'⬇ DOWN',NEW:'✦ NY',LOST:'✕ BORTA',STABLE:'→ STABIL'};return`<span class="pill ${s.toLowerCase()}">${l[s]||s}</span>`;};
function destroyChart(id){if(G.charts[id]){G.charts[id].destroy();delete G.charts[id];}}

// ── Dashboard ─────────────────────────────────────────────────────────────
function renderDashboard(){
  const data=getFiltered(),el=document.getElementById('view-dashboard');
  const bs={};for(const s of['UP','DOWN','NEW','LOST','STABLE'])bs[s]=data.filter(r=>r.Status===s);
  const t25=data.reduce((a,r)=>a+r.Int_2025,0),t26=data.reduce((a,r)=>a+r.Int_2026,0);
  const net=bs.UP.reduce((a,r)=>a+r.ChangeAmt,0)+bs.DOWN.reduce((a,r)=>a+r.ChangeAmt,0)+bs.NEW.reduce((a,r)=>a+r.Int_2026,0)-bs.LOST.reduce((a,r)=>a+r.Int_2025,0);
  const pct=t25?net/t25*100:0;
  const kpis=[
    {label:'Intäkt '+G.p1label,val:fmtM(t25),sub:data.filter(r=>r.Int_2025>0).length+' kunder',cls:''},
    {label:'Intäkt '+G.p2label,val:fmtM(t26),sub:data.filter(r=>r.Int_2026>0).length+' kunder',cls:''},
    {label:'Nettoförändring',val:fmtMchange(net),sub:fmtPct(pct),cls:net>=0?'up':'down'},
    {label:'UP-kunder',val:bs.UP.length,sub:'+'+fmtK(bs.UP.reduce((a,r)=>a+r.ChangeAmt,0))+' SEK',cls:'up'},
    {label:'DOWN-kunder',val:bs.DOWN.length,sub:fmtK(bs.DOWN.reduce((a,r)=>a+r.ChangeAmt,0))+' SEK',cls:'down'},
    {label:'Nya kunder',val:bs.NEW.length,sub:'+'+fmtK(bs.NEW.reduce((a,r)=>a+r.Int_2026,0))+' SEK',cls:'up'},
    {label:'Förlorade',val:bs.LOST.length,sub:'-'+fmtK(bs.LOST.reduce((a,r)=>a+r.Int_2025,0))+' SEK',cls:'down'},
  ];
  const n=G.dashTopN;
  el.innerHTML=`
    <div class="kpi-grid">${kpis.map(k=>`<div class="kpi-card ${k.cls}"><div class="kpi-label">${k.label}</div><div class="kpi-val">${k.val}</div><div class="kpi-change">${k.sub}</div></div>`).join('')}</div>
    <div class="two-col">
      <div class="chart-card"><h3>Intäktsfördelning per status</h3><div style="position:relative;height:220px"><canvas id="ch-status"></canvas></div></div>
      <div class="chart-card"><h3>Top 8 bransch — nettoeffekt</h3><div style="position:relative;height:220px"><canvas id="ch-seg"></canvas></div></div>
    </div>
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">
      <span style="font-size:11px;font-weight:700;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.08em">Visa top</span>
      ${[5,10,20].map(v=>`<button onclick="setDashTopN(${v})" style="padding:3px 12px;border-radius:100px;border:1px solid ${G.dashTopN===v?'var(--bring-green)':'var(--border)'};background:${G.dashTopN===v?'var(--bring-green)':'transparent'};color:${G.dashTopN===v?'#fff':'var(--text-secondary)'};font-family:var(--font);font-size:11px;font-weight:600;cursor:pointer">${v}</button>`).join('')}
      <span style="font-size:11px;color:var(--text-tertiary)">kunder per kategori</span>
    </div>
    <div class="two-col">
      <div class="chart-card"><h3>Top ${n} UP-kunder</h3>${topMovers(bs.UP.sort((a,b)=>b.ChangeAmt-a.ChangeAmt).slice(0,n),'up')}</div>
      <div class="chart-card"><h3>Top ${n} DOWN-kunder</h3>${topMovers(bs.DOWN.sort((a,b)=>a.ChangeAmt-b.ChangeAmt).slice(0,n),'down')}</div>
    </div>
    <div class="two-col">
      <div class="chart-card"><h3>Top ${n} NYA kunder</h3>${topMovers(bs.NEW.sort((a,b)=>b.Int_2026-a.Int_2026).slice(0,n),'new')}</div>
      <div class="chart-card"><h3>Top ${n} FÖRLORADE kunder</h3>${topMovers(bs.LOST.sort((a,b)=>b.Int_2025-a.Int_2025).slice(0,n),'lost')}</div>
    </div>`;
  requestAnimationFrame(()=>{
    destroyChart('ch-status');
    // Dashboard status chart with % and M labels
    const statusVals=[bs.UP.reduce((a,r)=>a+r.ChangeAmt,0),bs.DOWN.reduce((a,r)=>a+r.ChangeAmt,0),bs.NEW.reduce((a,r)=>a+r.Int_2026,0),-bs.LOST.reduce((a,r)=>a+r.Int_2025,0),bs.STABLE.reduce((a,r)=>a+r.ChangeAmt,0)];
    const totalRevForPct=t26||t25||1;
    G.charts['ch-status']=new Chart(document.getElementById('ch-status'),{
  type:'bar',
  data:{labels:['UP','DOWN','NEW','LOST','STABLE'],datasets:[{
    data:statusVals,
    backgroundColor:Object.values(STATUS_COLORS),
    borderRadius:6,borderSkipped:false
  }]},
  options:{
    responsive:true,maintainAspectRatio:false,
    plugins:{
      legend:{display:false},
      datalabels:{display:false},
      tooltip:{callbacks:{label:ctx=>{
        const v=ctx.parsed.y;
        const pct=(Math.abs(v)/totalRevForPct*100).toFixed(0);
        return `${fmtK(Math.abs(v))} SEK (${pct}% av total)`;
      }}}
    },
    scales:{
      x:{grid:{color:'rgba(0,0,0,0.04)'},ticks:{color:'#8FA494',font:{size:11}}},
      y:{grid:{color:'rgba(0,0,0,0.04)'},ticks:{color:'#8FA494',font:{size:10},callback:v=>fmtK(v)}}
    },
    animation:{onComplete:function(){
      const chart=this;const ctx=chart.ctx;ctx.save();
      chart.data.datasets[0].data.forEach((val,i)=>{
        if(val===0||val==null)return;
        const meta=chart.getDatasetMeta(0);
        const bar=meta.data[i];
        const barTop=bar.y;
        const barBottom=bar.base;
        const barHeight=Math.abs(barBottom-barTop);
        const barMid=(barTop+barBottom)/2;
        const pct=Math.round(Math.abs(val)/totalRevForPct*100);
        const mVal=(Math.abs(val)/1e6).toFixed(1)+'M';
        // Only draw inside if bar is tall enough
        const lineH=13;
        if(barHeight>=lineH*2.5){
          // Both labels inside, centered
          ctx.textAlign='center';
          ctx.font='bold 11px Arial';
          ctx.fillStyle='rgba(255,255,255,0.95)';
          ctx.fillText(mVal,bar.x,barMid-lineH*0.4);
          ctx.font='10px Arial';
          ctx.fillStyle='rgba(255,255,255,0.80)';
          ctx.fillText(pct+'%',bar.x,barMid+lineH*0.9);
        } else if(barHeight>=lineH){
          // Just amount inside
          ctx.textAlign='center';
          ctx.font='bold 10px Arial';
          ctx.fillStyle='rgba(255,255,255,0.95)';
          ctx.fillText(mVal,bar.x,barMid+4);
          // pct outside
          ctx.font='10px Arial';
          ctx.fillStyle=val>=0?'#1B5E35':'#C0392B';
          ctx.fillText(pct+'%',bar.x,val>=0?barTop-5:barBottom+12);
        } else {
          // Both outside above/below bar
          ctx.textAlign='center';
          ctx.font='bold 10px Arial';
          ctx.fillStyle=val>=0?'#1B5E35':'#C0392B';
          ctx.fillText(mVal,bar.x,val>=0?barTop-14:barBottom+13);
          ctx.font='10px Arial';
          ctx.fillStyle='#6B7A6E';
          ctx.fillText(pct+'%',bar.x,val>=0?barTop-4:barBottom+24);
        }
      });
      ctx.restore();
    }}
  }
}); 
    destroyChart('ch-seg');
    const st={};for(const r of data){if(!st[r.Segment])st[r.Segment]=0;if(r.Status==='UP')st[r.Segment]+=r.ChangeAmt;else if(r.Status==='DOWN')st[r.Segment]+=r.ChangeAmt;else if(r.Status==='NEW')st[r.Segment]+=r.Int_2026;else if(r.Status==='LOST')st[r.Segment]-=r.Int_2025;}
    const sorted=Object.entries(st).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,8);
    G.charts['ch-seg']=new Chart(document.getElementById('ch-seg'),{type:'bar',data:{labels:sorted.map(([s])=>s.split(' ')[0]),datasets:[{data:sorted.map(([,v])=>v),backgroundColor:sorted.map(([,v])=>v>=0?'#1B5E35':'#C0392B'),borderRadius:6,borderSkipped:false}]},options:{indexAxis:'y',responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{grid:{color:'rgba(0,0,0,0.04)'},ticks:{color:'#8FA494',font:{size:10},callback:v=>fmtK(v)}},y:{grid:{display:false},ticks:{color:'#8FA494',font:{size:11}}}}}});
  });
}

function setDashTopN(n){G.dashTopN=n;renderDashboard();}

function topMovers(rows,type){
  if(!rows.length)return'<p style="color:var(--text-tertiary);font-size:12px;padding:8px 0">Inga kunder</p>';
  const isNew=type==='new',isLost=type==='lost';
  return`<div style="display:flex;flex-direction:column;gap:5px">${rows.map(r=>{
    const val=isNew?r.Int_2026:isLost?r.Int_2025:r.ChangeAmt;
    const color=type==='up'||type==='new'?'var(--up)':'var(--down)';
    const pre=(type==='up'||type==='new')?'+':'';
    const groupBadge=r.Group?`<span style="font-size:9px;padding:1px 5px;border-radius:3px;background:rgba(27,94,53,0.10);color:var(--up);font-weight:700;flex-shrink:0;white-space:nowrap">${r.Group}</span>`:'';
    return`<div style="display:flex;align-items:center;gap:6px">
      <span class="seg-pill ${segClass(r.Segment)}" style="flex-shrink:0;font-size:9px">${r.Segment.split(' ')[0]}</span>
      <span style="flex:1;font-size:12px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text-primary)" title="${r.CustName}">${r.CustName}</span>
      ${groupBadge}
      <span style="font-family:var(--mono);font-size:11px;color:${color};flex-shrink:0;font-weight:600">${pre}${fmtK(val)}</span>
    </div>`;
  }).join('')}</div>`;
}

// ── Customers view ────────────────────────────────────────────────────────
function renderCustomers(){
  const el=document.getElementById('view-customers');
  el.innerHTML=`
    <div class="table-wrap">
      <div class="table-toolbar">
        <h3>Alla kunder</h3>
        <input class="search-input" id="cust-search" placeholder="Sök kundnamn…" oninput="filterCustomers()" value="${G.searchQuery}">
      </div>
      <div style="padding:10px 16px;border-bottom:1px solid var(--border);display:flex;gap:6px;flex-wrap:wrap;background:var(--bg2)">
        ${['ALL','UP','DOWN','NEW','LOST','STABLE'].map(s=>{const cls=s==='ALL'?'active-all':`active-${s.toLowerCase()}`;const l={ALL:'Alla',UP:'⬆ UP',DOWN:'⬇ DOWN',NEW:'✦ Ny',LOST:'✕ Borta',STABLE:'→ Stabil'};return`<button class="filter-btn ${G.statusFilter===s?cls:''}" onclick="setStatusFilter('${s}')">${l[s]||s}</button>`;}).join('')}
      </div>
      <div style="padding:8px 16px;border-bottom:1px solid var(--border);display:flex;gap:6px;flex-wrap:wrap;background:var(--bg2)">
        <span style="font-size:10px;font-weight:700;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.07em;align-self:center;margin-right:4px">Storlek:</span>
        ${['ALL','SME','MEDIUM','LARGE'].map(s=>{const cls=s==='ALL'?'active-all':`active-${s.toLowerCase()}`;const l={ALL:'Alla',SME:'Små · <250k',MEDIUM:'Medel · 250k–2,5M',LARGE:'Stor · >2,5M'};return`<button class="filter-btn ${G.sizeFilter===s?cls:''}" onclick="setSizeFilter('${s}')">${l[s]}</button>`;}).join('')}
      </div>
      <div id="cust-table-body"></div>
      <div class="table-footer">
        <span id="cust-count"></span>
        <span>Klicka på kolumnrubrik för sortering</span>
      </div>
    </div>`;
  renderCustomerTable();
}

function setStatusFilter(s){G.statusFilter=s;renderCustomers();}
function setSizeFilter(s){G.sizeFilter=s;renderCustomers();}
function filterCustomers(){G.searchQuery=document.getElementById('cust-search')?.value||'';renderCustomerTable();}
function sortCustomers(col){if(G.sortCol===col)G.sortDir*=-1;else{G.sortCol=col;G.sortDir=-1;}renderCustomerTable();}

function renderCustomerTable(){
  let data=getFiltered();
  if(G.statusFilter!=='ALL')data=data.filter(r=>r.Status===G.statusFilter);
  if(G.sizeFilter!=='ALL')data=data.filter(r=>getSizeCategory(getR12(r))===G.sizeFilter);
  if(G.searchQuery)data=data.filter(r=>
    r.CustName.toLowerCase().includes(G.searchQuery.toLowerCase())||
    (r.Group&&r.Group.toLowerCase().includes(G.searchQuery.toLowerCase()))
  );

  // ── Group rows by koncern/group name ──────────────────────────────────
  // Key = Group name if exists, else CustName
  const groupMap={};
  for(const r of data){
    const key=r.Group||r.CustName;
    if(!groupMap[key])groupMap[key]={
      key, isGroup:!!r.Group, members:[],
      Int_2025:0,Int_2026:0,ChangeAmt:0,
      Ord_2025:0,Ord_2026:0,OrdChangeAmt:0,
      Segment:r.Segment, Country:r.Country,
      statuses:new Set()
    };
    const g=groupMap[key];
    g.members.push(r);
    g.Int_2025+=r.Int_2025||0;
    g.Int_2026+=r.Int_2026||0;
    g.ChangeAmt+=(r.Int_2026||0)-(r.Int_2025||0);
    g.Ord_2025+=r.Ord_2025||0;
    g.Ord_2026+=r.Ord_2026||0;
    g.OrdChangeAmt+=(r.Ord_2026||0)-(r.Ord_2025||0);
    g.statuses.add(r.Status);
  }

  // Derive group-level ChangePct and OrdChangePct
  let groups=Object.values(groupMap).map(g=>{
    g.ChangePct=g.Int_2025?g.ChangeAmt/g.Int_2025*100:null;
    g.OrdChangePct=g.Ord_2025?g.OrdChangeAmt/g.Ord_2025*100:null;
    // Dominant status: UP/DOWN/NEW/LOST by revenue impact
    const statArr=[...g.statuses];
    if(statArr.length===1){g.Status=statArr[0];}
    else{
      // pick by largest absolute revenue impact
      const sc={UP:0,DOWN:0,NEW:0,LOST:0,STABLE:0};
      for(const m of g.members){
        if(m.Status==='NEW') sc.NEW+=m.Int_2026||0;
        else if(m.Status==='LOST') sc.LOST+=m.Int_2025||0;
        else sc[m.Status]+=Math.abs(m.ChangeAmt||0);
      }
      g.Status=Object.entries(sc).sort((a,b)=>b[1]-a[1])[0][0];
    }
    return g;
  });

  // Sort
  const col=G.sortCol;
  const dir=G.sortDir;
  const sortVal=g=>{
    if(col==='Status')return g.Status;
    if(col==='SizeCategory'){const o={LARGE:3,MEDIUM:2,SME:1};const r12g=g.members.reduce((a,m)=>a+getR12(m),0);return o[getSizeCategory(r12g)]||0;}
    if(col==='CustName')return g.key;
    if(col==='Segment')return g.Segment||'';
    if(col==='Country')return g.Country||'';
    return g[col]??-Infinity;
  };
  groups.sort((a,b)=>{
    const va=sortVal(a),vb=sortVal(b);
    return typeof va==='string'?va.localeCompare(vb)*dir:(vb-va)*dir;
  });

  // Filter by status at group level
  if(G.statusFilter!=='ALL')groups=groups.filter(g=>g.Status===G.statusFilter||g.statuses.has(G.statusFilter));

  const body=document.getElementById('cust-table-body');
  if(!body)return;

  // Totals (over all base data, not grouped)
  const totInt25=data.reduce((a,r)=>a+r.Int_2025,0);
  const totInt26=data.reduce((a,r)=>a+r.Int_2026,0);
  const totChg=totInt26-totInt25;
  const totOrd25=data.reduce((a,r)=>a+(r.Ord_2025||0),0);
  const totOrd26=data.reduce((a,r)=>a+(r.Ord_2026||0),0);
  const totPct=totInt25?totChg/totInt25*100:null;
  const totOrdChg=totOrd26-totOrd25;
  const totOrdPct=totOrd25?totOrdChg/totOrd25*100:null;

  const ch=(l,c)=>`<th onclick="sortCustomers('${c}')">${l}${G.sortCol===c?(G.sortDir>0?' ↑':' ↓'):''}</th>`;

  // Render grouped status pills (mini pills for mixed groups)
  const groupStatusCell=g=>{
    if(g.members.length===1||g.statuses.size===1)return statusPill(g.Status);
    const counts={UP:0,DOWN:0,NEW:0,LOST:0,STABLE:0};
    for(const m of g.members)counts[m.Status]=(counts[m.Status]||0)+1;
    return Object.entries(counts).filter(([,n])=>n>0)
      .map(([s,n])=>`<span class="pill ${s.toLowerCase()}" style="font-size:9px;padding:1px 5px;margin-right:2px">${s[0]} ${n}</span>`).join('');
  };

  // Sub-rows for group members
  const memberRows=(g,gid)=>g.members.length<=1?'':g.members.map(r=>`
    <tr class="seg-cust-row" data-seg="${gid}" style="display:none">
      <td></td>
      <td style="padding-left:32px">
        <div style="display:flex;align-items:center;gap:8px">
          <div style="width:2px;height:18px;background:var(--border);border-radius:1px;flex-shrink:0"></div>
          ${statusPill(r.Status)}
          <span style="font-size:11px;font-weight:500;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:240px" title="${r.CustName}">${r.CustName}</span>
        </div>
      </td>
      <td style="font-size:9px">${sizePill(getR12(r))}</td>
      <td><span class="seg-pill ${segClass(r.Segment)}" style="font-size:9px">${r.Segment.split(' ')[0]}</span></td>
      <td style="font-size:11px;color:var(--text-tertiary)">${r.Country}</td>
      <td class="num" style="font-size:11px">${r.Int_2025?fmt(r.Int_2025):'—'}</td>
      <td class="num" style="font-size:11px">${r.Int_2026?fmt(r.Int_2026):'—'}</td>
      <td class="num ${r.ChangeAmt>0?'pos':'neg'}" style="font-size:11px">${r.ChangeAmt!==0?(r.ChangeAmt>0?'+':'')+fmt(r.ChangeAmt):'—'}</td>
      <td class="num ${r.ChangePct!=null&&r.ChangePct>0?'pos':'neg'}" style="font-size:11px">${r.ChangePct!=null?fmtPct(r.ChangePct):'—'}</td>
      <td class="num" style="font-size:11px">${r.Ord_2025||'—'}</td>
      <td class="num" style="font-size:11px">${r.Ord_2026||'—'}</td>
      <td class="num ${r.OrdChangeAmt>0?'pos':r.OrdChangeAmt<0?'neg':''}" style="font-size:11px">${r.OrdChangeAmt?(r.OrdChangeAmt>0?'+':'')+r.OrdChangeAmt:'—'}</td>
      <td class="num ${r.OrdChangePct!=null&&r.OrdChangePct>0?'pos':r.OrdChangePct!=null&&r.OrdChangePct<0?'neg':''}" style="font-size:11px">${r.OrdChangePct!=null?fmtPct(r.OrdChangePct):'—'}</td>
    </tr>`).join('');

  body.innerHTML=`
    <table>
      <thead>
        <tr class="total-row">
          <th class="label-cell" colspan="5">∑ Totalt — ${data.length} bolag / ${groups.length} koncerner</th>
          <th class="num">${fmt(totInt25)}</th>
          <th class="num">${fmt(totInt26)}</th>
          <th class="num ${totChg>=0?'pos':'neg'}">${(totChg>=0?'+':'')+fmt(totChg)}</th>
          <th class="num ${totPct!=null&&totPct>=0?'pos':'neg'}">${totPct!=null?fmtPct(totPct):'—'}</th>
          <th class="num">${totOrd25.toLocaleString('sv')}</th>
          <th class="num">${totOrd26.toLocaleString('sv')}</th>
          <th class="num ${totOrdChg>=0?'pos':'neg'}">${(totOrdChg>=0?'+':'')+totOrdChg.toLocaleString('sv')}</th>
          <th class="num ${totOrdPct!=null&&totOrdPct>=0?'pos':'neg'}">${totOrdPct!=null?fmtPct(totOrdPct):'—'}</th>
        </tr>
        <tr>
          <th style="width:28px"></th>
          ${ch('Status','Status')}
          ${ch('Storlek','SizeCategory')}
          ${ch('Bransch','Segment')}
          ${ch('Kund / Koncern','CustName')}
          ${ch('Intäkt '+G.p1label,'Int_2025')}
          ${ch('Intäkt '+G.p2label,'Int_2026')}
          ${ch('Int. förändring','ChangeAmt')}
          ${ch('Int. %','ChangePct')}
          ${ch('Ordrar '+G.p1label,'Ord_2025')}
          ${ch('Ordrar '+G.p2label,'Ord_2026')}
          ${ch('Ord. förändring','OrdChangeAmt')}
          ${ch('Ord. %','OrdChangePct')}
        </tr>
      </thead>
      <tbody>
        ${groups.map((g,gi)=>{
          const gid=`cg-${gi}`;
          const hasChildren=g.members.length>1;
          const isGrp=g.isGroup;
          return`
          <tr class="seg-header-row ${hasChildren?'':'no-expand'}" ${hasChildren?`onclick="toggleSegment('${gid}',this)"`:''}
              style="${hasChildren?'cursor:pointer':''}">
            <td style="text-align:center;font-size:12px;color:var(--text-tertiary);transition:transform 0.2s" id="chevron-${gid}">
              ${hasChildren?'▶':''}
            </td>
            <td>${groupStatusCell(g)}</td>
            <td>${sizePill(g.members.reduce((a,m)=>a+getR12(m),0))}</td>
            <td><span class="seg-pill ${segClass(g.Segment)}" style="font-size:10px">${g.Segment}</span></td>
            <td>
              <div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:240px" title="${g.key}">
                ${g.key}
              </div>
              ${isGrp?`<div style="font-size:9px;color:var(--text-tertiary);margin-top:1px">${g.members.length} bolag</div>`:''}
            </td>
            <td class="num">${g.Int_2025?fmt(g.Int_2025):'—'}</td>
            <td class="num">${g.Int_2026?fmt(g.Int_2026):'—'}</td>
            <td class="num ${g.ChangeAmt>0?'pos':'neg'}">${g.ChangeAmt!==0?(g.ChangeAmt>0?'+':'')+fmt(g.ChangeAmt):'—'}</td>
            <td class="num ${g.ChangePct!=null&&g.ChangePct>0?'pos':'neg'}">${g.ChangePct!=null?fmtPct(g.ChangePct):'—'}</td>
            <td class="num">${g.Ord_2025||'—'}</td>
            <td class="num">${g.Ord_2026||'—'}</td>
            <td class="num ${g.OrdChangeAmt>0?'pos':g.OrdChangeAmt<0?'neg':''}">${g.OrdChangeAmt?(g.OrdChangeAmt>0?'+':'')+g.OrdChangeAmt:'—'}</td>
            <td class="num ${g.OrdChangePct!=null&&g.OrdChangePct>0?'pos':g.OrdChangePct!=null&&g.OrdChangePct<0?'neg':''}">${g.OrdChangePct!=null?fmtPct(g.OrdChangePct):'—'}</td>
          </tr>
          ${memberRows(g,gid)}`;
        }).join('')}
      </tbody>
    </table>`;
  const ce=document.getElementById('cust-count');
  if(ce)ce.textContent=`${data.length} bolag · ${groups.length} koncerner/kunder`;
}

// ── Segments view ─────────────────────────────────────────────────────────
function renderSegments(){
  const data=getFiltered(),el=document.getElementById('view-segments');
  const segs=[...new Set(data.map(r=>r.Segment))];
  const sd=segs.map(seg=>{
    const sub=data.filter(r=>r.Segment===seg);
    const r25=sub.reduce((a,r)=>a+r.Int_2025,0),r26=sub.reduce((a,r)=>a+r.Int_2026,0);
    const up=sub.filter(r=>r.Status==='UP'),dn=sub.filter(r=>r.Status==='DOWN'),nw=sub.filter(r=>r.Status==='NEW'),ls=sub.filter(r=>r.Status==='LOST');
    const net=up.reduce((a,r)=>a+r.ChangeAmt,0)+dn.reduce((a,r)=>a+r.ChangeAmt,0)+nw.reduce((a,r)=>a+r.Int_2026,0)-ls.reduce((a,r)=>a+r.Int_2025,0);
    return{seg,r25,r26,net,up:up.length,dn:dn.length,nw:nw.length,ls:ls.length,count:sub.length};
  }).sort((a,b)=>Math.abs(b.net)-Math.abs(a.net));
  const maxA=Math.max(...sd.map(s=>Math.abs(s.net)));
  const segTot25=sd.reduce((a,s)=>a+s.r25,0);
  const segTot26=sd.reduce((a,s)=>a+s.r26,0);
  const segTotNet=sd.reduce((a,s)=>a+s.net,0);
  const segTotPct=segTot25?segTotNet/segTot25*100:0;

  el.innerHTML=`
    <div style="margin-bottom:20px">
      <div class="two-col">
        <div class="chart-card"><h3>Bransch — Nettointäktseffekt</h3><div style="position:relative;height:${Math.max(220,sd.length*32+40)}px"><canvas id="ch-seg-main"></canvas></div></div>
        <div class="chart-card"><h3>Bransch — Kunddistribution</h3><div style="position:relative;height:240px"><canvas id="ch-seg-pie"></canvas></div><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">${sd.slice(0,6).map((s,i)=>`<span style="display:flex;align-items:center;gap:4px;font-size:11px;color:var(--text-secondary)"><span style="width:9px;height:9px;border-radius:2px;background:${SEG_CHART_COLORS[i]};flex-shrink:0"></span>${s.seg.split(' ')[0]} ${s.count}</span>`).join('')}</div></div>
      </div>
    </div>
    <div class="table-wrap">
      <div class="table-toolbar">
        <h3>Bransch — Detaljerad analys</h3>
        <span style="font-size:11px;color:var(--text-tertiary)">Klicka på ett segment för att se underliggande kunder</span>
      </div>
      <table id="seg-table">
        <thead>
          <tr class="total-row">
            <th class="label-cell" colspan="2">∑ Totalt — ${sd.length} segment</th>
            <th class="num">${data.length} kunder</th>
            <th class="num">${fmt(segTot25)}</th>
            <th class="num">${fmt(segTot26)}</th>
            <th class="num ${segTotNet>=0?'pos':'neg'}">${(segTotNet>=0?'+':'')+fmt(segTotNet)}</th>
            <th class="num" style="color:var(--up)">${sd.reduce((a,s)=>a+s.up,0)}</th>
            <th class="num" style="color:var(--down)">${sd.reduce((a,s)=>a+s.dn,0)}</th>
            <th class="num" style="color:var(--new)">${sd.reduce((a,s)=>a+s.nw,0)}</th>
            <th class="num" style="color:var(--lost)">${sd.reduce((a,s)=>a+s.ls,0)}</th>
            <th class="num ${segTotPct>=0?'pos':'neg'}">${fmtPct(segTotPct)}</th>
          </tr>
          <tr>
            <th style="width:28px"></th>
            <th>Bransch</th>
            <th style="text-align:center">Kunder</th>
            <th style="text-align:right">Intäkt ${G.p1label}</th>
            <th style="text-align:right">Intäkt ${G.p2label}</th>
            <th style="text-align:right">Nettoeffekt</th>
            <th style="text-align:center">⬆ UP</th>
            <th style="text-align:center">⬇ DOWN</th>
            <th style="text-align:center">✦ NY</th>
            <th style="text-align:center">✕ BORTA</th>
            <th style="text-align:center">Trend</th>
          </tr>
        </thead>
        <tbody>
          ${sd.map((s,si)=>{
            const pct=s.r25?s.net/s.r25*100:0,bw=maxA>0?Math.abs(s.net)/maxA*100:0,bc=s.net>=0?'#1B5E35':'#C0392B';
            const segId=`seg-${si}`;
            // Build customer sub-rows for this segment
            const custRows=data.filter(r=>r.Segment===s.seg)
              .sort((a,b)=>b.Int_2026-a.Int_2026);
            const custHtml=custRows.map(r=>{
              const chg=r.ChangeAmt,pct2=r.ChangePct;
              return`<tr class="seg-cust-row" data-seg="${segId}" style="display:none">
                <td></td>
                <td style="padding-left:32px">
                  <div style="display:flex;align-items:center;gap:8px">
                    <div style="width:2px;height:20px;background:var(--border);border-radius:1px;flex-shrink:0"></div>
                    ${statusPill(r.Status)}
                    <span style="font-size:12px;font-weight:500;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px" title="${r.CustName}">${r.CustName}</span>
                    <span style="font-size:10px;color:var(--text-tertiary);flex-shrink:0">${r.Country}</span>
                  </div>
                </td>
                <td></td>
                <td class="num" style="font-size:11px">${r.Int_2025?fmt(r.Int_2025):'—'}</td>
                <td class="num" style="font-size:11px">${r.Int_2026?fmt(r.Int_2026):'—'}</td>
                <td class="num ${chg>=0?'pos':'neg'}" style="font-size:11px;font-weight:600">${chg!==0?(chg>0?'+':'')+fmt(chg):'—'}</td>
                <td class="num" style="font-size:11px" colspan="4">${pct2!=null?fmtPct(pct2):'—'}</td>
                <td></td>
              </tr>`;
            }).join('');
            return`<tr class="seg-header-row" onclick="toggleSegment('${segId}',this)" style="cursor:pointer">
              <td style="text-align:center;font-size:13px;color:var(--text-tertiary);transition:transform 0.2s" id="chevron-${segId}">▶</td>
              <td><span class="seg-pill ${segClass(s.seg)}">${s.seg}</span></td>
              <td class="num">${s.count}</td>
              <td class="num">${fmt(s.r25)}</td>
              <td class="num">${fmt(s.r26)}</td>
              <td class="num ${s.net>=0?'pos':'neg'}" style="font-weight:700">${(s.net>=0?'+':'')+fmt(s.net)}</td>
              <td class="num" style="color:var(--up)">${s.up}</td>
              <td class="num" style="color:var(--down)">${s.dn}</td>
              <td class="num" style="color:var(--new)">${s.nw}</td>
              <td class="num" style="color:var(--lost)">${s.ls}</td>
              <td style="min-width:80px">
                <div style="background:var(--bg3);border-radius:3px;height:6px;overflow:hidden"><div style="width:${bw.toFixed(1)}%;background:${bc};height:100%;border-radius:3px"></div></div>
                <div style="font-size:10px;color:${s.net>=0?'var(--up)':'var(--down)'};font-family:var(--mono);margin-top:2px;font-weight:600">${fmtPct(pct)}</div>
              </td>
            </tr>
            ${custHtml}`;
          }).join('')}
        </tbody>
      </table>
    </div>`;
  requestAnimationFrame(()=>{
    destroyChart('ch-seg-main');destroyChart('ch-seg-pie');
    G.charts['ch-seg-main']=new Chart(document.getElementById('ch-seg-main'),{type:'bar',data:{labels:sd.map(s=>s.seg.length>18?s.seg.slice(0,16)+'…':s.seg),datasets:[{data:sd.map(s=>s.net),backgroundColor:sd.map(s=>s.net>=0?'#1B5E35':'#C0392B'),borderRadius:4,borderSkipped:false}]},options:{indexAxis:'y',responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{grid:{color:'rgba(0,0,0,0.04)'},ticks:{color:'#8FA494',font:{size:10},callback:v=>fmtK(v)}},y:{grid:{display:false},ticks:{color:'#4A5C4E',font:{size:11}}}}}});
    G.charts['ch-seg-pie']=new Chart(document.getElementById('ch-seg-pie'),{type:'doughnut',data:{labels:sd.slice(0,6).map(s=>s.seg),datasets:[{data:sd.slice(0,6).map(s=>s.count),backgroundColor:SEG_CHART_COLORS.slice(0,6),borderWidth:3,borderColor:'#fff'}]},options:{responsive:true,maintainAspectRatio:false,cutout:'62%',plugins:{legend:{display:false}}}});
  });
}

function toggleSegment(segId, headerRow){
  const chevron=document.getElementById('chevron-'+segId);
  const custRows=document.querySelectorAll(`.seg-cust-row[data-seg="${segId}"]`);
  const isOpen=chevron.style.transform==='rotate(90deg)';
  if(isOpen){
    chevron.style.transform='';
    chevron.textContent='▶';
    headerRow.style.background='';
    custRows.forEach(r=>{r.style.display='none';});
  } else {
    chevron.style.transform='rotate(90deg)';
    chevron.textContent='▼';
    headerRow.style.background='var(--bring-green-lt)';
    custRows.forEach(r=>{r.style.display='';});
  }
}
function renderTrend(){
  const el=document.getElementById('view-trend');

  // Get unique options per dimension
  const allSegs=[...new Set(G.analysis.map(r=>r.Segment))].sort();
  const allLocs=[...new Set(G.analysis.map(r=>r.Lokasjon))].sort();
  const allCusts=[...new Set(G.analysis.map(r=>r.CustName))].sort();

  const dimOptions={
    segment:allSegs,
    location:allLocs,
    customer:allCusts.slice(0,200)
  };
  const dimLabels={segment:'Bransch',location:'Avdelning/Region',customer:'Kund'};
  const currentOptions=dimOptions[G.trendDim]||[];

  el.innerHTML=`
    <div class="trend-controls">
      <h3>Välj vad du vill analysera</h3>
      <div class="trend-control-row">
        <div class="trend-ctrl-group">
          <label>Visa trend per</label>
          <select class="trend-select" id="trend-dim-sel" onchange="setTrendDim(this.value)">
            <option value="segment" ${G.trendDim==='segment'?'selected':''}>Bransch</option>
            <option value="location" ${G.trendDim==='location'?'selected':''}>Avdelning / Region</option>
            <option value="customer" ${G.trendDim==='customer'?'selected':''}>Kund</option>
          </select>
        </div>
        <div class="trend-ctrl-group">
          <label>Välj ${dimLabels[G.trendDim]}</label>
          <select class="trend-select" id="trend-val-sel" size="1">
            <option value="">— välj —</option>
            ${currentOptions.map(o=>`<option value="${o}">${o}</option>`).join('')}
          </select>
        </div>
        <button class="trend-btn" onclick="addTrendSelection()">+ Lägg till</button>
        ${G.trendDim==='segment'?`<button class="trend-btn" style="background:var(--bring-green-lt);color:var(--bring-green);border-color:rgba(27,94,53,0.3)" onclick="addAllSegments()">✦ Välj alla branscher</button>`:""}
        <button class="trend-btn secondary" onclick="clearTrend()">Rensa allt</button>
      </div>
      ${G.trendSelections.length?`
        <div class="trend-tags">
          ${G.trendSelections.map((s,i)=>`
            <span class="trend-tag" style="border-color:${TREND_COLORS[i%TREND_COLORS.length]}40;background:${TREND_COLORS[i%TREND_COLORS.length]}12;color:${TREND_COLORS[i%TREND_COLORS.length]}">
              <span style="width:8px;height:8px;border-radius:50%;background:${TREND_COLORS[i%TREND_COLORS.length]};flex-shrink:0"></span>
              ${s}
              <button onclick="removeTrendSelection(${i})">×</button>
            </span>`).join('')}
        </div>`:''}
    </div>

    ${G.trendSelections.length===0?`
      <div class="trend-empty">
        <div class="trend-empty-icon">📈</div>
        <h3>Välj vad du vill se trend för</h3>
        <p style="font-size:13px;color:var(--text-tertiary);max-width:360px;margin:0 auto">Välj segment, avdelning eller kund i kontrollen ovan och klicka "+ Lägg till". Du kan jämföra flera på samma gång.</p>
      </div>`
    :renderTrendCharts()}
  `;
}

function setTrendDim(dim){
  G.trendDim=dim;
  G.trendSelections=[];
  renderTrend();
}

function addTrendSelection(){
  const val=document.getElementById('trend-val-sel')?.value;
  if(!val||G.trendSelections.includes(val))return;
  if(G.trendSelections.length>=8){alert('Max 8 val i taget.');return;}
  G.trendSelections.push(val);
  renderTrend();
  // Draw charts after render
  requestAnimationFrame(()=>drawTrendCharts());
}

function removeTrendSelection(i){
  G.trendSelections.splice(i,1);
  renderTrend();
  if(G.trendSelections.length>0)requestAnimationFrame(()=>drawTrendCharts());
}

function clearTrend(){
  G.trendSelections=[];
  renderTrend();
}

function addAllSegments(){
  const allSegs=[...new Set(G.analysis.map(r=>r.Segment))].sort();
  G.trendSelections=allSegs.slice(0,8);
  renderTrend();
  requestAnimationFrame(()=>drawTrendCharts());
}

function getSeriesData(sel){
  // For trend: always show by year (all years)
  return G.allYears.map(yr=>{
    let rows=G.rawRows.filter(r=>r.Year===yr);
    if(G.trendDim==='segment'){
      rows=rows.filter(r=>{
        if(!r.Customer)return false;
        const parts=r.Customer.split(' - ');
        const cname=parts.slice(1).join(' - ').trim()||r.Customer;
        return getSegment(cname)===sel;
      });
    } else if(G.trendDim==='location'){
      rows=rows.filter(r=>r.Lokasjon===sel);
    } else if(G.trendDim==='customer'){
      rows=rows.filter(r=>{
        if(!r.Customer)return false;
        const parts=r.Customer.split(' - ');
        const cname=parts.slice(1).join(' - ').trim()||r.Customer;
        return cname===sel;
      });
    }
    return rows.reduce((a,r)=>a+(r.Intäkter||0),0);
  });
}

function getMonthlySeriesData(sel){
  // Monthly series: all year-month combos
  const labels=[];
  const values=[];
  for(const ym of G.allMonths){
    const yr=Math.floor(ym/100),mo=ym%100;
    labels.push(`${MONTH_NAMES[mo-1]} ${yr}`);
    let rows=G.rawRows.filter(r=>r.Year===yr&&r.Month===mo);
    if(G.trendDim==='segment'){
      rows=rows.filter(r=>{if(!r.Customer)return false;const parts=r.Customer.split(' - ');const cname=parts.slice(1).join(' - ').trim()||r.Customer;return getSegment(cname)===sel;});
    } else if(G.trendDim==='location'){
      rows=rows.filter(r=>r.Lokasjon===sel);
    } else if(G.trendDim==='customer'){
      rows=rows.filter(r=>{if(!r.Customer)return false;const parts=r.Customer.split(' - ');const cname=parts.slice(1).join(' - ').trim()||r.Customer;return cname===sel;});
    }
    values.push(rows.reduce((a,r)=>a+(r.Intäkter||0),0));
  }
  return{labels,values};
}

function renderTrendCharts(){
  const hasMonths=G.allMonths.length>0;
  return`
    <div class="trend-kpi-grid" id="trend-kpis"></div>
    <div class="trend-chart-wrap">
      <div class="trend-chart-header">
        <div>
          <div class="trend-chart-title">Intäktsutveckling per ${G.trendDim==='segment'?'segment':G.trendDim==='location'?'avdelning':'kund'}</div>
          <div class="trend-chart-sub">${G.trendSelections.join(' · ')}</div>
        </div>
        ${hasMonths?`
        <div style="display:flex;gap:4px;margin-left:auto">
          <button class="trend-btn ${G.trendTimeAxis==='month'?'':'secondary'}" style="padding:5px 12px;font-size:11px" onclick="setTrendTimeAxis('month')">Månadsvy</button>
          <button class="trend-btn ${G.trendTimeAxis==='year'?'':'secondary'}" style="padding:5px 12px;font-size:11px" onclick="setTrendTimeAxis('year')">Årsvy</button>
        </div>`:''}
      </div>
      <div style="position:relative;height:320px"><canvas id="ch-trend-line"></canvas></div>
      <div class="trend-legend" id="trend-legend"></div>
    </div>
    <div class="two-col">
      <div class="trend-chart-wrap" style="margin-bottom:0">
        <div class="trend-chart-header">
          <div class="trend-chart-title" style="font-size:13px">${G.p1label} vs ${G.p2label} — Stapeldiagram</div>
        </div>
        <div style="position:relative;height:260px"><canvas id="ch-trend-bar"></canvas></div>
      </div>
      <div class="trend-chart-wrap" style="margin-bottom:0">
        <div class="trend-chart-header">
          <div class="trend-chart-title" style="font-size:13px">Fördelning ${G.p2label}</div>
        </div>
        <div style="position:relative;height:220px"><canvas id="ch-trend-doughnut"></canvas></div>
      </div>
    <div class="trend-chart-wrap">
      <div class="trend-chart-header">
        <div>
          <div class="trend-chart-title">Intäkt per år &mdash; linjegraf per år</div>
          <div class="trend-chart-sub">Varje linje = ett år &middot; X-axel = vald bransch/kund</div>
        </div>
      </div>
      <div style="position:relative;height:300px"><canvas id="ch-trend-yearly"></canvas></div>
      <div class="trend-legend" id="trend-legend-yearly"></div>
    </div>
    </div>`;
}

function setTrendTimeAxis(axis){
  G.trendTimeAxis=axis;
  renderTrend();
  requestAnimationFrame(()=>drawTrendCharts());
}

function drawTrendCharts(){
  if(!G.trendSelections.length)return;
  const sels=G.trendSelections;
  const years=G.allYears;
  const useMonths=G.trendTimeAxis==='month'&&G.allMonths.length>0;

  // Build line chart data
  let lineLabels, lineDatasets;
  if(useMonths){
    // All month labels from first series (same for all)
    const first=getMonthlySeriesData(sels[0]);
    lineLabels=first.labels;
    lineDatasets=sels.map((sel,i)=>{
      const{values}=getMonthlySeriesData(sel);
      return{label:sel,data:values,borderColor:TREND_COLORS[i%TREND_COLORS.length],backgroundColor:TREND_COLORS[i%TREND_COLORS.length]+'20',borderWidth:2.5,pointBackgroundColor:TREND_COLORS[i%TREND_COLORS.length],pointRadius:3,pointHoverRadius:5,fill:false,tension:0.3};
    });
  } else {
    lineLabels=years.map(String);
    lineDatasets=sels.map((sel,i)=>({
      label:sel,data:getSeriesData(sel),
      borderColor:TREND_COLORS[i%TREND_COLORS.length],backgroundColor:TREND_COLORS[i%TREND_COLORS.length]+'20',
      borderWidth:2.5,pointBackgroundColor:TREND_COLORS[i%TREND_COLORS.length],
      pointRadius:4,pointHoverRadius:6,fill:false,tension:0.3
    }));
  }

  // KPI cards
  const kpiEl=document.getElementById('trend-kpis');
  if(kpiEl){
    kpiEl.innerHTML=sels.map((sel,i)=>{
      const data=getSeriesData(sel);
      const v1=data[years.indexOf(G.yr1)]||0;
      const v2=data[years.indexOf(G.yr2)]||0;
      const chg=v2-v1,pct=v1?chg/v1*100:null;
      const color=TREND_COLORS[i%TREND_COLORS.length];
      return`<div class="trend-kpi" style="border-top:3px solid ${color}">
        <div class="kpi-label">${sel.length>22?sel.slice(0,20)+'…':sel}</div>
        <div class="kpi-val" style="color:${color}">${fmtK(v2)}</div>
        <div style="font-size:11px;margin-top:3px;color:${chg>=0?'var(--up)':'var(--down)'}">
          ${(chg>=0?'+':'')+fmtK(chg)} ${pct!=null?'('+fmtPct(pct)+')':''}
        </div>
        <div style="font-size:10px;color:var(--text-tertiary);margin-top:2px">${G.p1label}: ${fmtK(v1)} → ${G.p2label}: ${fmtK(v2)}</div>
      </div>`;
    }).join('');
  }

  // Legend
  const legendEl=document.getElementById('trend-legend');
  if(legendEl){legendEl.innerHTML=sels.map((sel,i)=>`<div class="trend-legend-item"><div class="trend-legend-dot" style="background:${TREND_COLORS[i%TREND_COLORS.length]}"></div>${sel}</div>`).join('');}

  const tickCfg={color:'#8FA494',font:{size:11}};
  const gridCfg={color:'rgba(0,0,0,0.04)'};

  // Line chart
  destroyChart('ch-trend-line');
  const lineEl=document.getElementById('ch-trend-line');
  if(lineEl){
    G.charts['ch-trend-line']=new Chart(lineEl,{
      type:'line',
      data:{labels:lineLabels,datasets:lineDatasets},
      options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>`${ctx.dataset.label}: ${fmt(ctx.parsed.y)} SEK`}}},scales:{x:{grid:gridCfg,ticks:{...tickCfg,maxTicksLimit:useMonths?18:undefined,maxRotation:useMonths?45:0}},y:{grid:gridCfg,ticks:{...tickCfg,callback:v=>fmtK(v)}}}}
    });
  }

  // Bar chart p1 vs p2
  destroyChart('ch-trend-bar');
  const barEl=document.getElementById('ch-trend-bar');
  if(barEl){
    const barDatasets=[
      {label:G.p1label,data:sels.map(sel=>{const d=getSeriesData(sel);return d[years.indexOf(G.yr1)]||0;}),backgroundColor:sels.map((_,i)=>TREND_COLORS[i%TREND_COLORS.length]+'80'),borderRadius:4,borderSkipped:false},
      {label:G.p2label,data:sels.map(sel=>{const d=getSeriesData(sel);return d[years.indexOf(G.yr2)]||0;}),backgroundColor:sels.map((_,i)=>TREND_COLORS[i%TREND_COLORS.length]),borderRadius:4,borderSkipped:false},
    ];
    G.charts['ch-trend-bar']=new Chart(barEl,{type:'bar',data:{labels:sels.map(s=>s.length>16?s.slice(0,14)+'…':s),datasets:barDatasets},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#4A5C4E',font:{size:11},boxWidth:12}}},scales:{x:{grid:{display:false},ticks:tickCfg},y:{grid:gridCfg,ticks:{...tickCfg,callback:v=>fmtK(v)}}}}});
  }

  // Doughnut p2
  destroyChart('ch-trend-doughnut');
  const dEl=document.getElementById('ch-trend-doughnut');
  if(dEl){
    const dVals=sels.map(sel=>{const d=getSeriesData(sel);return d[years.indexOf(G.yr2)]||0;});
    G.charts['ch-trend-doughnut']=new Chart(dEl,{type:'doughnut',data:{labels:sels,datasets:[{data:dVals,backgroundColor:sels.map((_,i)=>TREND_COLORS[i%TREND_COLORS.length]),borderWidth:3,borderColor:'#fff'}]},options:{responsive:true,maintainAspectRatio:false,cutout:'55%',plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>`${ctx.label}: ${fmtK(ctx.parsed)} SEK`}}}}});
  }

  // Yearly line chart — X axis = selections (branch/customer), each line = one year
  destroyChart('ch-trend-yearly');
  const yearlyEl=document.getElementById('ch-trend-yearly');
  if(yearlyEl){
    // For each year, compute revenue per selection
    const YEAR_COLORS=['#1B5E35','#1565C0','#C0392B','#D97706','#6A0080','#006064','#E65100','#33691E','#4E342E'];
    const yearlyDatasets=years.map((yr,yi)=>({
      label:String(yr),
      data:sels.map(sel=>{
        let rows=G.rawRows.filter(r=>r.Year===yr);
        if(G.trendDim==='segment'){
          rows=rows.filter(r=>{if(!r.Customer)return false;const parts=r.Customer.split(' - ');const cname=parts.slice(1).join(' - ').trim()||r.Customer;return getSegment(cname)===sel;});
        } else if(G.trendDim==='location'){
          rows=rows.filter(r=>r.Lokasjon===sel);
        } else {
          rows=rows.filter(r=>{if(!r.Customer)return false;const parts=r.Customer.split(' - ');const cname=parts.slice(1).join(' - ').trim()||r.Customer;return cname===sel;});
        }
        return rows.reduce((a,r)=>a+(r.Intäkter||0),0);
      }),
      borderColor:YEAR_COLORS[yi%YEAR_COLORS.length],
      backgroundColor:YEAR_COLORS[yi%YEAR_COLORS.length]+'20',
      borderWidth:2.5,
      pointBackgroundColor:YEAR_COLORS[yi%YEAR_COLORS.length],
      pointRadius:5,
      pointHoverRadius:7,
      fill:false,
      tension:0.3
    }));
    G.charts['ch-trend-yearly']=new Chart(yearlyEl,{
      type:'line',
      data:{labels:sels.map(s=>s.length>18?s.slice(0,16)+'…':s),datasets:yearlyDatasets},
      options:{
        responsive:true,maintainAspectRatio:false,
        interaction:{mode:'index',intersect:false},
        plugins:{
          legend:{display:true,position:'bottom',labels:{color:'#4A5C4E',font:{size:11},boxWidth:12,padding:16}},
          tooltip:{callbacks:{label:ctx=>`${ctx.dataset.label}: ${fmt(ctx.parsed.y)} SEK`}}
        },
        scales:{
          x:{grid:{color:'rgba(0,0,0,0.04)'},ticks:{...tickCfg,maxRotation:35}},
          y:{grid:gridCfg,ticks:{...tickCfg,callback:v=>fmtK(v)}}
        }
      }
    });
    // Sync legend
    const lyEl=document.getElementById('trend-legend-yearly');
    if(lyEl){lyEl.innerHTML=years.map((yr,yi)=>`<div class="trend-legend-item"><div class="trend-legend-dot" style="background:${YEAR_COLORS[yi%YEAR_COLORS.length]}"></div>${yr}</div>`).join('');}
  }
}

// ── Segment settings view ─────────────────────────────────────────────────
const ALL_SEGMENTS=['Industri & Tillverkning','Transport & Logistik','Livsmedel & Dryck','Mode & Textil','Emballage & Förpackning','Möbel & Inredning','Hälsa & Medicin','Bygg & Konstruktion','Energi','Handel & Detaljhandel','Trädgård & Utomhus','Övrigt'];

function renderSegmap(){
  const el=document.getElementById('view-segmap');
  // Get all unique customers from analysis
  const allCusts=[...new Map(G.analysis.map(r=>[r.CustName,r])).values()]
    .sort((a,b)=>a.CustName.localeCompare(b.CustName));

  const nOvrigt=allCusts.filter(r=>r.Segment==='Övrigt').length;
  const nMapped=Object.keys(G.customSegMap).length;
  const nTotal=allCusts.length;

  // Filter
  let visible=allCusts;
  if(G.segmapFilter==='ovrigt') visible=allCusts.filter(r=>r.Segment==='Övrigt');
  else if(G.segmapFilter==='mapped') visible=allCusts.filter(r=>G.customSegMap[r.CustName]);
  if(G.segmapSearch) visible=visible.filter(r=>r.CustName.toLowerCase().includes(G.segmapSearch.toLowerCase()));

  const segOpts=ALL_SEGMENTS.map(s=>`<option value="${s}">${s}</option>`).join('');

  el.innerHTML=`
    <div class="segmap-toolbar">
      <div>
        <h2>⚙ Branschinställningar</h2>
        <div class="segmap-info">Tilldela kunder rätt branschsegment. Sparas automatiskt i din webbläsare.</div>
      </div>
      <button class="segmap-btn" onclick="exportSegmap()">↓ Exportera CSV</button>
      <label class="segmap-btn" style="cursor:pointer">↑ Importera CSV<input type="file" accept=".csv" style="display:none" onchange="importSegmap(this)"></label>
      <button class="segmap-btn danger" onclick="clearSegmap()">Rensa alla</button>
    </div>

    <div class="table-wrap">
      <div class="table-toolbar" style="gap:8px">
        <h3>Kunder <span style="font-weight:400;color:var(--text-tertiary)">(${nTotal} st)</span></h3>
        <input class="segmap-search" placeholder="Sök kund…" oninput="segmapSearch(this.value)" value="${G.segmapSearch}">
      </div>

      <div class="segmap-stats">
        <div class="segmap-stat"><div class="segmap-stat-dot" style="background:var(--down)"></div>${nOvrigt} kunder i Övrigt</div>
        <div class="segmap-stat"><div class="segmap-stat-dot" style="background:var(--up)"></div>${nMapped} manuellt mappade</div>
        <div class="segmap-stat"><div class="segmap-stat-dot" style="background:var(--stable)"></div>${nTotal-nOvrigt} automatiskt klassade</div>
      </div>

      <div class="segmap-filter-row">
        ${[['all','Alla kunder'],['ovrigt','⚠ Övrigt (ej klassade)'],['mapped','✓ Manuellt mappade']].map(([v,l])=>`
          <button class="filter-btn ${G.segmapFilter===v?'active-all':''}" onclick="segmapFilter('${v}')">${l}</button>`).join('')}
      </div>

      <table class="segmap-table">
        <thead>
          <tr>
            <th style="width:36%">Kundnamn</th>
            <th style="width:8%">Land</th>
            <th style="width:14%">Status</th>
            <th style="width:12%;text-align:right">Intäkt ${G.p2label}</th>
            <th style="width:30%">Bransch</th>
          </tr>
        </thead>
        <tbody>
          ${visible.length===0?`<tr><td colspan="5" style="text-align:center;padding:32px;color:var(--text-tertiary)">Inga kunder matchar filtret</td></tr>`:''}
          ${visible.map(r=>{
            const isOvrigt=r.Segment==='Övrigt';
            const isMapped=!!G.customSegMap[r.CustName];
            const currentSeg=r.Segment;
            const custKey=r.CustName.replace(/'/g,"\\'");
            return`<tr class="${isOvrigt?'ovrigt-row':''}">
              <td>
                <div style="display:flex;align-items:center;gap:6px">
                  ${isMapped?'<span title="Manuellt mappad" style="color:var(--up);font-size:11px">✓</span>':isOvrigt?'<span title="Ej klassad" style="color:var(--sidebar-accent);font-size:11px">!</span>':'<span style="font-size:11px;color:var(--text-tertiary)">·</span>'}
                  <span style="font-weight:${isOvrigt?'600':'500'};color:${isOvrigt?'var(--text-primary)':'var(--text-secondary)'}">${r.CustName}</span>
                </div>
              </td>
              <td style="color:var(--text-tertiary)">${r.Country}</td>
              <td>${statusPill(r.Status)}</td>
              <td class="num" style="font-size:11px">${r.Int_2026?fmt(r.Int_2026):'—'}</td>
              <td>
                <select class="seg-select ${isMapped?'changed':''}"
                  onchange="setCustomSeg('${custKey}',this.value,this)"
                  title="${currentSeg}">
                  ${ALL_SEGMENTS.map(s=>`<option value="${s}" ${s===currentSeg?'selected':''}>${s}</option>`).join('')}
                </select>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      <div class="table-footer">
        <span>Visar ${visible.length} av ${allCusts.length} kunder</span>
        <span style="color:var(--bring-green);font-weight:600">${nMapped} mappade • ${nOvrigt} kvar i Övrigt</span>
      </div>
    </div>`;
}

function segmapSearch(v){G.segmapSearch=v;renderSegmap();}
function segmapFilter(v){G.segmapFilter=v;renderSegmap();}

function setCustomSeg(custName,seg,selectEl){
  const name=custName.replace(/\\'/g,"'");
  if(seg==='Övrigt'){
    delete G.customSegMap[name];
  } else {
    G.customSegMap[name]=seg;
  }
  saveCustomSegMap();
  // Update analysis row live
  const row=G.analysis.find(r=>r.CustName===name);
  if(row)row.Segment=seg;
  // Style the select
  if(selectEl){
    selectEl.classList.toggle('changed',seg!=='Övrigt');
  }
  // Refresh stats row
  renderSegmap();
}

function clearSegmap(){
  if(!confirm('Rensa alla manuella mappningar? Detta kan inte ångras.'))return;
  G.customSegMap={};
  saveCustomSegMap();
  // Re-apply auto segments
  for(const r of G.analysis) r.Segment=getSegment(r.CustName);
  renderSegmap();
}

function exportSegmap(){
  const rows=[['Kundnamn','Bransch'],...Object.entries(G.customSegMap)];
  const csv=rows.map(r=>r.map(v=>`"${v}"`).join(',')).join('\n');
  const a=document.createElement('a');
  a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv);
  a.download='segment_mappning.csv';a.click();
}

function importSegmap(input){
  const file=input.files[0];if(!file)return;
  const reader=new FileReader();
  reader.onload=e=>{
    const lines=e.target.result.split('\n').slice(1); // skip header
    let count=0;
    for(const line of lines){
      const parts=line.split(',').map(v=>v.replace(/^"|"$/g,'').trim());
      if(parts[0]&&parts[1]&&ALL_SEGMENTS.includes(parts[1])){
        G.customSegMap[parts[0]]=parts[1];
        const row=G.analysis.find(r=>r.CustName===parts[0]);
        if(row)row.Segment=parts[1];
        count++;
      }
    }
    saveCustomSegMap();
    alert(`${count} mappningar importerade.`);
    renderSegmap();
  };
  reader.readAsText(file);
  input.value='';
}

// ── Auto-fetch from SharePoint ────────────────────────────────────────────
// Direct download URL — SharePoint "download" endpoint derived from the share link
// 23 hours in ms

function setFetchProgress(msg){
  const el=document.getElementById('fetch-progress-text');
  if(el)el.textContent=msg;
}

function showFetchError(msg){
  const wrap=document.getElementById('auto-fetch-status');
  if(wrap)wrap.innerHTML=`
    <div style="padding:16px 24px;background:#fff3cd;border:1px solid #ffc107;border-radius:var(--radius);max-width:420px;text-align:center">
      <div style="font-size:18px;margin-bottom:8px">⚠️</div>
      <div style="font-size:13px;font-weight:600;color:#856404;margin-bottom:4px">Kunde inte hämta data automatiskt</div>
      <div style="font-size:12px;color:#856404">${msg}</div>
    </div>`;
  const statusText=document.getElementById('upload-status-text');
  if(statusText)statusText.textContent='Ladda upp filen manuellt för att fortsätta';
}

async 

function showLastUpdated(ts){
  const el=document.getElementById('last-updated');
  const btn=document.getElementById('refresh-btn');
  if(el){
    const d=new Date(ts);
    const pad=n=>String(n).padStart(2,'0');
    el.textContent=`Uppdaterad ${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    el.style.display='block';
  }
  if(btn)btn.style.display='block';
}

// ── Drag & drop ───────────────────────────────────────────────────────────
const hero=document.getElementById('upload-hero');
if(hero){
  hero.addEventListener('dragover',e=>{e.preventDefault();hero.classList.add('dragover');});
  hero.addEventListener('dragleave',()=>hero.classList.remove('dragover'));
  hero.addEventListener('drop',e=>{e.preventDefault();hero.classList.remove('dragover');const f=e.dataTransfer.files[0];if(f)handleFile(f);});
}

// Auto-fetch on page load
loadJsonData(false);

// ── Koncerninställningar ─────────────────────────────────────────────────────

function renderGroupmap(){
  const el=document.getElementById('view-groupmap');
  if(!el)return;

  // Build list of all customers with their current group assignment
  const allCusts=[...new Map(G.analysis.map(r=>[r.CustName,r])).values()]
    .sort((a,b)=>a.CustName.localeCompare(b.CustName,'sv'));

  // Collect all unique group names (static + auto + manual) for datalist
  const allGroups=[...new Set([
    ...G.analysis.map(r=>r.Group).filter(Boolean),
    ...Object.values(G.customGroupMap).filter(v=>v&&v!=='__NONE__'),
  ])].sort();

  const nManual=Object.keys(G.customGroupMap).length;
  const nInGroup=allCusts.filter(r=>r.Group).length;
  const nNone=allCusts.filter(r=>!r.Group).length;

  // Filter
  let visible=allCusts;
  if(G.groupmapFilter==='ingroup')  visible=allCusts.filter(r=>r.Group);
  if(G.groupmapFilter==='nogroup')  visible=allCusts.filter(r=>!r.Group);
  if(G.groupmapFilter==='manual')   visible=allCusts.filter(r=>G.customGroupMap[r.CustName]);
  if(G.groupmapSearch) visible=visible.filter(r=>
    r.CustName.toLowerCase().includes(G.groupmapSearch.toLowerCase())||
    (r.Group||'').toLowerCase().includes(G.groupmapSearch.toLowerCase())
  );

  // Update badge
  const badge=document.getElementById('groupmap-badge');
  if(badge){badge.style.display=nManual?'inline':'none';badge.textContent=nManual;}

  el.innerHTML=`
    <div class="segmap-toolbar">
      <div>
        <h2>🏢 Koncerninställningar</h2>
        <div class="segmap-info">Kontrollera och korrigera vilka bolag som grupperas ihop som koncern. Ändringar träder i kraft direkt.</div>
      </div>
      <button class="segmap-btn" onclick="exportGroupmap()">↓ Exportera CSV</button>
      <label class="segmap-btn" style="cursor:pointer">↑ Importera CSV<input type="file" accept=".csv" style="display:none" onchange="importGroupmap(this)"></label>
      <button class="segmap-btn danger" onclick="clearGroupmap()">Rensa manuella</button>
    </div>

    <div class="table-wrap">
      <div class="table-toolbar" style="gap:8px">
        <h3>Bolag <span style="font-weight:400;color:var(--text-tertiary)">(${allCusts.length} st)</span></h3>
        <input class="segmap-search" id="groupmap-search-input" placeholder="Sök bolag eller koncern…" oninput="groupmapSearch(this.value)" value="${G.groupmapSearch}">
      </div>

      <div class="segmap-stats">
        <div class="segmap-stat"><div class="segmap-stat-dot" style="background:var(--bring-green)"></div>${nInGroup} bolag i en koncern</div>
        <div class="segmap-stat"><div class="segmap-stat-dot" style="background:var(--text-tertiary)"></div>${nNone} enskilda bolag</div>
        <div class="segmap-stat"><div class="segmap-stat-dot" style="background:#1565C0"></div>${nManual} manuella ändringar</div>
      </div>

      <div class="segmap-filter-row">
        ${[['all','Alla bolag'],['ingroup','▤ I koncern'],['nogroup','◻ Enskilda'],['manual','✎ Manuellt ändrade']].map(([v,l])=>`
          <button class="filter-btn ${G.groupmapFilter===v?'active-all':''}" onclick="groupmapFilter('${v}')">${l}</button>`).join('')}
      </div>

      <datalist id="group-names-list">
        ${allGroups.map(g=>`<option value="${g}">`).join('')}
      </datalist>

      <table class="segmap-table">
        <thead>
          <tr>
            <th style="width:38%">Bolagsnamn</th>
            <th style="width:10%">Status</th>
            <th style="width:12%;text-align:right">Intäkt ${G.p2label}</th>
            <th style="width:36%">Koncern</th>
            <th style="width:4%"></th>
          </tr>
        </thead>
        <tbody>
          ${visible.length===0?`<tr><td colspan="5" style="text-align:center;padding:32px;color:var(--text-tertiary)">Inga bolag matchar filtret</td></tr>`:''}
          ${visible.map(r=>{
            const isManual=!!G.customGroupMap[r.CustName];
            const isRemoved=G.customGroupMap[r.CustName]==='__NONE__';
            const currentGroup=isRemoved?'':( r.Group||'');
            const ck=r.CustName.replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/"/g,'&quot;');
            return`<tr>
              <td>
                <div style="display:flex;align-items:center;gap:6px">
                  ${isManual?`<span title="Manuellt ändrad" style="color:#1565C0;font-size:11px">✎</span>`:`<span style="font-size:11px;color:var(--text-tertiary)">·</span>`}
                  <span style="font-weight:500;font-size:12px;color:var(--text-secondary)">${r.CustName}</span>
                </div>
              </td>
              <td>${statusPill(r.Status)}</td>
              <td class="num" style="font-size:11px">${r.Int_2026!=null?fmt(r.Int_2026):(r.Int_2025!=null?fmt(r.Int_2025):'—')}</td>
              <td>
                <input
                  class="segmap-search"
                  style="width:100%;font-size:12px;padding:4px 8px;${isManual?'border-color:rgba(21,101,192,0.5);background:rgba(21,101,192,0.04)':''}"
                  list="group-names-list"
                  value="${currentGroup}"
                  placeholder="Ange koncernnamn eller lämna tomt…"
                  onchange="setGroupOverride('${ck}', this.value.trim())"
                  onblur="setGroupOverride('${ck}', this.value.trim())"
                >
              </td>
              <td>
                ${isManual?`<button onclick="clearGroupOverride('${ck}')" title="Återställ till auto" style="background:none;border:none;cursor:pointer;color:var(--text-tertiary);font-size:14px;padding:2px 4px" onmouseover="this.style.color='var(--down)'" onmouseout="this.style.color='var(--text-tertiary)'">✕</button>`:''}
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>

    <div style="margin-top:16px;padding:12px 16px;background:var(--bg1);border:1px solid var(--border);border-radius:var(--radius);font-size:12px;color:var(--text-secondary);line-height:1.6">
      <strong style="color:var(--text-primary)">Hur det fungerar:</strong>
      Skriv ett koncernnamn i fältet för att flytta ett bolag till den koncernen (eller skapa en ny).
      Lämna fältet <em>tomt</em> och tryck Enter/Tab för att ta bort bolaget från dess nuvarande koncern.
      Klicka på <strong>✕</strong> för att återställa till automatisk gruppering.
    </div>`;
}

function setGroupOverride(custName, value){
  if(value===''){
    // Empty = explicitly remove from any group
    G.customGroupMap[custName]='__NONE__';
  } else {
    G.customGroupMap[custName]=value;
  }
  rebuildAfterGroupChange();
}

function clearGroupOverride(custName){
  delete G.customGroupMap[custName];
  rebuildAfterGroupChange();
}

function clearGroupmap(){
  if(!confirm('Rensa alla manuella koncernändringar?'))return;
  G.customGroupMap={};
  rebuildAfterGroupChange();
}

function rebuildAfterGroupChange(){
  // Re-apply group overrides to current analysis without full rebuild
  for(const row of G.analysis){
    // Reset group from static map first
    let autoGroup=null;
    const upper=row.CustName.toUpperCase();
    for(const gm of GROUP_MAP){
      if(gm.match.some(m=>upper.includes(m))){autoGroup=gm.group;break;}
    }
    row.Group=autoGroup;
  }
  // Re-apply auto-detect
  const STOPWORDS=new Set(['AKTIE','BOLAGET','AKTIEBOLAG','AKTIEBOLAGET','HANDELS','HANDELSBOLAG','KOMMANDIT','EKONOMISK','FORENING','FÖRENING','STIFTELSE','INVEST','HOLDING','FASTIGHET','FASTIGHETER','FINANS','KAPITAL','GRUPPEN','FÖRETAG','GROUP','GRUPP','NORDIC','SVERIGE','SWEDEN','SWEDISH','INTERNATIONAL','GLOBAL','EUROPE','EUROPEAN','LOGISTIC','LOGISTICS','TRADING','SALES','SUPPLY','CHAIN','SOLUTIONS','SOLUTION','SERVICES','SERVICE','PRODUCTS','PRODUCT','PRODUCTION','INDUSTRI','INDUSTRIES','NORTH','SOUTH','EAST','WEST','NORDEN','SCANDINAVIA','SCANDINAVIAN']);
  const rootWord=name=>{const words=name.toUpperCase().replace(/[^A-ZÅÄÖ0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>=5&&!STOPWORDS.has(w));return words[0]||null;};
  const cands={};
  for(const row of G.analysis){
    if(row.Group||G.customGroupMap[row.CustName])continue;
    const root=rootWord(row.CustName);if(!root)continue;
    if(!cands[root])cands[root]=[];cands[root].push(row);
  }
  for(const[,rows]of Object.entries(cands)){
    if(rows.length>=2){
      const shortest=rows.map(r=>r.CustName).sort((a,b)=>a.length-b.length)[0];
      for(const row of rows)row.Group=shortest+'-koncernen';
    }
  }
  // Apply manual overrides
  for(const row of G.analysis){
    const ov=G.customGroupMap[row.CustName];
    if(ov==='__NONE__')row.Group=null;
    else if(ov)row.Group=ov;
  }
  renderCurrentView();
  if(G.currentView!=='groupmap')renderGroupmap();
}

function buildGroupmapVisible(){
  const allCusts=[...new Map(G.analysis.map(r=>[r.CustName,r])).values()]
    .sort((a,b)=>a.CustName.localeCompare(b.CustName,'sv'));
  let visible=allCusts;
  if(G.groupmapFilter==='ingroup')  visible=allCusts.filter(r=>r.Group);
  if(G.groupmapFilter==='nogroup')  visible=allCusts.filter(r=>!r.Group);
  if(G.groupmapFilter==='manual')   visible=allCusts.filter(r=>G.customGroupMap[r.CustName]);
  if(G.groupmapSearch) visible=visible.filter(r=>
    r.CustName.toLowerCase().includes(G.groupmapSearch.toLowerCase())||
    (r.Group||'').toLowerCase().includes(G.groupmapSearch.toLowerCase())
  );
  return visible;
}

function updateGroupmapBadge(){
  const nManual=Object.keys(G.customGroupMap).length;
  const badge=document.getElementById('groupmap-badge');
  if(badge){badge.style.display=nManual?'inline':'none';badge.textContent=nManual;}
}

function updateGroupmapList(){
  const tbody=document.querySelector('#view-groupmap .segmap-table tbody');
  if(!tbody)return;
  const visible=buildGroupmapVisible();
  const allGroups=[...new Set([
    ...G.analysis.map(r=>r.Group).filter(Boolean),
    ...Object.values(G.customGroupMap).filter(v=>v&&v!=='__NONE__'),
  ])].sort();
  // Update datalist
  const dl=document.getElementById('group-names-list');
  if(dl) dl.innerHTML=allGroups.map(g=>`<option value="${g}">`).join('');
  if(visible.length===0){
    tbody.innerHTML=`<tr><td colspan="5" style="text-align:center;padding:32px;color:var(--text-tertiary)">Inga bolag matchar filtret</td></tr>`;
    return;
  }
  tbody.innerHTML=visible.map(r=>{
    const isManual=!!G.customGroupMap[r.CustName];
    const isRemoved=G.customGroupMap[r.CustName]==='__NONE__';
    const currentGroup=isRemoved?'':(r.Group||'');
    const ck=r.CustName.replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/"/g,'&quot;');
    return`<tr>
      <td>
        <div style="display:flex;align-items:center;gap:6px">
          ${isManual?`<span title="Manuellt ändrad" style="color:#1565C0;font-size:11px">✎</span>`:`<span style="font-size:11px;color:var(--text-tertiary)">·</span>`}
          <span style="font-weight:500;font-size:12px;color:var(--text-secondary)">${r.CustName}</span>
        </div>
      </td>
      <td>${statusPill(r.Status)}</td>
      <td class="num" style="font-size:11px">${r.Int_2026!=null?fmt(r.Int_2026):(r.Int_2025!=null?fmt(r.Int_2025):'—')}</td>
      <td>
        <input
          class="segmap-search"
          style="width:100%;font-size:12px;padding:4px 8px;${isManual?'border-color:rgba(21,101,192,0.5);background:rgba(21,101,192,0.04)':''}"
          list="group-names-list"
          value="${currentGroup}"
          placeholder="Ange koncernnamn eller lämna tomt…"
          onchange="setGroupOverride('${ck}', this.value.trim())"
          onblur="setGroupOverride('${ck}', this.value.trim())"
        >
      </td>
      <td>
        ${isManual?`<button onclick="clearGroupOverride('${ck}')" title="Återställ till auto" style="background:none;border:none;cursor:pointer;color:var(--text-tertiary);font-size:14px;padding:2px 4px" onmouseover="this.style.color='var(--down)'" onmouseout="this.style.color='var(--text-tertiary)'">✕</button>`:''}
      </td>
    </tr>`;
  }).join('');
}

function groupmapSearch(v){
  G.groupmapSearch=v;
  // Only re-render the tbody to preserve focus
  updateGroupmapList();
  updateGroupmapBadge();
}
function groupmapFilter(v){
  G.groupmapFilter=v;
  // Re-render filter buttons state
  document.querySelectorAll('#view-groupmap .segmap-filter-row .filter-btn').forEach(btn=>{
    btn.classList.remove('active-all');
  });
  event.target.classList.add('active-all');
  updateGroupmapList();
}

function exportGroupmap(){
  const rows=[['Kundnamn','Koncern'],...Object.entries(G.customGroupMap).map(([k,v])=>[k,v==='__NONE__'?'':v])];
  const csv=rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const a=document.createElement('a');a.href='data:text/csv;charset=utf-8,\uFEFF'+encodeURIComponent(csv);
  a.download='koncernmappning.csv';a.click();
}

function importGroupmap(input){
  const file=input.files[0];if(!file)return;
  const reader=new FileReader();
  reader.onload=e=>{
    const lines=e.target.result.split('\n').slice(1);
    for(const line of lines){
      const m=line.match(/^"?([^",]*)"?,?"?([^"]*)"?/);
      if(m&&m[1].trim()){
        const cust=m[1].trim(),grp=m[2].trim();
        G.customGroupMap[cust]=grp||'__NONE__';
      }
    }
    rebuildAfterGroupChange();
  };
  reader.readAsText(file,'UTF-8');
  input.value='';
}
