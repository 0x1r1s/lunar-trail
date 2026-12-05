// Lunar Trail: game content (phases, situations, surprises, cargo, crew, quiz).
// Edit this file to add or change content; js/engine.js holds the rules and js/game.js the screens and drawing.
// Choice calc(S) returns: budget, supplies, indep, science, support, days, imports, build, orbit, crewLoss, who, use,
// risk:{p, guard, text, saved, crew:-1 | supplies:-n}, flags, out, fact
// Loaded by index.html as a classic script, so its top-level names are shared with the other files.
'use strict';

const BACKGROUNDS=[
 {id:'director',name:'Agency Director',desc:'You hold the purse strings. More money to spend, but nothing special on your score.',budget:620,mult:1.0,tags:[['BUDGET $620M','good'],['SCORE x1.0','gold']]},
 {id:'engineer',name:'Chief Engineer',desc:'You know how to build. Machines made for the Moon cost you 15% less.',budget:480,mult:1.2,build:0.85,tags:[['BUDGET $480M','good'],['SCORE x1.2','gold'],['BUILDS -15%','ice']]},
 {id:'scientist',name:'Lead Scientist',desc:'You came for discovery. A tight budget, but every finding counts for more.',budget:420,mult:1.3,sci:1.25,tags:[['BUDGET $420M','good'],['SCORE x1.3','gold'],['SCIENCE +25%','sci']]},
];
const CREWDEF=[
 {job:'pilot',title:'Pilot',def:'Riley',col:'#6f9bd6',bonus:'Trips to orbit cost 30% less.'},
 {job:'geo',title:'Geologist',def:'Sam',col:'#f08a4b',bonus:'Science findings are worth 25% more.'},
 {job:'doc',title:'Doctor',def:'Maya',col:'#ff5a4a',bonus:'Risks to the crew are 15 points lower. A risk cut below 25% disappears.'},
 {job:'eng',title:'Engineer',def:'Kenji',col:'#e0b13a',bonus:'Machines cost 10% less to build.'},
];
const CARGO=[
 {k:'parts',name:'Spare parts',icon:'tool',cost:14,mass:2,max:2,desc:'Each unit fixes one breakdown (a stuck rover, a leak, quake damage, a jammed motor). Each unit also cuts the risk of machine failures by 15 points.'},
 {k:'rations',name:'Extra supplies',icon:'box',cost:10,mass:2,max:3,desc:'More air, water and food on board. Each unit adds 4% to your starting supplies, so none of it is wasted. But supplies are heavy.'},
 {k:'batt',name:'Extra batteries',icon:'batt',cost:8,mass:2,max:1,desc:'Rechargeable, so one set lasts the whole mission. It carries a solar-powered base through the lunar night and through eclipses.'},
 {k:'shelter',name:'Storm shelter kit',icon:'shield',cost:9,mass:2,max:1,desc:'Water-filled wall panels that block radiation. Every mission meets one solar storm, and it may come before your habitat is shielded.'},
 {k:'med',name:'Medical supplies',icon:'cross',cost:4,mass:1,max:2,desc:'Each unit cuts the risk of losing an injured astronaut by 15 points. One unit is used up treating a serious illness or radiation sickness.'},
 {k:'radio',name:'Backup radio',icon:'radio',cost:6,mass:1,max:2,desc:'Each unit rescues you from one communications problem: a lost link to Earth, or a delayed cargo flight.'},
 {k:'seeds',name:'Seeds and grow kits',icon:'leaf',cost:4,mass:1,max:1,desc:'Cuts the risk of a failed first crop by 15 points, and replants once if mould strikes.'},
];
const CARGO_BY=Object.fromEntries(CARGO.map(c=>[c.k,c])); const MASS_MAX=10;

