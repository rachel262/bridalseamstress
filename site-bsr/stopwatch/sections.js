// The Bridal Sewing Room stopwatch: sections for each garment. Shared by the stopwatch and the averages tool.
const SERVICES={
'Hem':{label:'Hem',parts:'Layer',layered:{first:'Main',second:{l:'Finish',o:['Cut only','Machine-rolled','Hand-rolled','Turned','Overlocked','Lace edge','Horsehair braid']},mainUsesAbove:1},stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'type',l:'Hem type',o:['Plain turned','Machine-rolled','Hand-rolled','Bagged (shell and lining together)','Faced','Overlocked and turned','Lace edge (cut and reattach)','Blind hem by hand','Beaded edge','Crinoline or tulle (net cut to length)']},
 {k:'hhb',l:'Add horsehair braid',o:['No','Yes']},
 {k:'fabric',l:'Fabric',o:['Satin or mikado','Chiffon or georgette','Tulle or net','Organza','Lace','Crepe','Stretch','Sequins or beading']},
 {k:'amount',l:'Amount taken up',t:'text',ph:'e.g. 8 cm or 3 in'},
 {k:'train',l:'Train',o:['No train','Short train','Long train','Train removed']},
 {k:'split',l:'Split or slit',o:['No','Yes, hem around it']}]},
'Bustle':{label:'Bustle',g:['WDA'],parts:'Layer',layered:{first:'Main',second:{l:'Bustle type',o:['Pin and sew','French (under)','American (over)','Ballroom or royal','Austrian','Simple lift'],def:'Pin and sew'}},hint:'Add a row for each layer you bustle (most dresses have 1 to 3) and pick the bustle type for each one.',stages:['Prep','Sew','Finish'],fields:[
 {k:'points',l:'Number of points',t:'number'},
 {k:'fasten',l:'Fastens with',o:['Hook and eye','Button and loop','Ribbon ties','Mixed']}]},
'Side seams':{label:'Side seams',parts:'Layer',layered:{},stages:['Prep','Sew','Press','Finish'],fields:[
 {k:'dir',l:'Take in or let out',o:['Take in','Let out']},
 {k:'amount',l:'Amount each side',t:'text',ph:'e.g. 1.5 cm or 5/8 in'},
 {k:'area',l:'Where',o:['Bodice only','Armpit to waist','Armpit to thigh','Bodice and skirt','Full length']},
 {k:'through',l:'Sewing through',o:['Plain fabric','Lace','Beading','Lace and beading']},
 {k:'boning',l:'Boning in the seam',o:['No','Yes']}]},
'Zip':{label:'Zip',parts:'Piece',stages:['Prep','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Replace zip','Insert new zip','Repair zip','Take in back through the zip']},
 {k:'type',l:'Zip type',o:['Invisible','Regular','Lapped','Exposed']},
 {k:'hook',l:'Hook and eye at the top',o:['No','Yes']},
 {k:'length',l:'Length',t:'text',ph:'e.g. 40 cm or 16 in'},
 {k:'lining',l:'Lining',o:['Lined','Unlined']}]},
'Straps':{label:'Straps',parts:'Strap',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Shorten','Shorten at adjuster','Take in width','Add new straps','Make from offcuts','Remove straps','Move or reposition']},
 {k:'style',l:'Strap style',o:['Thin','Wide','Off the shoulder','Halter','Cross back']}]},
'Sleeves':{label:'Sleeves',parts:'Sleeve',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Shorten','Taper','Take in','Add new sleeves','Remove sleeves']},
 {k:'style',l:'Sleeve style',o:['Long fitted','Bishop with cuff','Cap','Off the shoulder','Sheer tulle or mesh']}]},
'Cups':{label:'Cups',parts:'Pair',stages:['Sew'],def:{tacks:'3'},fields:[
 {k:'action',l:'Job',o:['Insert new','Remove','Tack in place','Build up for height']},
 {k:'into',l:'Sewn into',o:['Lining','Chiffon or sheer','Boned bodice']},
 {k:'tacks',l:'Tacks each cup',t:'number'}]},
'Boning':{label:'Boning',parts:'Channel',stages:['Prep','Cut','Sew','Finish'],fields:[
 {k:'action',l:'Job',o:['Add','Replace','Shorten','Remove']},
 {k:'method',l:'Method',o:['Machine','Hand sewn']},
 {k:'where',l:'Where',o:['Side seams','Centre front','Back','Through a sheer bodice']}]},
