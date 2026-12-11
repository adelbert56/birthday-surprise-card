(()=>{
  'use strict';
  let cards={};
  let giftItems=[];
  let props=[];
  const $=id=>document.getElementById(id);
  const pick=items=>items[randomInt(items.length)];
  function randomInt(max){
    if(max<=1)return 0;
    if(globalThis.crypto?.getRandomValues){
      const range=0x100000000,limit=range-range%max,word=new Uint32Array(1);
      do{crypto.getRandomValues(word)}while(word[0]>=limit);
      return word[0]%max;
    }
    return Math.floor(Math.random()*max);
  }
  function clean(value,max){return String(value||'').trim().slice(0,max)}
  const params=new URLSearchParams(location.hash.slice(1));
  const recipient=clean(params.get('to'),18),sender=clean(params.get('from'),24),wish=clean(params.get('wish'),54);
  const shared=new URLSearchParams(location.search).get('card')==='1';
  if(!shared){initComposer();return}
  $('composer').hidden=true;$('greeting').hidden=false;
  $('recipient-line').textContent=recipient?`獻給 ${recipient}`:'';
  $('card-lead').textContent='正在準備一份生日驚喜…';
  startGreeting();
  async function startGreeting(){
    try{
      const data=await window.loadBirthdayData();
      cards=data.cards;giftItems=data.gifts;props=data.props;
      let draw=drawCombination();
      paintCover(draw);
      $('open-card').addEventListener('click',()=>reveal(draw));
      $('again').addEventListener('click',()=>{draw=drawCombination();paintCover(draw);reveal(draw);});
      $('share-card').addEventListener('click',shareCurrent);
    }catch{
      $('greeting-title').textContent='卡片暫時打不開';
      $('card-lead').textContent='卡片資料載入失敗，請重新整理頁面再試一次。';
      $('open-card').disabled=true;
    }
  }
  function drawCombination(){
    const cardKeys=Object.keys(cards),cardKey=pick(cardKeys),card=cards[cardKey];
    const centers=[...cardKeys.map(key=>({key,name:cards[key].cake})),...props];
    const center=pick(centers);
    const twistPool=center.twists?.length?center.twists:cardKeys.map(key=>({key,...cards[key]}));
    const twist=pick(twistPool);
    const gift=center.key==='gift'?pick(giftItems):null;
    return{cardKey,card,center,twist,gift};
  }
  function paintCover(result){
    document.body.className=`skin-${result.cardKey}`;
    $('card-kicker').textContent=result.card.title.toLocaleUpperCase('zh-Hant');
    $('greeting-title').textContent='有一份生日驚喜等你拆開';
    $('card-lead').textContent=`${result.card.line}。`;
    $('reveal').hidden=true;$('open-card').hidden=false;
    $('cover-art').style.backgroundImage=`url("assets/cards/${result.cardKey}.jpg")`;
    $('cover-art').innerHTML=artFor(result.center.key);
    $('cover-art').className=`cover-art prop-${result.center.key}`;
  }
  function reveal(result){
    const giftImage=$('gift-image');
    const picked=result.gift;
    if(picked){giftImage.src=`assets/gifts/${picked.image}`;giftImage.alt=picked.name;giftImage.hidden=false;}
    else if(result.center.image){giftImage.src=`assets/gifts/${result.center.image}`;giftImage.alt=result.center.name;giftImage.hidden=false;}
    else{giftImage.hidden=true;giftImage.removeAttribute('src');giftImage.alt='';}
    const centerName=result.center.name;
    $('prop-line').textContent=picked?`慶生道具：${centerName}，拆到「${picked.name}」`: `慶生道具：${centerName}`;
    $('twist-title').textContent=result.twist.twist;
    $('twist-line').textContent=result.twist.line||picked?.line||`${result.twist.punch}，${result.twist.tail}${recipient||'壽星'}。`;
    $('wish-line').textContent=wish||result.card.ask;
    $('sender-line').textContent=sender?`祝福你的人：${sender}`:'';
    $('open-card').hidden=true;$('reveal').hidden=false;
  }
  function artFor(key){
    if(key==='gift')return `<svg viewBox="0 0 260 205" role="img" aria-label="包裝好的禮物盒"><path d="M49 84h162v91H49z" fill="#a64c43"/><path d="M39 68h182v27H39z" fill="#7f342e"/><path d="M112 68h36v107h-36z" fill="#d4aa67"/><path d="M130 68c-53 0-54-51-25-47 19 3 25 47 25 47Zm0 0c53 0 54-51 25-47-19 3-25 47-25 47Z" fill="none" stroke="#cda15f" stroke-width="10" stroke-linejoin="round"/><path d="M69 112h27m-27 14h27m68-14h27m-27 14h27" stroke="#e7c88e" stroke-width="3" opacity=".65"/></svg>`;
    if(key==='noodles')return `<svg viewBox="0 0 260 205" role="img" aria-label="泡麵杯"><path d="M77 61h106l-13 114H90z" fill="#c74e34"/><path d="M69 57h122v15H69z" fill="#e3bd7a"/><path d="M92 99c17-19 50 15 77-5m-75 20c20-17 46 16 72-4" fill="none" stroke="#f5deb0" stroke-width="6" stroke-linecap="round"/><path d="M111 43c-7-11 8-13 0-26m31 26c-7-11 8-13 0-26" fill="none" stroke="#c79a65" stroke-width="4" stroke-linecap="round"/></svg>`;
    if(key==='toast')return `<svg viewBox="0 0 260 205" role="img" aria-label="吐司塔"><path d="M81 91c0-20 14-35 35-35s35 15 35 35v23H81zm26-54c0-20 14-35 35-35s35 15 35 35v24h-70zm10 102h83c13 0 20 10 20 22v13H93v-13c0-12 9-22 24-22Z" fill="#d6a060" stroke="#a76a42" stroke-width="6"/><path d="M92 98h49m-40 52h103" stroke="#fff0ce" stroke-width="6" stroke-linecap="round"/></svg>`;
    return `<svg viewBox="0 0 260 205" role="img" aria-label="生日蛋糕"><ellipse cx="130" cy="163" rx="90" ry="17" fill="#dbc8af"/><path d="M61 112h138v47H61z" fill="#f3d9c4" stroke="#bc8d6d" stroke-width="3"/><path d="M61 126c18 14 32-14 49 0s31-14 49 0 27-13 40 0v15H61z" fill="#ad5650"/><path d="M84 111c-3-24 10-37 23-38 13-1 22 16 23 38zm55 0c-3-24 10-37 23-38 13-1 22 16 23 38z" fill="#fff0d9"/><path d="M130 73V37m-47 74V57m102 54V57" stroke="#846044" stroke-width="5" stroke-linecap="round"/><path d="M130 31c-10-12 10-12 0-24m-47 44c-10-12 10-12 0-24m102 0c-10-12 10-12 0-24" stroke="#d9a74e" stroke-width="5" fill="none"/></svg>`;
  }
  function initComposer(){
    $('card-form').addEventListener('submit',event=>{
      event.preventDefault();
      const data=new URLSearchParams();
      const to=clean($('recipient').value,18),from=clean($('sender').value,24),message=clean($('wish').value,54);
      if(to)data.set('to',to);if(from)data.set('from',from);if(message)data.set('wish',message);
      const link=new URL(location.pathname,location.href);link.search='?card=1';link.hash=data.toString();
      $('share-link').value=link.href;$('share-result').hidden=false;$('copy-status').textContent='連結已準備好，可以複製後傳給朋友。';
      $('copy-link').focus();
    });
    $('copy-link').addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText($('share-link').value);$('copy-status').textContent='已複製分享連結。'}
      catch{$('share-link').focus();$('share-link').select();$('copy-status').textContent='瀏覽器未允許自動複製，已選取連結，請手動複製。'}
    });
  }
  async function shareCurrent(){
    const status=$('share-status');
    try{
      if(navigator.share)await navigator.share({title:'生日驚喜卡',text:'送你一張每次拆開都可能不一樣的生日卡片。',url:location.href});
      else{await navigator.clipboard.writeText(location.href);status.textContent='已複製卡片連結。'}
    }catch(error){if(error.name!=='AbortError')status.textContent='無法自動分享，請使用瀏覽器的分享功能複製網址。'}
  }
})();