const CORE={
 LANDING:{icon:'pin',title:'Pick a landing site',flag:'site',
  text:S=>'Your lander is circling the Moon. Mission control needs a decision: where do you build the base?',
  fact:{rim:'Near the south pole the Sun never climbs high. Some ridges stay lit more than 80% of the time, while crater floors beside them never see sunlight. That mix of power and ice is why Artemis is aiming for this region.',
        floor:'Permanently shadowed craters can drop below −230 °C, among the coldest places in the solar system. Machines need special design just to survive there.',
        mare:'All six Apollo landings were near the equator on the side facing Earth. Those sites are easier to reach, but each night there lasts about 14 Earth days.'},
  choices:[
   {tech:['psr'],label:'SUNLIT POLAR RIDGE',desc:'A high ridge on a crater rim near the south pole. Sunlight most of the time, with ice in the dark crater below. It is a narrow, tricky place to land.',
    calc:S=>({science:12,risk:{p:0.3,supplies:-5,budget:-10,guard:'parts',text:'The ridge is narrower than it looked. The lander clips a boulder: a tank is damaged and a landing leg needs repair.',saved:'The lander clips a boulder on the narrow ridge, but your spare parts fix the damage.'},flags:{site:'rim'},out:'You touch down on the ridge. The Sun skims the horizon, and the crater beside you is pitch black.',factKey:'rim'})},
   {tech:['psr'],label:'SHADOWED CRATER FLOOR',desc:'Land in permanent darkness, right on top of the ice. Science teams are thrilled, but heaters will eat into your supplies in every phase.',
    calc:S=>({budget:-30,supplies:-5,science:30,flags:{site:'floor'},out:'You land in total darkness on frozen ground. Everything needs heaters, and the cold eats into your supplies.',factKey:'floor'})},
   {tech:['apollo'],label:'EQUATORIAL PLAIN',desc:'Smooth, flat ground like the Apollo sites. A cheap, easy landing with Earth overhead for live TV, but two-week nights and no known ice.',
    calc:S=>({budget:35,science:8,support:10,flags:{site:'mare'},out:'A smooth landing on a wide lava plain, with Earth high overhead.',factKey:'mare'})},
  ]},
 POWER:{icon:'bolt',title:'Power up',flag:'power',
  text:S=>'The lander’s batteries will last three days. The base needs its own power supply.',
  choices:[
   {tech:['vsat'],label:S=>S.f.site==='floor'?'SOLAR ARRAYS UP ON THE RIM':'SOLAR ARRAYS',desc:S=>S.f.site==='floor'?'No sunlight ever reaches the crater floor. Put the panels up on the sunlit rim and run a long power cable down.':'Tall panels that turn to follow the Sun.',
    calc:S=> S.f.site==='floor'
      ? {budget:-65,build:1,indep:6,days:6,flags:{power:'solar',solar:1},out:'Robots string a cable up the crater wall to an array on the sunlit rim. Power flows down into the dark.',fact:'Sunlight never reaches the floor of a permanently shadowed crater. Real plans put solar arrays on the sunlit rim and send the power down by cable or by laser beam.'}
      : {budget:-28,build:1,indep:S.f.site==='rim'?12:9,flags:{power:'solar',solar:1},out:S.f.site==='rim'?'On the ridge, the panels catch sunlight almost around the clock.':'Plenty of power by day. The two-week night is going to be a problem.',fact:'At the poles the Sun sits on the horizon, so NASA is developing solar arrays that stand upright on tall masts and rotate to face it.'}},
   {tech:['fsp'],label:'SMALL NUCLEAR REACTOR',desc:'Steady power anywhere, day or night. It is expensive and slow to set up, and launching a reactor makes the public nervous. Later, it makes the oxygen furnace and the smelter 30% cheaper.',
    calc:S=>({budget:-120,build:1,supplies:4,indep:12,days:6,support:-8,flags:{power:'nuclear'},out:'The reactor hums along, in sunlight or darkness.',fact:'NASA’s Fission Surface Power project is developing small reactors for the Moon, with early designs around 40 kilowatts, enough for a small outpost.'})},
   {tech:['fuelcell'],label:'FUEL CELLS FROM EARTH',desc:'Cheap, quick, and they make drinking water as they run. But the power is weak, and fresh tanks must keep arriving.',
    calc:S=>({budget:0,supplies:12,imports:1,flags:{power:'weak'},out:'It works, but power is rationed and the base now depends on regular deliveries.',fact:'Apollo spacecraft ran on fuel cells and batteries. That was fine for a few days, but everything had to be carried from Earth.'})},
  ]},
 WATER:{icon:'drop',title:'Find water',flag:'water',
  text:S=>'Each astronaut needs several litres of water a day, and every kilogram launched from Earth costs a fortune.',
  choices:[
   {tech:S=>S.f.site==='mare'?['solarwind']:['icemining'],label:S=>S.f.site==='mare'?'BAKE WATER OUT OF THE SOIL':S.f.site==='floor'?'MINE THE ICE UNDERFOOT':'MINE THE CRATER ICE',
    desc:S=>S.f.site==='mare'?'There is no ice here. Heat tonnes of soil to release traces of hydrogen.':S.f.site==='floor'?'The ice is right under your boots. Dig it up and melt it.':'Send rovers down into the dark crater to dig up icy soil.',
    calc:S=> S.f.site==='mare'
      ? {budget:-30,build:1,supplies:6,indep:10,science:12,days:4,flags:{water:'soil'},out:'After weeks of baking soil you have a few bottles of water. It is not enough to live on.',fact:'Ordinary lunar soil holds only about 50 parts per million of hydrogen, left there by the solar wind. That is roughly half a litre of water per cubic metre of soil.'}
      : {budget:S.f.site==='floor'?-35:-55,build:1,supplies:S.f.site==='floor'?8:4,indep:S.f.site==='floor'?20:18,science:8,days:S.f.site==='floor'?4:10,risk:{p:S.f.site==='floor'?0.35:0.45,budget:-15,days:5,guard:'parts',text:'In the extreme cold a drill motor seizes. Replacing it costs money and weeks of work before any water flows.',saved:'A drill motor seizes in the cold, but your spare parts get it turning again.'},flags:{water:'ice'},out:'The first melted ice flows into the tanks. The crew toast with Moon water.',fact:'When NASA crashed the LCROSS probe into Cabeus crater in 2009, the debris was about 5.6% water ice by mass. Nobody has drilled it yet; that is a key goal of coming missions.'}},
   {label:'SHIP WATER FROM EARTH',desc:'Full tanks next week, with no risk. But you will pay for a refill flight in every phase from now on.',
    calc:S=>({budget:-25,supplies:30,imports:1,flags:{water:'import'},out:'The tanks are full, but every refill means another cargo flight.',fact:'Water is heavy. Landing one kilogram on the Moon takes many kilograms of rocket and propellant, which is the whole argument for using what is already there.'})},
   {tech:['eclss'],label:'RECYCLE EVERY DROP',desc:'Clean and reuse urine, sweat and humid air, like on the Space Station. Add a greenhouse later to close the loop and cut supply use.',
    calc:S=>({budget:-25,build:1,supplies:6,indep:12,flags:{water:'recycle'},out:'Yesterday’s coffee becomes tomorrow’s coffee. The crew try not to think about it.',fact:'The International Space Station now recovers about 98% of its water, including from urine and sweat.'})},
  ]},
 AIR:{icon:'air',title:'Make air',flag:'air',
  text:S=>'The oxygen tanks are running down. Oxygen is also the heaviest part of rocket propellant.',
  choices:[
   {tech:['electrolysis'],label:'SPLIT WATER',desc:S=>S.f.water==='ice'?'Use electricity to split your Moon ice into oxygen and hydrogen.':'Use electricity to split water into oxygen and hydrogen. You have no ice supply, so there is little water to spare.',
    calc:S=> S.f.water==='ice'
      ? {budget:-35,build:1,supplies:S.f.power==='weak'?6:12,indep:S.f.power==='weak'?5:10,flags:{air:'split',fuel:1},out:'Your ice becomes air to breathe, plus hydrogen and oxygen for rocket propellant.',fact:'Water is 89% oxygen and 11% hydrogen by mass. Burned together in a rocket engine they turn back into water vapour, so Moon ice can become rocket propellant.'}
      : {budget:-35,build:1,supplies:5,indep:3,flags:{air:'split'},out:'It works, but you have very little spare water to split.',fact:'Water is 89% oxygen and 11% hydrogen by mass. Splitting it only makes sense on the Moon if you have a local supply of ice.'}},
   {tech:['mre','ilmenite'],label:'OXYGEN FROM MOON DUST',desc:S=>S.f.power==='weak'?'Melt the soil and pull the oxygen out with electricity. It needs far more power than your fuel cells can give.':'Melt the soil and pull the oxygen out with electricity. Needs a lot of power.',
    calc:S=> S.f.power==='weak'
      ? {budget:-75,build:1,supplies:4,indep:4,days:5,flags:{air:'dust'},out:'The furnace keeps tripping the power supply. It barely runs.',fact:'Lunar soil is about 40–45% oxygen by mass, locked inside minerals. Getting it out means heating rock past 1,600 °C, which takes a great deal of power.'}
      : {budget:-75,build:1,supplies:10,indep:16,science:5,days:5,risk:{p:0.35,budget:-12,days:4,guard:'parts',text:'The furnace lining cracks on its first full run. A new one has to be flown up, at your cost.',saved:'The furnace lining cracks, but your spare parts have it running again in a day.'},flags:{air:'dust',fuel:1},out:'Grey dust goes in, oxygen comes out, and molten metal is left behind.',fact:'Lunar soil is about 40–45% oxygen by mass, locked inside minerals. Molten regolith electrolysis frees it and leaves iron, silicon and aluminium as by-products.'}},
   {tech:['o2tanks'],label:'OXYGEN TANKS FROM EARTH',desc:'Simple, safe and here next week. But it is one more thing to pay to ship in every phase.',
    calc:S=>({budget:-25,supplies:22,imports:1,flags:{air:'import'},out:'Fresh tanks arrive on the next cargo lander.',fact:'Each astronaut breathes roughly 0.8 kg of oxygen a day. For a crew of four, that is more than a tonne a year.'})},
  ]},
 SHELTER:{icon:'home',title:'Build a home',flag:'home',
  text:S=>'The crew are still living in the lander. They need a real home, and the Moon has no air or magnetic field to block radiation.',
  choices:[
   {tech:['shield'],label:'BURY THE HABITAT',desc:'Pile two to three metres of soil on top. Cheap and safe, but a week of slow, dusty work.',
    calc:S=>({budget:-15,build:1,indep:9,days:5,flags:{home:'buried',shield:1},out:'After weeks of digging, the habitat disappears under a mound of grey soil.',fact:'About 2 to 3 metres of lunar soil blocks most space radiation and tiny meteorites. It is free and it is everywhere.'})},
   {tech:['inflatable'],label:'INFLATABLE HABITAT',desc:'Roomy, comfortable and ready in two days. But its thin walls lose heat in every phase and will not stop a solar storm.',
    calc:S=>({budget:-20,supplies:4,science:4,support:6,flags:{home:'inflatable'},out:'In two days the crew have more room than they have had since leaving Earth.',fact:'Inflatable modules pack small and expand in space. A test module called BEAM has been attached to the Space Station since 2016.'})},
   {tech:S=>S.f.site==='mare'?['lavatube']:['sinter'],label:S=>S.f.site==='mare'?'MOVE INTO A LAVA TUBE':'BUILD A BRICK SHELL',
    desc:S=>S.f.site==='mare'?'A natural cave left by ancient lava, with a thick rock roof. Nobody has explored one.':'Bake soil into bricks and build a shield wall around the habitat. Every later building costs 20% less.',
    calc:S=> S.f.site==='mare'
      ? {budget:-35,science:20,support:5,flags:{home:'cave',shield:1},risk:{p:0.5,crew:-1,guard:'med',text:'A rockfall during the descent injures {name}, who has to return to Earth.',saved:'A rockfall injures {name}, but your medical supplies get them back on their feet.'},out:'The crew set up home under a roof of solid rock.',fact:'Orbiters have photographed deep pits on the lunar plains. In 2024, radar data showed that one in the Sea of Tranquillity opens into a cave, probably an old lava tube.'}
      : {budget:-55,build:1,indep:11,days:6,flags:{home:'brick',shield:1,bricks:1},out:'The first building made on the Moon, from the Moon, stands around your habitat.',fact:'Heating lunar soil to about 1,100 °C fuses it into bricks as strong as concrete, with no water or cement needed.'}},
  ]},
 FOOD:{icon:'leaf',title:'Feed the crew',flag:'food',
  text:S=>'Packaged meals are running low, and everyone is tired of them.',
  choices:[
   {tech:['greenhouse'],label:'BUILD A GREENHOUSE',desc:S=>S.f.power==='weak'?'Grow real crops under LED lamps. Your rationed power will limit how much light they get.':S.f.site==='floor'?'Grow real crops under LED lamps. There is no sunlight to pipe in down here.':'Grow real crops with piped sunlight and LED lamps.',
    calc:S=> S.f.power==='weak'
      ? {budget:-55,build:1,supplies:6,indep:8,days:6,flags:{food:'farm'},out:'The plants grow slowly under rationed light, but they grow.',fact:'Plants need a lot of light. On the Moon, greenhouses would be buried for protection, with sunlight piped in by fibre optics or replaced by power-hungry LEDs.'}
      : {budget:-60,build:1,supplies:10,indep:15,science:5,support:5,days:8,risk:{p:0.4,supplies:-8,guard:'seeds',text:'The first crop wilts under the wrong mix of light. It takes weeks to start again.',saved:'The first crop wilts, but you replant straight away with your spare seeds.'},flags:{food:'farm'},out:'Six weeks later the crew eat the first salad grown on another world.',fact:'Astronauts have grown and eaten lettuce, radishes and chilli peppers on the Space Station. Plants also turn the crew’s carbon dioxide back into oxygen.'}},
   {tech:['spacefood'],label:'MORE PACKAGED FOOD',desc:'A year of meals, guaranteed. The crew will grumble, and you will pay for deliveries in every phase.',
    calc:S=>({budget:-25,supplies:28,imports:1,support:-3,flags:{food:'import'},out:'Pallets of freeze-dried dinners arrive. Nobody cheers.',fact:'Space food has to stay edible for years without a fridge. Over long missions its vitamins slowly break down, one reason NASA studies fresh crops.'})},
   {tech:['greenhouse'],label:'A SMALL SALAD GARDEN',desc:'A few trays of fast crops to go with the packaged meals.',
    calc:S=>({budget:-20,build:1,supplies:10,indep:8,science:3,support:3,flags:{food:'garden'},out:'Fresh leaves on the menu twice a week. Morale jumps.',fact:'The Space Station’s Veggie garden is about the size of a carry-on suitcase. Astronauts say tending plants is good for the mind as well as the menu.'})},
  ]},
 INDUSTRY:{icon:'factory',title:'Start making things',flag:'ind',
  text:S=>'Spare parts take months to arrive. Your engineers want to start making things from Moon dust.',
  choices:[
   {tech:['sinter','pad'],label:'BRICKS AND A LANDING PAD',desc:S=>'Bake soil into bricks and pave the landing zone.'+(S.f.bricks?'':' Later buildings cost 20% less.'),
    calc:S=>({budget:-25,build:1,supplies:3,indep:10,days:3,flags:{ind:'pad',bricks:1},out:'The next lander sets down on a smooth brick pad, without a dust storm.',fact:'NASA is funding work on robots that could build landing pads, roads and shelters on the Moon by melting or 3D-printing the soil itself.'})},
   {tech:['mre'],label:'METAL AND SOLAR PANELS',desc:S=>S.f.power==='weak'?'Smelt the soil for iron, aluminium and silicon. It needs far more power than you have.':'Smelt the soil for iron, aluminium and silicon, then make your own panels.',
    calc:S=> S.f.power==='weak'
      ? {budget:-85,build:1,indep:8,days:8,flags:{ind:'smelter'},out:'The smelter needs more power than you can give it. It runs for an hour a day.',fact:'Smelting rock is power-hungry work. An industrial base on the Moon needs a strong power supply before anything else.'}
      : {budget:-75,build:1,indep:18,days:8,flags:{ind:'smelter',solar:1},out:S.f.site==='floor'?'The first solar panel made from Moon dust is hauled up to the sunlit rim.':'The first solar panel made from Moon dust clicks into place.',fact:'Blue Origin’s Blue Alchemist project has made working solar cells from simulated lunar soil, purifying the silicon to over 99.999%.'}},
   {label:'KEEP ORDERING FROM EARTH',desc:'Proven parts, no delay and no risk. You stay dependent on Earth, and pay for it in every phase.',
    calc:S=>({budget:-25,supplies:16,imports:1,flags:{ind:'import'},out:'The parts are perfect and the base keeps running. It still cannot make a single bolt of its own.',fact:'A cargo flight reaches the Moon in a few days, but planning, building and launching one takes months or years.'})},
  ]},
 FUTURE:{icon:'flag',title:'What the base becomes',flag:'end',
  text:S=>'The base is running. Headquarters asks what it should become.',
  choices:[
   {tech:['depot'],label:'A REFUELLING STATION',desc:S=>S.f.fuel?'Sell propellant to landers and ships heading for deep space.':'Sell propellant to passing ships. You make no oxygen or hydrogen of your own, so there will be little to sell.',
    calc:S=> S.f.fuel
      ? {budget:150,indep:12,support:3,flags:{end:'fuel'},out:'The first customer lands with empty tanks and leaves with full ones.',fact:'Leaving the Moon takes far less energy than leaving Earth. Propellant made there could refuel ships bound for Mars.'}
      : {budget:15,flags:{end:'fuel'},out:'Without your own supply of oxygen and hydrogen, there is very little to sell.',fact:'A propellant business needs a local source of oxygen and hydrogen, which means ice or oxygen from the soil.'}},
   {tech:['he3'],label:'A HELIUM-3 MINE',desc:S=>S.f.power==='weak'?'Harvest a rare gas from the soil. The harvester needs more power than you have.':'Harvest a rare gas from the soil and ship it home.',
    calc:S=> S.f.power==='weak'
      ? {budget:-30,build:1,science:10,flags:{end:'he3'},out:'The harvester needs more power than you have. It collects a few milligrams.',fact:'Helium-3 makes up only about 10 parts per billion of lunar soil, so mining it means processing enormous amounts of dirt.'}
      : {budget:110,science:15,support:5,risk:{p:0.55,budget:-70,guard:'parts',text:'The harvester’s drive fails in the first month. Most of the helium-3 you promised never ships.',saved:'The harvester’s drive fails, but your spare parts keep the shipments flowing.'},flags:{end:'he3'},out:'The first capsule of lunar helium-3 lands on Earth, bound for a quantum computing lab.',fact:'Helium-3 makes up only about 10 parts per billion of lunar soil. It is so rare on Earth, and so useful for cooling quantum computers, that companies already have buyers lined up.'}},
   {tech:['science'],label:'A SCIENCE OUTPOST',desc:'Telescopes, drills and labs. No income, but a lot of discovery.',
    calc:S=>({budget:-50,science:24,support:6,flags:{end:'science'},out:'Your instruments start answering questions people have asked for centuries.',fact:'The Moon’s craters keep a record of the early solar system that Earth’s weather has erased, and its far side is shielded from our radio noise, ideal for telescopes.'})},
  ]},
};

