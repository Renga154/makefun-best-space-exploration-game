(function(W){
  'use strict';
  W.recordDiscovery=function(s,title,effect){s.journal.push({title,effect,time:s.elapsed||0});s.notice=title+' · '+effect;};
  W.surveyedCount=function(s){return s.world.worlds.filter(w=>w.surveyed).length;};
})(window.Wakekeeper=window.Wakekeeper||{});