'Waist stay':{label:'Waist stay',parts:'Piece',stages:['Prep','Sew'],fields:[
 {k:'action',l:'Job',o:['Make and attach','Attach only','Adjust','Mini stay at top seam']},
 {k:'method',l:'Method',o:['Machine in the ditch','Hand tacked','Crochet chain']}]},
'Darts':{label:'Darts',parts:'Dart',stages:['Prep','Sew','Press','Finish'],fields:[
 {k:'where',l:'Where',o:['Bust','Back','Waist','Princess seams']},
 {k:'through',l:'Sewing through',o:['Plain fabric','Lace','Beading']}]},
'Corset back':{label:'Corset back',parts:'Piece',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'type',l:'Type',o:['Convert from zip','Add a modesty panel','From a kit','Replace loops']},
 {k:'loops',l:'Number of loops each side',t:'number'}]},
'Neckline':{label:'Neckline',parts:'Piece',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Raise','Lower','Reshape','Add an illusion panel','Add a modesty panel']},
 {k:'where',l:'Front or back',o:['Front','Back','Both']}]},
'Lace':{label:'Lace work',parts:'Piece',stages:['Prep','Sew','Finish'],fields:[
 {k:'action',l:'Job',o:['Move motifs','Add motifs','Repair lace','Cut and resew lace edge']},
 {k:'method',l:'Method',o:['Hand sewn','Machine sewn']},
 {k:'pieces',l:'Number of motifs',t:'number'}]},
'Applique':{label:'Appliqué',parts:'Piece',stages:['Prep','Sew','Finish'],fields:[
 {k:'method',l:'Method',o:['Hand sewn','Machine sewn','Glued then stitched']},
 {k:'size',l:'Size',o:['Small motifs','Large pieces','Edging or trim','Entire bodice']},
 {k:'pieces',l:'Number of motifs',t:'number'}]},
'Fastenings':{g:['WDA','FDA','Suit'],label:'Buttons and loops',parts:'Set',stages:['Prep','Sew','Finish'],fields:[
 {k:'type',l:'Type',o:['Buttons','Button loops','Buttonholes','Hooks and eyes','Snaps']},
 {k:'action',l:'Job',o:['Replace','Add','Move','Repair']},
 {k:'count',l:'How many',t:'number'}]},
'Lining':{label:'Lining',parts:'Layer',layered:{},stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Take in','Shorten','Replace','Add new lining']},
 {k:'where',l:'Where',o:['Bodice','Skirt','Full length']}]},
'Steam':{g:['WDA','FDA','Suit'],label:'Steam and press',parts:'Piece',stages:['Prep','Press','Finish'],fields:[
 {k:'garment',l:'Garment',o:['Wedding dress','Formal or bridesmaid dress','Veil','Jacket','Pants','Whole suit','Shirt','Other']},
 {k:'method',l:'Method',o:['Steam','Press','Steam and press']}]},
'Back in':{label:'Back in',parts:'Layer',layered:{},stages:['Prep','Sew','Press','Finish'],fields:[
 {k:'how',l:'How',o:['Through the zip','No zip (centre back seam)','Through a corset back']},
 {k:'amount',l:'Amount taken in',t:'text',ph:'e.g. 2 cm or 3/4 in'},
 {k:'through',l:'Sewing through',o:['Plain fabric','Lace','Beading']}]},
'Waist raise':{label:'Waist raise',parts:'Layer',layered:{},stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'amount',l:'Amount raised',t:'text',ph:'e.g. 3 cm or 1 in'},
 {k:'garment',l:'Garment',o:['Wedding dress','Formal dress','Day dress']}]},
'Princess seams':{label:'Princess seams',parts:'Seam',stages:['Prep','Sew','Press','Finish'],fields:[
 {k:'dir',l:'Take in or let out',o:['Take in','Let out']},
 {k:'where',l:'Where',o:['Front','Back','Front and back']},
 {k:'through',l:'Sewing through',o:['Plain fabric','Lace','Beading']}]},
'Gusset':{label:'Gusset',parts:'Gusset',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'where',l:'Where',o:['Bodice (armhole to waist)','Armhole to hem','Skirt']},
 {k:'layers',l:'Layers',o:['1 layer','2 layers','3 or more layers']}]},
'Split':{label:'Split',parts:'Split',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Add a split','Close a split','Raise or lower a split']},
 {k:'where',l:'Where',o:['Front','Side','Back']}]},
