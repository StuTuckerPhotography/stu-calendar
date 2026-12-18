/* Stu Tucker Photography - "check your date" enquiry picker.
   Every date looks the same (neutral). Couples pick a date, choose a package to see the price, fill in their details
   and send. Only AFTER sending are they told whether the date is free:
     available   -> "Good news, I'm available" and on to the thank-you page
     unavailable -> "Sorry, this date is unavailable, I'll send you a recommendation"
   The enquiry email (Formspree, same as the booking calendar) says at the top which one they were told.

   Loaded by:  <div id="stu-calendar"></div><script src="https://stutuckerphotography.github.io/stu-calendar/enquire.js"></script>

   It reads calendar.js live and runs it in "enquire" mode, so dates, packages, prices and rules always match the
   booking calendar with nothing to keep in sync. calendar.js itself is NOT changed (so the CRM copy is untouched).
   Its own visit counts are kept apart from the booking calendar's: they show in GoatCounter under "enq/". */
(function(){
  var SRC="https://stutuckerphotography.github.io/stu-calendar/calendar.js";
  var host=document.getElementById("stu-calendar");
  if(!host){host=document.createElement("div");host.id="stu-calendar";var s=document.currentScript;if(s&&s.parentNode)s.parentNode.insertBefore(host,s);else document.body.appendChild(host);}
  var fail=function(){host.innerHTML='<p style="font-family:system-ui,sans-serif;text-align:center;color:#555">Sorry, the date checker isn\u2019t loading right now. Please email <a href="mailto:hello@stutuckerphotography.co.uk">hello@stutuckerphotography.co.uk</a> with your date and I\u2019ll get straight back to you.</p>';};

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
    swap("Pick your date to see if I'm available, then choose a package to see the price for that day.","Pick your date and a package to see your price. Send me your details and I'll let you know straight away if I'm free.");
    swap("Tap your wedding date to check if I'm free","Tap your wedding date to get started");
    swap("Tap your wedding date to see if I\\u2019m free, then choose a package to see the price.","Tap your wedding date, then choose a package to see the price.");
    // work out the answer when they press send (Elope on a date with one wedding already counts as available)
    swap('try{const res=await fetch(FORMSPREE,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({\n          _subject:"New wedding enquiry',
      'const _k=key(d),_ok=!(closed(d)||HOLIDAYS.has(_k)||famBlocked(_k,d)||(BOOKED.has(_k)&&!(EL1.has(_k)&&p.name==="ELOPE"))),_el=_ok&&BOOKED.has(_k);\n      try{const res=await fetch(FORMSPREE,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({\n          _subject:(_ok?"AVAILABLE":"BOOKED, send a recommendation")+" \\u00b7 New wedding enquiry');
    swap('_subject:(_ok?"AVAILABLE":"BOOKED, send a recommendation")+" \\u00b7 New wedding enquiry: "+full(d)+" \\u00b7 "+plabel(p,r), _replyto:v.email.trim(),',
      '_subject:(_ok?"AVAILABLE":"BOOKED, send a recommendation")+" \\u00b7 New wedding enquiry: "+full(d)+" \\u00b7 "+plabel(p,r), _replyto:v.email.trim(), "Told the couple":_ok?(_el?"Available for an Elope (you already have a wedding that day)":"Available"):"Unavailable, you\'ll send them a recommendation",');
    // the message they see after sending
    var a=js.indexOf('panel.innerHTML=\'<div class="bc-step">Enquiry sent</div><p class="bc-date">Thank you, \'+esc(v.first.trim())+\'!</p><p class="bc-muted">Your enquiry for <b>\'+full(d)+\'</b>');
    var b=a<0?-1:js.indexOf("goThanks();",a);
    if(a<0||b<0||js.indexOf('panel.innerHTML=\'<div class="bc-step">Enquiry sent</div><p class="bc-date">Thank you, \'+esc(v.first.trim())+\'!</p><p class="bc-muted">Your enquiry for',a+1)>=0)throw new Error("enquire patch: thank-you message not found");
    js=js.slice(0,a)+
      'track(_ok?"form/told-available":"form/told-unavailable",_ok?"Told available":"Told unavailable",true);'+
      'if(_ok){panel.innerHTML=\'<div class="bc-step">Enquiry sent</div><p class="bc-yes" role="status">Good news, I\\\'m available!</p><p class="bc-date">\'+full(d)+\'</p><p class="bc-muted">Thank you, \'+esc(v.first.trim())+\'. I\\\'m free on your date\'+(_el?\' for an Elope, depending on your ceremony time,\':\'\')+\' and I\\\'ll be in touch personally by email very soon. I\\\'ll drop you a WhatsApp and text too so you know it\\\'s on its way, so do keep an eye on your junk folder just in case.</p>\';goThanks();}'+
      'else{panel.innerHTML=\'<div class="bc-step">Enquiry sent</div><p class="bc-no" role="status">Sorry, this date is unavailable</p><p class="bc-date">\'+full(d)+\'</p><p class="bc-muted">Thank you so much for thinking of me, \'+esc(v.first.trim())+\'. I\\\'m not available on your date, but I\\\'ll be in touch personally with a recommendation for another photographer I trust.</p>\';}'+
      js.slice(b+"goThanks();".length);
    return js;
  }

  fetch(SRC,{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.text();})
    .then(function(js){(new Function(patch(js)))();})
    .catch(function(e){if(window.console)console.warn(e);if(!document.getElementById("bcGrid"))fail();});
})();
