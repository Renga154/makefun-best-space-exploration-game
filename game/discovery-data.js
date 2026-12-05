(function (W) {
  'use strict';
  const DiscoveryRules = [
    {id:'fuel-spores',name:'Fuel spores',kind:'fuel',value:18,description:'A finite bloom restores fuel.'},
    {id:'buried-reservoir',name:'Buried reservoir',kind:'fuel',value:24,description:'Drain one ancient fuel cistern.'},
    {id:'tide-lens',name:'Tide lens',kind:'tide',value:45,description:'Refocus the tide; gain seconds.'},
    {id:'still-chronicle',name:'Still chronicle',kind:'tide',value:30,description:'Read a pocket of arrested time.'},
    {id:'hollow-tank',name:'Hollow tank',kind:'capacity',value:10,description:'Increase maximum fuel capacity.'},
    {id:'thrift-culture',name:'Thrift culture',kind:'efficiency',value:0.12,description:'Reduce ordinary thrust fuel consumption.'},
    {id:'observatory',name:'Lost observatory',kind:'reveal',value:2,description:'Resolve two distant world signals.'},
    {id:'star-chart',name:'Star chart',kind:'reveal',value:3,description:'Resolve three distant world signals.'},
    {id:'echo-library',name:'Echo library',kind:'scan',value:0.5,description:'Reduce the seconds needed for later scans.'},
    {id:'wide-beacon',name:'Wide beacon',kind:'range',value:260,description:'Increase current anchor acquisition distance.'},
    {id:'drift-chart',name:'Drift chart',kind:'speed',value:12,description:'Raise the tug velocity limit.'},
    {id:'magnetic-keel',name:'Magnetic keel',kind:'brake',value:0.15,description:'Increase braking strength.'},
    {id:'mirror-engine',name:'Mirror engine',kind:'reverse',value:1,description:'Gain one explicit current reversal.'},
    {id:'resonator',name:'Long resonator',kind:'linkRange',value:350,description:'Extend the next new current anchor range.'},
    {id:'jet-heart',name:'Jet heart',kind:'currentBoost',value:0.1,description:'Increase current thrust assistance.'},
    {id:'braided-wake',name:'Braided wake',kind:'currentWidth',value:16,description:'Widen navigable current corridors.'},
    {id:'siphon-vane',name:'Siphon vane',kind:'linkDiscount',value:0.05,description:'Reduce fuel consumption inside currents.'},
    {id:'current-sail',name:'Current sail',kind:'currentSpeed',value:10,description:'Increase the speed of current guidance.'}
  ];
  W.DiscoveryRules = DiscoveryRules;
})(window.Wakekeeper = window.Wakekeeper || {});