'Pockets':{label:'Pockets',parts:'Pocket',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Add in-seam pockets','Add patch pockets','Remove pockets','Repair pockets']}]},
'Booty':{label:'Booty tuck or scoop',parts:'Piece',stages:['Prep','Sew','Press','Finish'],fields:[
 {k:'type',l:'Type',o:['Booty tuck','Booty scoop']},
 {k:'layers',l:'Layers',o:['1 layer','2 layers','3 or more layers']}]},
'Sway back':{label:'Sway back',parts:'Layer',layered:{},stages:['Prep','Sew','Press','Finish'],fields:[
 {k:'amount',l:'Amount',t:'text',ph:'e.g. 2 cm or 3/4 in'}]},
'Beading':{label:'Beading',parts:'Area',stages:['Prep','Sew','Finish'],fields:[
 {k:'action',l:'Job',o:['Resew loose beading','Add beading','Remove and resew after an alteration']},
 {k:'size',l:'Size',o:['A few beads','Small area','Large area']}]},
'Mends':{g:['WDA','FDA','Suit'],label:'Mends',parts:'Piece',stages:['Prep','Sew','Press','Finish'],fields:[
 {k:'type',l:'Type',o:['Patch','Darn','Repair a seam','Repair a tear']}]},
'WDC':{label:'Dress clean (WDC)',g:['WDA'],parts:'Piece',stages:['Clean','Steam'],fields:[
 {k:'type',l:'Clean',o:['Spot clean','Hem clean','Full clean']}]},
'Other':{g:['WDA','FDA','Suit'],label:'Something else (type it)',parts:'Piece',stages:['Prep','Sew','Finish'],fields:[
 {k:'name',l:'What is it?',t:'text',ph:'e.g. Cape, hand-rolled hem'}]}
};

// named layers (hems): row 1 is the main skirt and uses the hem details above it
const LAYER_TYPES=['Main','Shell','Lining','Lace','Tulle','Stiff tulle or crinoline','Organza','Chiffon','Satin','Overlay','All layers together'];
const LAYER_ALIAS={'Main skirt':'Main','Tulle or net':'Tulle'};

// ---------- suits: jacket, pants, waistcoat and shirt ----------
const SUIT={
'J sleeves':{label:'Jacket sleeves',grp:'Jacket',parts:'Sleeve',def:{},stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Shorten from the cuff','Lengthen from the cuff','Shorten from the shoulder','Taper or narrow']},
 {k:'buttons',l:'Cuff buttons',o:['No buttons','Buttons only (no holes)','Working buttonholes','Move buttons up']},
 {k:'vent',l:'Sleeve vent',o:['No vent','Vent']},
 {k:'lining',l:'Lining',o:['Lined','Unlined']},
 {k:'amount',l:'Amount',t:'text',ph:'e.g. 2 cm or 3/4 in'}]},
'J body':{label:'Jacket take in or let out',grp:'Jacket',parts:'Seam',stages:['Prep','Sew','Press','Finish'],fields:[
 {k:'dir',l:'Take in or let out',o:['Take in','Let out']},
 {k:'where',l:'Where',o:['Side seams','Centre back seam','Side and back seams','Darts or front seams']},
 {k:'lining',l:'Lining',o:['Lined','Half lined','Unlined']},
 {k:'amount',l:'Amount',t:'text',ph:'e.g. 2 cm or 3/4 in'}]},
'J length':{label:'Jacket length',grp:'Jacket',parts:'Piece',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Shorten','Lengthen']},
 {k:'vents',l:'Vents',o:['No vents','Centre vent','Side vents']},
 {k:'pockets',l:'Pockets close to the hem',o:['No','Yes']},
 {k:'amount',l:'Amount',t:'text',ph:'e.g. 3 cm or 1 in'}]},
