/* Stu Tucker Photography - Your Editing Progress (for the website)
   Paste on a page:  <div id="stu-progress"></div><script src="https://stutuckerphotography.github.io/stu-calendar/progress.js"></script>
   Reads progress.json, which Claude writes from Stu's CRM. */
(function(){
  var SRC="https://stutuckerphotography.github.io/stu-calendar/progress.json";
  var host=document.getElementById("stu-progress");
  if(!host){host=document.createElement("div");host.id="stu-progress";var s=document.currentScript;if(s&&s.parentNode)s.parentNode.insertBefore(host,s);else document.body.appendChild(host);}
  var MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
  var css=".sp{--ink:#373737;--soft:#6f6a60;--line:#E6E2D5;--bg:#F9F7F1;--fill:#3E5A44;font-family:inherit;color:var(--ink);max-width:760px;margin:0 auto;box-sizing:border-box}"+
    ".sp *{box-sizing:border-box}"+
    ".sp-find{display:block;width:100%;font:inherit;font-size:16px;padding:12px 14px;border:1px solid var(--line);border-radius:4px;background:#fff;color:var(--ink);margin:0 0 6px}"+
    ".sp-note{font-size:13px;color:var(--soft);margin:0 0 18px;text-align:center}"+
    ".sp-mo{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:var(--soft);margin:26px 0 8px;text-align:center}"+
    ".sp-c{background:var(--bg);border:1px solid var(--line);border-radius:4px;padding:16px 18px;margin:0 0 10px}"+
    ".sp-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px}"+
    ".sp-n{font-size:19px;line-height:1.3}"+
    ".sp-d{font-size:13px;color:var(--soft)}"+
    ".sp-p{margin-left:auto;font-weight:600;font-variant-numeric:tabular-nums}"+
    ".sp-t{height:8px;border-radius:999px;background:var(--line);overflow:hidden;margin:10px 0 8px}"+
    ".sp-f{height:100%;border-radius:999px;background:var(--fill);transition:width .6s ease}"+
    ".sp-s{font-size:13px;color:var(--soft)}.sp-s b{color:var(--ink);font-weight:600}"+
    ".sp-dots{display:flex;gap:4px;margin-top:10px}.sp-dots i{flex:1;height:3px;border-radius:2px;background:var(--line)}.sp-dots i.on{background:var(--fill)}"+
    ".sp-empty{text-align:center;color:var(--soft);font-size:14px;padding:20px 0}"+
    ".sp-ta{background:#fff;border:1px solid var(--line);border-radius:4px;padding:18px 18px 14px;margin:0 0 22px;text-align:center}"+
    ".sp-ta-k{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:var(--soft);margin:0 0 6px}"+
    ".sp-ta-w{font-size:30px;line-height:1.1;margin:0 0 4px}"+
    ".sp-ta-l{font-size:14px;color:var(--soft);margin:0 0 12px}"+
    ".sp-ta-s{display:flex;justify-content:space-between;font-size:12px;color:var(--soft);margin-top:4px}"+
    ".sp-ta-d{font-size:12px;line-height:1.5;color:var(--soft);margin:12px 0 0}"+
    ".sp-up{font-size:12px;color:var(--soft);text-align:center;margin-top:18px}";
  var st=document.createElement("style");st.textContent=css;host.appendChild(st);
  var box=document.createElement("div");box.className="sp";host.appendChild(box);
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function nice(d){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(d||"");return m?(+m[3])+" "+MON[+m[2]-1]+" "+m[1]:"";}
  box.appendChild(el("p","sp-empty","Loading\u2026"));
  fetch(SRC+"?v="+Date.now(),{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(J){
    var steps=J.steps||[],C=(J.couples||[]).slice().sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0;});
    box.innerHTML="";
    var T=J.turnaround;
    if(T&&T.weeks){var tmax=T.max||20,ta=el("div","sp-ta"),asOf=nice(new Date().toISOString().slice(0,10));
      ta.appendChild(el("p","sp-ta-k",T.aim?"Gallery turnaround":"Average gallery turnaround"));
      ta.appendChild(el("p","sp-ta-w",T.weeks+" weeks"));
      ta.appendChild(el("p","sp-ta-l",T.aim?"As of "+asOf+", I'm aiming to deliver galleries within "+T.weeks+" weeks of the wedding.":"As of "+asOf+", couples are receiving their galleries on average "+T.weeks+" weeks after their wedding."));
      var tt=el("div","sp-t"),tf=el("div","sp-f");tt.setAttribute("role","img");tt.setAttribute("aria-label",T.weeks+" weeks out of up to "+tmax+" weeks");tf.style.width=Math.min(100,T.weeks/tmax*100)+"%";tt.appendChild(tf);ta.appendChild(tt);
      var sc=el("div","sp-ta-s");sc.appendChild(el("span",null,"Wedding day"));sc.appendChild(el("span",null,tmax+" weeks"));ta.appendChild(sc);
      ta.appendChild(el("p","sp-ta-d",(T.aim?"This is my current aim, so please treat it as a guide rather than a promise.":"This is an average across the weddings I've delivered over the last 12 months, so please treat it as a guide rather than a promise.")+" Busy times of year can take longer, and your contract sets out the full timescale of up to "+tmax+" weeks."));
      box.appendChild(ta);}
    var f=el("input","sp-find");f.type="search";f.placeholder="Search your names, venue or wedding date";f.setAttribute("aria-label","Find your wedding");box.appendChild(f);
    box.appendChild(el("p","sp-note","Find your wedding to see how far along your photos and films are."));
    var list=el("div");box.appendChild(list);
    var today=new Date().toISOString().slice(0,10);
    var cf=J.creepFrom!=null?J.creepFrom:steps.length;
    // from Culling onwards, while a stage is being worked on the bar edges on 0.5% every 3 days (never more than three quarters of that stage)
    function creep(c,done){var nx=done.indexOf(false);if(nx<0||nx<cf||c.d>=today)return 0;
      var from=Date.parse((c.s&&c.s>c.d?c.s:c.d)+"T00:00:00Z"),days=(Date.now()-from)/864e5;if(!(days>0))return 0;
      return Math.min(0.75*100/steps.length,0.5*Math.floor(days/3));}
    function draw(q){list.innerHTML="";var mo="",n=0;
      C.forEach(function(c){var hay=(c.n+" "+(c.v||"")+" "+nice(c.d)+" "+c.d).toLowerCase();if(q&&hay.indexOf(q)<0)return;n++;
        var m=c.d.slice(0,7);if(m!==mo){mo=m;list.appendChild(el("div","sp-mo",MON[+m.slice(5,7)-1]+" "+m.slice(0,4)));}
        var done=(c.done||[]),k=done.filter(Boolean).length,pc=steps.length?Math.round(k/steps.length*100+creep(c,done)):0;
        var cd=el("div","sp-c"),h=el("div","sp-h");h.appendChild(el("span","sp-n",c.n));h.appendChild(el("span","sp-d",[nice(c.d),c.v].filter(Boolean).join(" \u00b7 ")));h.appendChild(el("span","sp-p",pc+"%"));cd.appendChild(h);
        var t=el("div","sp-t");t.setAttribute("role","progressbar");t.setAttribute("aria-valuemin","0");t.setAttribute("aria-valuemax","100");t.setAttribute("aria-valuenow",pc);t.setAttribute("aria-label",c.n+" "+pc+"% complete");
        var fl=el("div","sp-f");fl.style.width="0%";t.appendChild(fl);cd.appendChild(t);setTimeout(function(){fl.style.width=pc+"%";},30);
        var s=el("div","sp-s"),next=-1;for(var i=0;i<steps.length;i++)if(!done[i]){next=i;break;}
        if(pc===100){s.appendChild(el("b",null,"All done and delivered"));}
        else if(c.d>today&&k===0){s.appendChild(el("b",null,"Coming up"));s.appendChild(document.createTextNode(" \u00b7 I can't wait for your day"));}
        else{s.appendChild(el("b",null,"Now "));s.appendChild(document.createTextNode(steps[next]||""));}
        cd.appendChild(s);
        var dots=el("div","sp-dots");steps.forEach(function(lbl,i){var d=el("i",done[i]?"on":"");d.title=lbl;dots.appendChild(d);});cd.appendChild(dots);
        list.appendChild(cd);});
      if(!n)list.appendChild(el("p","sp-empty","No weddings match that search."));}
    draw("");f.addEventListener("input",function(){draw(f.value.trim().toLowerCase());});
    if(J.updated)box.appendChild(el("p","sp-up","Last updated "+nice(J.updated.slice(0,10))));
  }).catch(function(){box.innerHTML="";box.appendChild(el("p","sp-empty","Progress couldn't be loaded just now. Please try again soon."));});
})();