const CORE_ORDER=['LANDING','POWER','WATER','AIR','SHELTER','FOOD','INDUSTRY','FUTURE'];

const SITS={
 dust:{key:'DUSTY PANELS',tech:['dusttech'],icon:'alert',title:'Dust on everything',
  text:S=>'Fine dust kicked up by the landing has coated the '+(S.f.power==='nuclear'?'reactor’s radiators':'power system')+'. Output is down by a third.',
  fact:'Lunar dust is sharp, clingy and electrically charged. It wore through Apollo spacesuit layers and jammed zips. In 2025, a NASA dust shield that shakes dust off with electric fields was tested on the Moon.',
  choices:[
   {label:'SEND THE CREW OUT TO BRUSH',desc:'A long spacewalk with soft brushes.',calc:S=>({days:1,risk:{p:0.4,crew:-1,guard:'med',text:'{name} tears a glove seal on a sharp edge and has to return to Earth.',saved:'{name} tears a glove seal, but your medical supplies treat the injury on the spot.'},out:'Three dusty hours later, power is back to normal.'})},
   {label:'BUILD A CLEANING ROBOT',desc:'A small rover with brushes and an electric dust shield.',calc:S=>({budget:-35,build:1,days:2,indep:1,out:'The little robot becomes the hardest-working member of the base.'})},
   {label:'LIVE WITH LESS POWER',desc:'Turn down the heaters and wait.',calc:S=>({supplies:-5,out:'The base gets by on two-thirds power. It is cold, and the air recyclers struggle.'})},
  ]},
 stuck:{key:'STUCK ROVER',icon:'alert',title:'The rover is stuck',
  text:S=>'The cargo rover has sunk up to its axles in soft soil on a slope, with a week of supplies on board.',
  fact:'Lunar soil can be loose and deep, especially on crater slopes. NASA’s VIPER rover was designed to lift and sweep each wheel separately so it could “swim” out of soft soil.',
  choices:[
   {label:'DIG IT OUT BY HAND',desc:'Two astronauts with shovels.',calc:S=>({days:3,supplies:-2,out:'Three exhausting days later the rover rolls free.'})},
   {label:'WINCH IT WITH THE LANDER',desc:'Use the lander’s cable and some spare hardware.',calc:S=> S.cargo.parts>0 ? {use:'parts',out:'Your spare parts make a perfect winch anchor. The rover is out in an hour.'} : {budget:-12,days:1,risk:{p:0.35,supplies:-8,text:'The improvised anchor rips out and the rover rolls over. Half its cargo is lost.'},out:'It works, but the improvised anchor bends a landing leg that will need repair.'}},
   {label:'LEAVE IT',desc:'Unload what you can carry and abandon the rover.',calc:S=>({supplies:-4,support:-2,out:'The rover stays where it is, a monument to soft ground.'})},
  ]},
 blast:{key:'INCOMING LANDER',tech:['pad'],icon:'alert',title:'Cargo lander inbound',
  text:S=>'A cargo lander arrives tomorrow. Its engine will blast dust and gravel at everything you have built.',
  fact:'With no air to slow it, dust blasted by a rocket engine flies at over a kilometre per second. Apollo 12’s exhaust sandblasted an old probe more than 150 metres away.',
  choices:[
   {label:'LAND IT A KILOMETRE AWAY',desc:'Safe, but everything must be hauled back by rover.',calc:S=>({days:1,budget:-10,out:'The base is untouched. The crew spend a long day hauling crates.'})},
   {label:'BUILD A SOIL WALL',desc:'Five days of shovelling, but the wall will protect every landing from now on.',calc:S=>({days:6,supplies:-2,indep:2,out:'The wall takes the blast. You will use it for every landing from now on.'})},
   {label:'LAND IT CLOSE AND HOPE',desc:'It saves days of hauling.',calc:S=>({risk:{p:0.35,supplies:-8,budget:-15,support:-3,text:'Gravel shreds a radiator and cracks a tank. You lose supplies, and the repair bill is steep.'},out:'The dust settles. By luck, nothing important was hit.'})},
  ]},
 storm:{key:'SOLAR STORM',tech:['stormtech'],icon:'storm',title:'Solar storm warning',
  text:S=>'ALERT. A huge flare has erupted on the Sun, and a storm of radiation will arrive within the hour. Two astronauts are outside finishing an experiment.',
  fact:'In August 1972, between Apollo 16 and Apollo 17, one of the strongest solar storms on record hit. Astronauts on the surface could have received a dangerous dose within hours.',
  choices:[
   {label:'EVERYONE INSIDE',desc:'Stop work and wait it out in the habitat.',
    calc:S=> S.f.shield ? {supplies:-3,days:2,out:'Under their shielding, the crew wait safely for two days while the storm passes.'}
      : S.cargo.shelter>0 ? {supplies:-3,days:2,use:'shelter',out:'The crew bolt together the storm shelter kit and sit out the storm behind its water-filled walls.'}
      : S.cargo.med>0 ? {supplies:-4,days:5,use:'med',support:-3,out:'The thin walls don’t stop enough radiation. One astronaut falls ill, but with your medical supplies the doctor nurses them back to health on the Moon.'}
      : {supplies:-3,days:2,crewLoss:1,out:'The thin walls don’t stop enough radiation. {name} takes too high a dose and has to return to Earth.'}},
   {label:'FINISH THE EXPERIMENT',desc:'The data is priceless. It should only take forty minutes.',
    calc:S=>({science:10,risk:{p:0.7,crew:-1,text:'The storm arrives early. {name} takes a high dose of radiation and has to return to Earth.'},out:'The experiment is finished and the samples are safe.'})},
   {label:'EVACUATE TO ORBIT',desc:'Launch everyone to safety behind the Moon. Costly.',
    calc:S=>({budget:-35,orbit:1,supplies:-4,days:4,support:-3,out:'The crew ride out the storm in orbit, then land again. Safe, but it used a lot of propellant.'})},
  ]},
 leak:{key:'METEORITE HIT',tech:['whipple'],icon:'alert',title:'A hole in the tank',
  text:S=>'A meteorite the size of a grain of rice has punched through an oxygen tank. It is leaking fast.',
  fact:'The Moon has no air to burn up incoming rocks. NASA estimates that about a hundred meteoroids the size of a ping-pong ball hit it every day, plus countless smaller ones.',
  choices:[
   {label:'PATCH IT NOW',desc:'Send someone outside with a repair kit.',calc:S=> S.cargo.parts>0 ? {use:'parts',supplies:-2,out:'With the right spare parts, the patch holds first time.'} : {supplies:-6,risk:{p:0.35,supplies:-8,support:-4,text:'The makeshift patch bursts. Much more air is lost before the tank is sealed, and the scare makes headlines on Earth.'},out:'A patch made from a food container and sealant just about holds.'}},
   {label:'SEAL OFF THE TANK',desc:'Close the valves and write off the oxygen inside.',calc:S=>({supplies:-10,out:'The leak stops. A week of oxygen has drifted off into space.'})},
   {label:'ORDER A NEW TANK',desc:'Ration air until a replacement arrives.',calc:S=>({budget:-15,days:4,supplies:-3,out:'The new tank arrives after four days of careful breathing.'})},
  ]},
 ill:{key:'CREW ILLNESS',icon:'cross',title:'A medical problem',
  text:S=>{ const m=pickCrew('ill',true); return (m?m.name:'One astronaut')+' has a badly infected tooth and a rising fever. The nearest dentist is 384,000 km away.'; },
  fact:'On the Moon, help is at least three days away. Crews train to handle dental and medical emergencies themselves, guided by doctors on Earth.',
  choices:[
   {label:'TREAT IT ON THE MOON',desc:'Your doctor operates with what is on board.',calc:S=> (crewHere('doc')&&S.cargo.med>0) ? {use:'med',days:1,support:3,who:'ill',out:'With the right supplies, your doctor fixes it in an afternoon.'} : {days:2,who:'ill',risk:{p:0.65,crew:-1,text:'The infection spreads. {name} has to return to Earth for treatment.'},out:'It is rough, but the infection clears.'}},
   {label:'SEND THEM HOME',desc:'Fly the patient to a dentist on Earth. They come back on the next cargo flight, but the trip is expensive and the base is short-handed for weeks.',calc:S=>{ const m=pickCrew('ill',true); return {budget:-35,orbit:1,days:5,who:'ill',support:-2,out:(m?m.name:'The patient')+' flies home, has the tooth fixed and returns on the next cargo flight. The base was one pair of hands short for weeks.'}; }},
   {label:'CALL A DENTIST ON EARTH',desc:'A crewmate follows instructions over video.',calc:S=>({days:3,who:'ill',risk:{p:0.45,crew:-1,guard:'med',text:'The video link is not enough. {name} has to return to Earth.',saved:'It gets worse, but your medical supplies turn it around.'},out:'Guided step by step from Houston, the crew fix it themselves.'})},
  ]},
 quake:{key:'MOONQUAKE',tech:['quaketech'],icon:'alert',title:'The ground is shaking',
  text:S=>'A moonquake rattles the base for ten long minutes. When it stops, a seal on the habitat is hissing.',
  fact:'Apollo’s seismometers recorded shallow moonquakes up to about magnitude 5. Some lasted more than ten minutes, because the dry, rigid Moon keeps on vibrating, a bit like a bell that has been struck.',
  choices:[
   {label:'EMERGENCY REPAIR',desc:'Replace the seal straight away.',calc:S=> S.cargo.parts>0 ? {use:'parts',out:'A new seal from the spares box, and the hissing stops.'} : {budget:-15,supplies:-3,out:'With no spare seal, the crew machine one from a tool case. It costs time and air.'}},
   {label:'MOVE INTO THE LANDER',desc:'Let robots do the repair while the crew wait in safety.',calc:S=>({days:5,out:'Five cramped days in the lander, then back to a sealed habitat.'})},
   {label:'KEEP AN EYE ON IT',desc:'It is only a slow leak.',calc:S=>({supplies:-7,out:'The slow leak is not so slow. You lose a lot of air before it is finally fixed.'})},
  ]},
 tv:{key:'LIVE FROM THE MOON',icon:'radio',title:'The world wants to watch',
  text:S=>'A TV network wants a live broadcast from the base, and thousands of schools have sent questions for the crew.',
  fact:'An estimated 600 million people watched the first Moon landing live in 1969, about one in six people alive at the time.',
  choices:[
   {label:'DO THE BROADCAST',desc:'An hour of prime time, live from the Moon. The network pays for the rights.',calc:S=>({days:2,budget:15,support:12,out:'Half a billion people watch your crew bounce across the surface.'})},
   {label:'ANSWER THE SCHOOLS',desc:'Spend four days on video calls with classrooms around the world.',calc:S=>({days:4,support:16,out:'A nine-year-old asks whether the Moon smells. (Apollo crews said it smells like gunpowder.)'})},
   {label:'TOO BUSY',desc:'The crew have experiments to run.',calc:S=>({science:8,support:-7,out:'The science gets done. The public loses interest a little.'})},
  ]},
 night:{key:'LUNAR NIGHT',tech:['nighttech'],icon:'moon',title:'The long dark',night:1,
  text:S=> S.f.site==='mare' ? 'Sunset. The next sunrise is 14 Earth days away, and the temperature is falling towards −170 °C.'
        : S.f.site==='floor' ? 'The power link to the base fails, and in the endless dark of the crater the heaters are draining your reserves.'
        : 'The Sun slips behind a distant mountain. Even on your ridge, the darkness will last several days.',
  fact:'India’s Chandrayaan-3 lander and rover worked perfectly for one lunar day in 2023, then never woke up after the two-week night. Surviving the dark is one of the hardest parts of staying on the Moon.',
  choices:[
   {label:'RIDE IT OUT',desc:S=>S.f.site==='floor'?'Shut down everything but life support until the link is fixed.':'Shut down everything but life support and wait.',
    calc:S=> S.f.power==='nuclear' ? {supplies:-2,out:'The reactor doesn’t care that it’s dark. Life goes on almost as normal.'}
      : S.cargo.batt>0 ? {supplies:(S.f.power==='weak'||S.f.site==='mare')?-9:-4,flags:{nightBatt:1},out:'Your extra batteries carry the base through. It is cold, but nobody is in danger.'}
      : S.f.power==='weak' ? {supplies:-20,risk:{p:0.55,crew:-1,guard:'med',text:'The habitat gets dangerously cold. {name} falls ill and has to return to Earth.',saved:'The habitat gets dangerously cold and {name} falls ill, but your medical supplies pull them through.'},out:'The fuel cells barely keep the heaters on. It is a long, cold wait.'}
      : S.f.site==='mare' ? {supplies:-18,risk:{p:0.35,crew:-1,guard:'med',text:'The batteries die on day eleven. {name} suffers frostbite and has to return to Earth.',saved:'The batteries die on day eleven and {name} gets frostbite, but your medical supplies treat it.'},out:'Fourteen days on batteries alone. The crew sleep in their suits.'}
      : S.f.site==='floor' ? {supplies:-10,flags:{nightBatt:1},out:'The backup batteries keep the heaters going until the power link is repaired.'}
      : {supplies:-12,flags:{nightBatt:1},out:'The batteries only just hold. After a few very cold days, sunlight sweeps back across the ridge.'}},
   {label:'SEND THE CREW TO ORBIT',desc:S=>S.f.site==='floor'?'Wait in the warmth of the orbiting ship until the power link is repaired.':'Wait for sunrise in the warmth of the orbiting ship.',
    calc:S=>({budget:-30,orbit:1,supplies:-5,days:4,support:-3,out:'The base goes quiet while the crew watch it from orbit. Everyone comes back safe.'})},
   {label:S=>S.f.power==='nuclear'?'EXPERIMENTS IN THE DARK':'RUSH A REACTOR FROM EARTH',
    desc:S=>S.f.power==='nuclear'?'Use the quiet, cold night for astronomy and ice studies.':'An emergency delivery that solves the problem for good.',
    calc:S=> S.f.power==='nuclear'
      ? {supplies:-8,science:15,risk:{p:0.3,support:-8,days:4,text:'Working outside in the dark, an astronaut takes a bad fall. They recover, but work stops for days and the public is alarmed.'},out:'With power to spare, the crew spend the night doing science nobody has done before.'}
      : {budget:-120,build:1,supplies:-5,indep:3,flags:{power:'nuclear'},out:'The reactor lands just in time. The lights stay on.'}},
  ]},
};

