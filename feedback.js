/* ✏️ 개선 의견 (시험용, 공개 게시 없음)
   빼는 법: index.html에서 feedback.css·feedback.js 한 줄씩 지우고, 이 두 파일을 삭제하면 됩니다.
   전송 주소(ENDPOINT)가 비어 있으면 아직 스텁입니다. 토큰을 이 파일에 넣지 마세요. */
(function(){
  // 준호가 구글 폼(또는 FormSubmit 등) 주소를 알려 주시면 여기만 채우면 바로 연결됩니다.
  const ENDPOINT="";
  const MAX=200;
  const GAP_MS=120000; // 같은 기기에서 2분에 한 번
  const KEY="qj_fbk_t";

  const ft=document.querySelector("footer.ft");
  if(!ft)return;
  const box=document.createElement("section");
  box.id="fbk";
  box.className="fbk";
  box.setAttribute("aria-label","개선 의견");
  box.innerHTML=`<details>
    <summary>✏️ 개선 의견 남기기</summary>
    <form id="fbkform" action="#" method="post" novalidate>
      <p class="fbk-note">사이트에서 불편했거나 바뀌었으면 하는 점을 한 줄로 남겨 주세요. 이름·연락처 같은 개인정보는 받지 않고, 준호만 봅니다.</p>
      <input class="fbk-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="fbk-lab"><span class="visually-hidden" hidden>개선 의견</span>
        <input id="fbkmsg" type="text" name="msg" maxlength="${MAX}" required placeholder="예: 달력 숫자가 작아서 잘 안 보여요" aria-label="개선 의견">
        <span class="fbk-cnt" id="fbkcnt">0/${MAX}</span>
      </label>
      <button type="submit">보내기</button>
      <p class="fbk-ok" hidden>보내 주셔서 고마워요. 준호가 읽어 볼게요.</p>
      <p class="fbk-err" hidden></p>
    </form>
  </details>`;
  ft.insertBefore(box, ft.firstChild);

  const menu=document.getElementById("qmenup");
  if(menu && !menu.querySelector("[data-a='fbk']")){
    const b=document.createElement("button");
    b.type="button";
    b.dataset.a="fbk";
    b.textContent="✏️ 개선 의견";
    const topBtn=menu.querySelector("[data-a='top']");
    menu.insertBefore(b, topBtn||null);
    b.addEventListener("click",()=>{
      const d=box.querySelector("details");
      if(d)d.open=true;
      box.scrollIntoView({block:"center",behavior:"smooth"});
      const inp=document.getElementById("fbkmsg");
      if(inp)setTimeout(()=>inp.focus(),300);
    });
  }

  const form=box.querySelector("#fbkform");
  const inp=box.querySelector("#fbkmsg");
  const cnt=box.querySelector("#fbkcnt");
  const ok=box.querySelector(".fbk-ok");
  const err=box.querySelector(".fbk-err");
  const hp=box.querySelector(".fbk-hp");
  const btn=form.querySelector("button[type='submit']");

  const showErr=(t)=>{err.hidden=!t;err.textContent=t||"";ok.hidden=true};
  const showOk=()=>{ok.hidden=false;err.hidden=true};

  inp.addEventListener("input",()=>{cnt.textContent=`${[...inp.value].length}/${MAX}`});

  form.addEventListener("submit", async ev=>{
    ev.preventDefault();
    showErr("");
    const text=(inp.value||"").trim();
    if(hp && hp.value){showOk();form.reset();cnt.textContent=`0/${MAX}`;return}
    if(!text){showErr("의견을 한 줄 적어 주세요.");return}
    if([...text].length>MAX){showErr(`최대 ${MAX}자까지 적을 수 있어요.`);return}
    let last=0;try{last=+localStorage.getItem(KEY)||0}catch(e){}
    if(last && Date.now()-last<GAP_MS){showErr("조금 뒤에 다시 보내 주세요.");return}
    if(!ENDPOINT){
      showErr("지금은 시험 화면이라 아직 전송이 연결되지 않았어요. 연결되면 바로 쓸 수 있게 해 둘게요.");
      return;
    }
    btn.disabled=true;
    try{
      const body=new URLSearchParams({msg:text,source:location.pathname,ts:new Date().toISOString()});
      const res=await fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded","Accept":"application/json"},body:body.toString(),mode:"cors"});
      if(!res.ok)throw new Error("bad status");
      try{localStorage.setItem(KEY,String(Date.now()))}catch(e){}
      showOk();form.reset();cnt.textContent=`0/${MAX}`;
    }catch(e){
      showErr("보내지 못했어요. 잠시 후 다시 시도해 주세요.");
    }finally{
      btn.disabled=false;
    }
  });
})();