'J shoulders':{label:'Jacket shoulders',grp:'Jacket',parts:'Shoulder',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Narrow the shoulders','Take in at the shoulder seam','Remove shoulder pads','Replace shoulder pads','Square or drop a shoulder']}]},
'J collar':{label:'Jacket collar and lapels',grp:'Jacket',parts:'Piece',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Lower the collar (fix a gap)','Reshape the lapels','Replace undercollar felt','Shorten the collar']}]},
'J lining':{label:'Jacket lining',grp:'Jacket',parts:'Piece',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Repair','Replace sleeve lining','Replace body lining','Replace full lining']}]},
'J buttons':{label:'Jacket buttons',grp:'Jacket',parts:'Set',stages:['Prep','Sew','Finish'],fields:[
 {k:'action',l:'Job',o:['Move front button','Replace all buttons','Sew on loose buttons','Add buttonholes']},
 {k:'count',l:'How many',t:'number'}]},
'P hem':{label:'Pants hem',grp:'Pants',parts:'Leg',def:{},stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'type',l:'Hem type',o:['Blind hem by hand','Blind hem by machine','Cuffed (turn-ups)','Keep the original hem','Hem with heel tape','Remove cuffs']},
 {k:'break',l:'Break',o:['No break','Slight break','Full break']},
 {k:'lining',l:'Lined to the knee',o:['No','Yes']},
 {k:'amount',l:'Amount taken up',t:'text',ph:'e.g. 4 cm or 1.5 in'}]},
'P waist':{label:'Pants waist',grp:'Pants',parts:'Piece',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'dir',l:'Take in or let out',o:['Take in','Let out']},
 {k:'where',l:'Where',o:['Centre back seam','Side seams','Back and sides']},
 {k:'band',l:'Waistband',o:['Split back (easy)','Curtain waistband','Elastic or side adjusters','Plain band']},
 {k:'amount',l:'Amount',t:'text',ph:'e.g. 3 cm or 1 in'}]},
'P seat':{label:'Pants seat and crotch',grp:'Pants',parts:'Piece',stages:['Prep','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Take in the seat','Let out the seat','Shorten the rise','Repair the crotch seam']}]},
'P legs':{label:'Pants legs',grp:'Pants',parts:'Leg',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Taper','Take in the thighs','Let out the legs','Slim the whole leg']},
 {k:'where',l:'Where',o:['Knee down','Thigh to knee','Full leg']},
 {k:'seam',l:'Seam',o:['Inside leg','Outside leg','Both']}]},
'P zip':{label:'Pants zip (fly)',grp:'Pants',parts:'Piece',stages:['Prep','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Replace fly zip','Repair fly zip','Replace button fly']}]},
'W vest':{label:'Waistcoat',grp:'Waistcoat and shirt',parts:'Piece',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Take in the back','Take in the sides','Shorten','Adjust the back strap','Move buttons']},
 {k:'amount',l:'Amount',t:'text',ph:'e.g. 2 cm or 3/4 in'}]},
'S shirt':{label:'Shirt',grp:'Waistcoat and shirt',parts:'Piece',stages:['Prep','Cut','Sew','Press','Finish'],fields:[
 {k:'action',l:'Job',o:['Shorten sleeves','Take in the sides','Add back darts','Shorten the length','Move collar button']},
 {k:'cuffs',l:'Cuffs',o:['Button cuffs','French cuffs','Short sleeves']}]}
};
Object.keys(SUIT).forEach(k=>{SUIT[k].g=['Suit'];delete SUIT[k].def;SERVICES[k]=SUIT[k]});
// keep 'Other' last in the list
(()=>{const o=SERVICES.Other;delete SERVICES.Other;SERVICES.Other=o})();

// ---------- what is being altered ----------
// WDA = wedding dress alterations, FDA = formal dress alterations (bridesmaid, formal, evening, mother of the bride)
const GARMENTS={
 WDA:{label:'Wedding dress',short:'WDA',hint:'Hems, bustles, side seams, cups and the rest of the bridal list.'},
 FDA:{label:'Formal dress',short:'FDA',hint:'Bridesmaid, formal, evening and mother of the bride dresses. No bustle or dress clean.'},
 Suit:{label:'Suit',short:'Suit',hint:'Jacket, pants, waistcoat and shirt, kept apart from the dress list.'},
 Other:{label:'Something else',short:'Other',hint:'Veils, tops, skirts, kids wear or anything that does not fit above. Every section is on the list.'}};
const ANY_GROUP='Any garment';
function servicesFor(g){if(g==='Other')return Object.keys(SERVICES);return Object.keys(SERVICES).filter(k=>(SERVICES[k].g||['WDA','FDA']).includes(g))}
function groupOf(k,g){const S=SERVICES[k];if(S.grp)return S.grp;if(g==='Other')return (S.g&&S.g.length===3)?ANY_GROUP:'Dresses';return (S.g&&S.g.length===3&&g==='Suit')?ANY_GROUP:''}
// old jobs have no garment saved: work it out from their sections
function garmentOf(d){if(d&&GARMENTS[d.garment])return d.garment;const its=(d&&d.items)||[];if(its.some(i=>SERVICES[i.service]&&SERVICES[i.service].grp))return 'Suit';return 'WDA'}
