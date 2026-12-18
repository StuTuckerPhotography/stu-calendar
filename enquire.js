/* Stu Tucker Photography - "check your date" enquiry picker.
   Every date looks the same (neutral). Couples pick a date, choose a package to see the price, fill in their details
   and send. Only AFTER sending are they told the answer:
     free date                      -> "Good news, I'm available", then on to the thank-you page
     a day with one Elope already   -> Elope chosen: "I already have an Elopement on this date ... may be able to shoot for you"
                                       other package: "... can't take a full day booking on this date" (+ recommendation)
     booked / closed                -> "Sorry, this date is unavailable, I'll send you a recommendation"
   The enquiry email (Formspree, same as the booking calendar) says at the top which one they were told.
   The CRM's "Date checker" tab shows the same messages (it uses the same wording, kept in step by hand: tools/enq_snip.py).

   Loaded by:  <div id="stu-calendar"></div><script src="https://stutuckerphotography.github.io/stu-calendar/enquire.js"></script>

   It reads calendar.js live and runs it in "enquire" mode, so dates, packages, prices and rules always match the
   booking calendar with nothing to keep in sync. calendar.js itself is NOT changed (so the CRM copy is untouched).
   Its own visit counts are kept apart from the booking calendar's: they show in GoatCounter under "enq/". */
