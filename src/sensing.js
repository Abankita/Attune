export async function startSensing(key,onSample,onError,onDiagnostic){
  if(!key) throw Error('Add a Presage API key to enable sensing.');
  const bridge=window.attune;
  if(!bridge) throw Error('Open Attune in the desktop application.');
  let received=false, timer=null;
  const unlisten=bridge.listen(s=>{received=true;clearTimeout(timer);onSample(s)},message=>{clearTimeout(timer);onError(message)},onDiagnostic);
  try{
    await bridge.start(key);
    if(!received){
      onDiagnostic({kind:'ready'});
      timer=setTimeout(async()=>{
        if(!received){const status=await bridge.status();onError('No measurements after 45 seconds. SDK status: '+status.processing+'; metric events: '+status.metricEvents+'; validation: '+(status.hint||status.validationCode||'none')+'.');}
      },45000);
    }
  }catch(e){unlisten();throw e}
  return async()=>{clearTimeout(timer);unlisten();await bridge.stop()};
}