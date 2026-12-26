const test=require('node:test');const assert=require('node:assert/strict');const {summarize,reliable,detect}=require('../src/model.cjs');
const m=(value,stable=true)=>({value,stable,confidence:.9});
test('missing readings remain unavailable',()=>{assert.deepEqual(summarize([]),{pulse:null,breathing:null});assert.equal(reliable(null),false)});
test('baseline averages actual values',()=>assert.deepEqual(summarize([{pulse:m(70),breathing:m(15)},{pulse:m(74),breathing:m(17)}]),{pulse:72,breathing:16}));
test('requires sustained reliable change and cooldown',()=>{const s=[0,10000,20000,30000].map(time=>({time,pulse:m(85),breathing:m(15)}));assert.equal(detect(s,{pulse:70,breathing:15},30000),true);assert.equal(detect(s,{pulse:70},30000,25000),false);s[1].pulse.stable=false;assert.equal(detect(s,{pulse:70},30000),false);assert.equal(detect(s.slice(-1),{pulse:70},30000),false)});
