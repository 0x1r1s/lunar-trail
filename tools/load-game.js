// Loads the real game files (content, tech, kids text and rules) into a Node sandbox, without the screens.
// Used by tools/simulate.js and the tests, so they always run exactly the rules that players play.
'use strict';
const vm=require('vm'), fs=require('fs'), path=require('path');
const ROOT=path.join(__dirname,'..');
const FILES=['js/content.js','js/tech.js','js/kids.js','js/engine.js'];
const EXPORTS=['BACKGROUNDS','CREWDEF','CARGO','CARGO_BY','MASS_MAX','CORE','CORE_ORDER','SITS','EVENTS','QUIZ','GENERAL_Q','NASA','TECH',
  'KC','KE','KTECH','KQUIZ','KQUIZ_GENERAL','KUI',
  'DEADLINE','PHASE_DAYS','SIT_DAYS','LATE_PTS','LATE_FEE','KIDS_BUDGET','RESCUE_PTS','SUPPLY_WARN_PHASES',
  'newState','current','step','finalize','preview','scoreOf','rankOf','income','crewCount','crewHere','cargoMass','cargoCost','startBudget',
  'spareDays','fixedDaysLeft','corePhasesLeft','supplyForecast','choiceForecast','drainOf','val'];

function loadGame(){
  const ctx=vm.createContext({console});
  for(const f of FILES) vm.runInContext(fs.readFileSync(path.join(ROOT,f),'utf8'),ctx,{filename:f});
  const g=vm.runInContext('({'+EXPORTS.join(',')+'})',ctx);
  g.getS=vm.runInContext('()=>S',ctx);
  g.setS=vm.runInContext('x=>{S=x}',ctx);
  return g;
}
module.exports={loadGame,ROOT,FILES};