// Surprise events: no choice. run(S) returns the same kind of object as a choice.
const EVENTS={
 jam:{title:'Dust in the gears',tech:['dusttech'],ok:S=>true,run:S=> S.cargo.parts>0 ? {use:'parts',out:'Dust has jammed the rover’s wheel motor. Your spare parts have it rolling again by lunch.'} : {budget:-15,days:3,out:'Dust has jammed the rover’s wheel motor. With no spares, a new one has to be flown up.'},
   fact:'Lunar dust grains are sharp as broken glass because there is no wind or water to round them off. They work into seals and bearings and grind them down.'},
 delay:{title:'Cargo lander delayed',ok:S=>true,run:S=> S.cargo.radio>0 ? {use:'radio',days:2,supplies:-2,out:'Bad weather at the launch site delays your supplies. On the backup radio, you arrange a faster flight plan and lose only two days.'} : {days:6,supplies:-6,out:'Bad weather at the launch site delays your supplies by six days. The crew tighten their belts.'},
   fact:'Rockets cannot launch through storms or strong high-altitude winds. Launch delays of days or weeks are a normal part of spaceflight.'},
 cut:{title:'Budget hearing',ok:S=>true,run:S=> S.support>=60 ? {budget:10,support:2,out:'Back on Earth, politicians debate the mission’s funding. The public loves your base, and the budget grows a little.'} : S.support>=35 ? {budget:-20,out:'Back on Earth, politicians debate the mission’s funding. With lukewarm public support, they trim the budget.'} : {budget:-45,out:'Back on Earth, politicians ask why the mission keeps having trouble. They cut the budget hard.'},
   fact:'Space missions are paid for by the public, and their budgets are voted on every year. Apollo’s last three planned Moon landings were cancelled as public interest and funding fell.'},
 blackout:{title:'Lost contact',ok:S=>true,run:S=> S.cargo.radio>0 ? {use:'radio',out:'The relay satellite fails and the main link goes dead. The backup radio has you talking to Earth again in minutes.'} : {days:4,support:-5,out:'The relay satellite fails. For four days the base is cut off from Earth, and all work stops.'},
   fact:'At the lunar south pole, Earth sits low on the horizon and is often hidden behind hills, so bases there will rely on relay satellites to stay in touch.'},
 eclipse:{title:'Earth blocks the Sun',ok:S=>S.f.site!=='floor',run:S=> S.f.power==='nuclear' ? {science:5,out:'Earth slides in front of the Sun and the base goes dark for hours. The reactor keeps everything warm while the crew enjoy the view.'} : S.cargo.batt>0 ? {out:'Earth slides in front of the Sun and the base goes dark for hours. Your extra batteries keep the heaters running.'} : {supplies:-7,out:'Earth slides in front of the Sun and the base goes dark for hours. The temperature plunges and the heaters drain your reserves.'},
   fact:'What we see as a lunar eclipse is a solar eclipse on the Moon: Earth blocks the Sun for hours and the surface temperature can fall by more than 100 °C.'},
 blight:{title:'The crops are wilting',ok:S=>S.f.food==='farm'||S.f.food==='garden',run:S=> S.cargo.seeds>0 ? {use:'seeds',days:1,out:'A mould spreads through the greenhouse. You clear it out and replant with your spare seeds.'} : {supplies:-9,out:'A mould spreads through the greenhouse and wipes out the crop. It is back to packaged meals.'},
   fact:'On the Space Station, a fungus once attacked zinnia plants in the Veggie garden. Astronauts saved some by cutting away the mould and turning up the fans.'},
 sample:{title:'A lucky find',ok:S=>S.f.water==='ice',run:S=>({science:crewHere('geo')?20:12,support:6,out: crewHere('geo')? 'Your geologist spots layers in an ice core, like tree rings. They may record billions of years of comet impacts.' : 'A drill core comes up striped with layers of ice. It is a major find, though nobody on the crew is sure how to read it.'}),
   fact:'Scientists think the ice in lunar craters built up over billions of years. Reading its layers could reveal where the water on Earth and the Moon came from.'},
 fans:{title:'Named by the public',ok:S=>true,run:S=>({support:8,out:'A worldwide vote to name your rover gets twelve million entries. The winner is “Dusty McDustface”. Public support soars.'}),
   fact:'Space agencies often ask the public to name their spacecraft. NASA’s Perseverance and Curiosity Mars rovers were both named by schoolchildren.'},
 strike:{title:'Micrometeorite strike',tech:['whipple'],ok:S=>!!S.f.solar,run:S=> S.cargo.parts>0 ? {use:'parts',out:'A speck of rock moving faster than a bullet shatters part of a solar panel. You swap in spare cells the same day.'} : {supplies:-6,budget:-8,out:'A speck of rock moving faster than a bullet shatters part of a solar panel. Power drops until a replacement arrives.'},
   fact:'Micrometeorites hit the Moon at tens of kilometres per second. Even a grain of sand at that speed can crack glass or pierce thin metal.'},
};

