const {app,BrowserWindow,ipcMain}=require('electron');const path=require('path');const fs=require('fs');
const {SmartSpectraSDK,CameraSelection,MetricType,decodeMetrics}=require('@smartspectra/node-sdk');
const {PRESAGE_API_KEY}=require('./local-config.cjs');
let windowRef=null, sdk=null, generation=0, stats={};
function createWindow(){const win=new BrowserWindow({width:1440,height:920,minWidth:960,minHeight:680,backgroundColor:'#0b1426',webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});windowRef=win;win.loadFile(path.join(__dirname,'../dist/index.html'));win.on('closed',()=>{windowRef=null;stopSensing()})}
function storePath(){return path.join(app.getPath('userData'),'attune.json')}
ipcMain.handle('attune:read',()=>{try{return JSON.parse(fs.readFileSync(storePath(),'utf8'))}catch{return {sessions:[],baseline:null}}});
ipcMain.handle('attune:write',(_event,data)=>{fs.writeFileSync(storePath(),JSON.stringify(data),'utf8');return true});
ipcMain.handle('attune:key',()=>PRESAGE_API_KEY||'');
async function stopSensing(){generation++;const current=sdk;sdk=null;if(current){try{await current.stopAsync()}finally{await current.destroy()}}}
ipcMain.handle('attune:status',()=>({processing:sdk?.processingStatus??null,...stats}));
ipcMain.handle('attune:stop',()=>stopSensing());
ipcMain.handle('attune:start',async(event,key)=>{await stopSensing();if(typeof key!=='string'||!key.trim())throw Error('A Presage API key is required.');
stats={metricEvents:0,validationCode:null,hint:"",lastUpdate:null};const token=generation, sender=event.sender;
const current=new SmartSpectraSDK({apiKey:key,requestedMetrics:[MetricType.PULSE_RATE,MetricType.BREATHING_RATE],enableTelemetry:false});sdk=current;const latest={pulse:null,breathing:null};
const send=(channel,value)=>{if(token===generation&&!sender.isDestroyed())sender.send(channel,value)};
current.on('metrics',buf=>{if(token!==generation)return;stats.metricEvents++;stats.lastUpdate=new Date().toISOString();const m=decodeMetrics(buf);const update=(arr,key)=>{if(!arr?.length)return;const v=arr.at(-1);if(!Number.isFinite(v.value))return;const rawTime=Number(v.timestamp);latest[key]={value:v.value,confidence:Number(v.confidence)/100,stable:v.stable===true,measuredAt:Number.isFinite(rawTime)&&rawTime>0?rawTime/1000:Date.now()}};update(m.cardio?.pulseRate,'pulse');update(m.breathing?.rate,'breathing');const now=Date.now();send('attune:sample',{time:now,pulse:latest.pulse?{...latest.pulse,ageMs:now-latest.pulse.measuredAt}:null,breathing:latest.breathing?{...latest.breathing,ageMs:now-latest.breathing.measuredAt}:null})});
let lastHint='';current.on('validationStatus',(code,_ts,hint)=>{const text=hint||'';stats.validationCode=code;stats.hint=text;if(text!==lastHint){lastHint=text;send('attune:diagnostic',{kind:'validation',code,hint:text})}});current.on('processingStatus',status=>send('attune:diagnostic',{kind:'processing',status}));
current.on('error',(code,message)=>{send('attune:failure',code===14?'SmartSpectra stopped for low frame rate. Check lighting and device load, then resume sensing.':message)});
try{current.useCamera(CameraSelection.default,{width:640,height:480,fps:30});current.start();return true}catch(e){await stopSensing();throw e}});
app.whenReady().then(createWindow);app.on('window-all-closed',()=>app.quit());