(function(){
  var SRC="https://stutuckerphotography.github.io/stu-calendar/calendar.js";
  var host=document.getElementById("stu-calendar");
  if(!host){host=document.createElement("div");host.id="stu-calendar";var s=document.currentScript;if(s&&s.parentNode)s.parentNode.insertBefore(host,s);else document.body.appendChild(host);}
  var fail=function(){host.innerHTML='<p style="font-family:system-ui,sans-serif;text-align:center;color:#555">Sorry, the date checker isn\u2019t loading right now. Please email <a href="mailto:hello@stutuckerphotography.co.uk">hello@stutuckerphotography.co.uk</a> with your date and I\u2019ll get straight back to you.</p>';};
  var STATUS="const _k=key(d),_shut=closed(d)||HOLIDAYS.has(_k)||famBlocked(_k,d),_bk=BOOKED.has(_k),_e1=_bk&&EL1.has(_k)&&!_shut,_st=_shut?\"no\":_e1?(p.name===\"ELOPE\"?\"elope\":\"elopefull\"):_bk?\"no\":\"yes\";const _subj={yes:\"AVAILABLE\",elope:\"ELOPE, check their ceremony time\",elopefull:\"ELOPE ONLY, can't do a full day\",no:_bk?\"YOU'RE BOOKED ON THIS DATE\":\"YOU'RE CLOSED ON THIS DATE\"}[_st];const _told={yes:\"Available\",elope:\"You already have an Elopement that day. They're planning an Elope, so it depends on their ceremony time\",elopefull:\"You already have an Elopement that day, so no full day. Told them an Elope may be possible depending on timings\",no:(_bk?\"You were already booked on this date.\":\"This date was closed in your calendar (holiday or day off).\")+\" Told them you may be in touch with recommendations if you have any for their date\"}[_st];const _nm=esc(v.first.trim()),_jf=\" so do keep an eye on your junk folder just in case.\";const _res={yes:`<p class=\"bc-yes\" role=\"status\">Good news, I'm available!</p><p class=\"bc-date\">${full(d)}</p><p class=\"bc-muted\">Thank you, ${_nm}. I'm free on your date and I'll be in touch personally by email very soon. I'll drop you a WhatsApp and text too so you know it's on its way,${_jf}</p>`,elope:`<p class=\"bc-yes\" role=\"status\">I already have an Elopement on this date, but it's good news!</p><p class=\"bc-date\">${full(d)}</p><p class=\"bc-muted\">Thank you, ${_nm}. As you're planning an Elopement, depending on your timings I may be able to shoot for you. I'll be in touch personally very soon to check your ceremony time,${_jf}</p>`,elopefull:`<p class=\"bc-no\" role=\"status\">I already have an Elopement on this date</p><p class=\"bc-date\">${full(d)}</p><p class=\"bc-muted\">Thank you, ${_nm}. Unfortunately I can't take a full day booking on this date. If you're planning an Elopement, depending on your timings I may be able to shoot for you. Otherwise, I may be in touch with recommendations if I have any for your date.</p>`,no:`<p class=\"bc-no\" role=\"status\">Sorry, this date is unavailable</p><p class=\"bc-date\">${full(d)}</p><p class=\"bc-muted\">Thank you so much for thinking of me, ${_nm}. Unfortunately I'm not available on your date. I may be in touch with recommendations if I have any for your date.</p>`}[_st];\n      ";

  // Each change is made exactly once; if calendar.js ever changes shape, nothing half-works: the fallback message shows instead.
  function patch(js){
    var swap=function(a,b){var n=js.split(a).length-1;if(n!==1)throw new Error("enquire patch: expected 1 of "+a.slice(0,60)+", found "+n);js=js.replace(a,function(){return b;});};
    js=js.replace(/const CALENDAR_IN_USE=(true|false);/,"const CALENDAR_IN_USE=true;");
    swap('path:"cal/"+path','path:"enq/"+path');
    // every future date (not today) is a plain, tappable date that goes straight to the packages
    swap('if(HIDE_UNTIL_CLICK&&a&&k!==sel){','if(dt>today){c="bc-day plain";a=\' data-k="\'+k+\'"\';t="Tap to choose this date";}if(HIDE_UNTIL_CLICK&&a&&k!==sel){');
    // no "This date is available" above the packages
    swap("'<p class=\"bc-yes\" role=\"status\">This date is available</p>')+'<div class=\"bc-step\">Step 2 of 3","'')+'<div class=\"bc-step\">Step 2 of 3");
    // wording
    swap("Pick your date to see if I'm available, then choose a package to see the price for that day.","");
    swap(".stp-cal .lede{color:var(--ink-2);max-width:62ch;margin:10px 0 0}",".stp-cal .lede{color:var(--ink-2);max-width:62ch;margin:10px 0 0}.stp-cal .lede:empty{display:none}");
    swap("Tap your wedding date to check if I'm free","Tap your wedding date to get started");
    swap("Tap your wedding date to see if I\\u2019m free, then choose a package to see the price.","Tap your wedding date, then choose a package to see the price.");
    // work out the answer when they press send
    swap('try{const res=await fetch(FORMSPREE,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({\n          _subject:"New wedding enquiry',
      STATUS+'try{const res=await fetch(FORMSPREE,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({\n          _subject:_subj+" \\u00b7 New wedding enquiry');
    swap('_subject:_subj+" \\u00b7 New wedding enquiry: "+full(d)+" \\u00b7 "+plabel(p,r), _replyto:v.email.trim(),',
      '_subject:_subj+" \\u00b7 New wedding enquiry: "+full(d)+" \\u00b7 "+plabel(p,r), _replyto:v.email.trim(), "Told the couple":_told,');
    // the message they see after sending
    var start='panel.innerHTML=\'<div class="bc-step">Enquiry sent</div><p class="bc-date">Thank you, \'+esc(v.first.trim())+\'!</p><p class="bc-muted">Your enquiry for <b>\'+full(d)+\'</b>';
    var a=js.indexOf(start), b=a<0?-1:js.indexOf("goThanks();",a);
    if(a<0||b<0||js.indexOf(start,a+1)>=0)throw new Error("enquire patch: thank-you message not found");
    js=js.slice(0,a)+'track("form/told-"+_st,"Told: "+_st,true);panel.innerHTML=\'<div class="bc-step">Enquiry sent</div>\'+_res;if(_st==="yes"||_st==="elope")goThanks();'+js.slice(b+"goThanks();".length);
    return js;
  }

  // Backup link under the date checker, to the Studio Ninja enquiry form on the contact page (Short Enquiry Form 2027)
  var BACKUP="https://app.studioninja.co/contactform/parser/0a800fc8-6fec-1a6e-816f-f1a4d89e0de9/0a800fe8-a27f-1c42-81a2-862f945b7ea5";
  // Tapping it opens the Studio Ninja form right underneath (tap again to hide it); it never leaves the page.
  var fb=document.createElement("div");fb.id="stu-enq-backup";fb.style.cssText="text-align:center;margin:18px auto 0;max-width:720px;font-family:Manrope,system-ui,-apple-system,sans-serif";
  fb.innerHTML='<button type="button" id="stuEnqBackupBtn" aria-expanded="false" aria-controls="stuEnqBackupForm" style="display:inline-block;padding:10px 18px;border:1px solid #CFC9BA;border-radius:999px;background:#fff;color:#373737;font:600 14px Manrope,system-ui,-apple-system,sans-serif;cursor:pointer">Form not working? Use this one</button><div id="stuEnqBackupForm" hidden style="margin-top:16px;text-align:left"></div>';
  fb.querySelector("button").onclick=function(){var btn=this,box=document.getElementById("stuEnqBackupForm"),open=box.hidden;
    if(open&&!box.firstChild){box.innerHTML='<iframe id="sn-form-stuenq" src="'+BACKUP+'" title="Wedding enquiry form" height="700" scrolling="no" allowfullscreen style="min-width:100%;max-width:720px;width:100%;border:0;overflow:hidden;height:700px"></iframe>';
      var rs=document.createElement("script");rs.type="text/javascript";rs.setAttribute("data-iframe-id","sn-form-stuenq");rs.src="https://app.studioninja.co/client-assets/form-render/assets/scripts/iframeResizer.js";box.appendChild(rs);}
    box.hidden=!open;btn.setAttribute("aria-expanded",String(open));btn.textContent=open?"Hide this form":"Form not working? Use this one";
    if(open&&box.scrollIntoView)box.scrollIntoView({behavior:"smooth",block:"start"});};
  if(host.parentNode)host.parentNode.insertBefore(fb,host.nextSibling);

  fetch(SRC,{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.text();})
    .then(function(js){(new Function(patch(js)))();})
    .catch(function(e){if(window.console)console.warn(e);if(!document.getElementById("bcGrid"))fail();});
})();