const QUIZ=[
 {key:'more than 80%',q:'Why is the Moon’s south pole a good place for a base?',a:['Some ridges get sunlight most of the time, with ice nearby','It is the warmest place on the Moon','It always faces away from Earth']},
 {key:'−230 °C',q:'How cold can permanently shadowed craters get?',a:['Below −230 °C','About −20 °C','About 0 °C']},
 {key:'each night there lasts about 14 Earth days',q:'How long does a night last near the Moon’s equator?',a:['About 14 Earth days','About 12 hours','About 2 days']},
 {key:'upright on tall masts',q:'Why would solar panels at the lunar pole stand upright?',a:['The Sun stays low on the horizon','To keep dust off them','To save space']},
 {key:'40 kilowatts',q:'What is NASA’s Fission Surface Power project developing?',a:['Small nuclear reactors for the Moon','Giant batteries','Solar sails']},
 {key:'5.6% water ice',q:'What did the LCROSS probe find in a dark polar crater in 2009?',a:['Water ice','A liquid ocean','Nothing at all']},
 {key:'98% of its water',q:'About how much of its water does the Space Station recycle?',a:['About 98%','About 50%','About 10%']},
 {key:'89% oxygen',q:'Splitting water gives which two gases?',a:['Oxygen and hydrogen','Nitrogen and helium','Carbon dioxide and methane']},
 {key:'40–45% oxygen',q:'What is lunar soil surprisingly rich in?',a:['Oxygen, locked in minerals','Gold','Liquid water']},
 {key:'2 to 3 metres',q:'What is a cheap way to shield a Moon habitat from radiation?',a:['Cover it with lunar soil','Paint it white','Add more windows']},
 {key:'August 1972',q:'What could have endangered astronauts between Apollo 16 and 17?',a:['A huge solar storm','A meteor shower','A moonquake']},
 {key:'lettuce',q:'Which of these have astronauts grown and eaten in space?',a:['Lettuce','Bananas','Rice']},
 {key:'Apollo 12',q:'What did Apollo 12’s rocket exhaust do to an old probe 150 m away?',a:['Sandblasted it with dust','Melted it','Nothing']},
 {key:'Chandrayaan-3',q:'What happened to India’s Chandrayaan-3 lander after its first lunar night?',a:['It never woke up','It flew home','It kept working for years']},
 {key:'10 parts per billion',q:'Why is helium-3 hard to mine on the Moon?',a:['There is very little of it in the soil','It is radioactive','It is frozen solid']},
 {key:'like a bell',q:'Why can moonquakes last more than ten minutes?',a:['The dry, rigid Moon keeps vibrating','The Moon is hollow','Volcanoes keep erupting']},
 {key:'600 million',q:'Roughly how many people watched the first Moon landing live?',a:['About 600 million','About 6 million','About 60,000']},
 {key:'ping-pong ball',q:'Why do so many meteoroids reach the Moon’s surface?',a:['There is no air to burn them up','The Moon’s gravity is stronger than Earth’s','They are aimed at it']},
 {key:'sharp as broken glass',q:'Why is lunar dust so damaging to machines?',a:['Its grains are sharp, never worn smooth by wind or water','It is magnetic','It is wet and sticky']},
 {key:'solar eclipse on the Moon',q:'What does a lunar eclipse look like from the Moon?',a:['Earth blocks out the Sun','The Moon turns green','The stars disappear']},
 {key:'relay satellites',q:'Why will south pole bases need relay satellites?',a:['Earth is low on the horizon and often hidden by hills','Radio does not work on the Moon','The Sun blocks the signal']},
 {key:'BEAM',q:'What is BEAM, attached to the Space Station since 2016?',a:['An inflatable test module','A laser','A solar panel']},
 {key:'1,100 °C',q:'How can lunar soil be turned into bricks?',a:['By heating it until the grains fuse','By mixing it with water','By freezing it']},
];
const GENERAL_Q=[
 {q:'Why is it so valuable to make things on the Moon instead of bringing them?',a:['Launching anything from Earth is extremely expensive','Moon-made things are stronger','Earth is running out of materials']},
 {q:'How far away is the Moon?',a:['About 384,000 km','About 3,000 km','About 150 million km']},
 {q:'What does “living off the land” mean on the Moon?',a:['Using local ice, soil and sunlight','Farming on the open surface','Hunting for food']},
];
const NASA={
 LANDING:{match:['rim'],line:'Artemis targets the south polar region, close to sunlit ridges and to shadowed craters that may hold ice.'},
 POWER:{match:['solar','nuclear'],line:'NASA is developing both upright solar arrays and small fission reactors for the lunar surface.'},
 WATER:{match:['ice','recycle'],line:'Early crews bring their water with them. The long-term plan is to recycle nearly all of it and learn to use polar ice.'},
 AIR:{match:['split','dust'],line:'Early crews bring oxygen tanks. NASA and its partners are testing ways to get oxygen from ice and from lunar soil.'},
 SHELTER:{match:['buried','brick','inflatable'],line:'Early crews live in their lander. Later plans add a surface habitat, and shielding it with lunar soil is studied for long stays. Nobody has explored a lava tube yet.'},
 FOOD:{match:['garden','farm'],line:'Crews will eat packaged food at first. A plant experiment called LEAF was chosen to study how crops grow on the lunar surface.'},
 INDUSTRY:{match:['pad','smelter'],line:'NASA funds research into building landing pads and roads from lunar soil, and companies are testing ways to make metal and solar cells from it.'},
 FUTURE:{match:['science','fuel'],line:'Artemis is mainly about science and learning to live on another world, as practice for Mars. Using lunar resources is a major goal too.'},
};

