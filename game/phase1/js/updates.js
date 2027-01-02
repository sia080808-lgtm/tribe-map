const installed41='0.56.9';
let updateView41='idle',latest41='';
function updateEntry(){
 return row('업데이트 확인','v'+installed41+'　›','updates')
}
function updatePage(){
 const state=updateView41;
 const help={
  checking:'새 버전을 확인하고 있어요.',
  current:'최신 버전을 사용 중이에요.',
  ready:saveProtected?'기존 기록을 그대로 둔 채 업데이트해요. 임시 세계는 저장되지 않아요.':'새 버전이 있어요. 내려받기 전에 현재 세계를 저장해요.',
  opened:'다운로드한 APK를 열고 안드로이드에서 업데이트를 눌러 주세요.',
  offline:'버전을 확인하지 못했어요. 인터넷 연결을 확인하고 잠시 후 다시 시도해 주세요.',
  browser:'링크를 열 수 없어요. 기본 브라우저를 확인해 주세요.',
  blocked:'현재 세계를 저장하지 못해 다운로드를 멈췄어요. 저장 공간을 확인해 주세요.',
  unavailable:'밀밭과 왕관 안드로이드 앱에서 새 버전을 확인할 수 있어요.'
 };
 const ready=['ready','opened','blocked','browser'].includes(state);
 return '<div class=titleMark aria-hidden=true></div><h3>밀밭과 왕관</h3>'+row('설치한 버전','v'+installed41)+(latest41?row('배포 버전','v'+latest41):'')+
  '<p role="status">'+help[state]+'</p>'+
  (ready?wide('downloadAPK','v'+latest41+' APK 직접 다운로드','dark'):'')+
  (state==='checking'||state==='unavailable'?'':wide('updates','다시 확인'))+
  '<small>기존 앱을 삭제하면 저장한 세계가 사라질 수 있어요. 앱을 그대로 둔 채 업데이트하세요.</small>'+
  wide('updateBack','기록으로 돌아가기')
}
window.tribeUpdateResult=(state,next)=>{
 if(!['current','ready','opened','browser','offline'].includes(state))return;
 if(next&&!/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(next))return;
 updateView41=state;latest41=next;
 if(panelName==='updatePage'&&!$('pane').hidden)openPane('updatePage')
};
function checkUpdate41(){
 latest41='';updateView41=window.TribeUpdates?'checking':'unavailable';openPane('updatePage');
 if(window.TribeUpdates)try{window.TribeUpdates.check()}catch{window.tribeUpdateResult('offline','')}
}
function download41(){
 if(!saveProtected&&!save()){updateView41='blocked';openPane('updatePage');return}
 try{window.TribeUpdates.download()}catch{window.tribeUpdateResult('browser',latest41)}
}
