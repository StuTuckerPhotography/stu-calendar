# Shared status + result code for the date checker (website enquire.js and the CRM tab), so both say exactly the same.
STATUS = ('const _k=key(d),_shut=closed(d)||HOLIDAYS.has(_k)||famBlocked(_k,d),_bk=BOOKED.has(_k),_e1=_bk&&EL1.has(_k)&&!_shut,'
  '_st=_shut?"no":_e1?(p.name==="ELOPE"?"elope":"elopefull"):_bk?"no":"yes";'
  'const _subj={yes:"AVAILABLE",elope:"ELOPE, check their ceremony time",elopefull:"ELOPE ONLY, can\'t do a full day",no:"BOOKED, send a recommendation"}[_st];'
  'const _told={yes:"Available",elope:"You already have an Elopement that day. They\'re planning an Elope, so it depends on their ceremony time",'
  'elopefull:"You already have an Elopement that day, so no full day. Told them an Elope may be possible depending on timings",'
  'no:"Unavailable. Told them you\'ll send a recommendation"}[_st];'
  'const _nm=esc(v.first.trim()),_jf=" so do keep an eye on your junk folder just in case.";'
  'const _res={'
  'yes:`<p class="bc-yes" role="status">Good news, I\'m available!</p><p class="bc-date">${full(d)}</p><p class="bc-muted">Thank you, ${_nm}. I\'m free on your date and I\'ll be in touch personally by email very soon. I\'ll drop you a WhatsApp and text too so you know it\'s on its way,${_jf}</p>`,'
  'elope:`<p class="bc-yes" role="status">I already have an Elopement on this date</p><p class="bc-date">${full(d)}</p><p class="bc-muted">Thank you, ${_nm}. As you\'re planning an Elopement, depending on your timings I may be able to shoot for you. I\'ll be in touch personally very soon to check your ceremony time,${_jf}</p>`,'
  'elopefull:`<p class="bc-no" role="status">I already have an Elopement on this date</p><p class="bc-date">${full(d)}</p><p class="bc-muted">Thank you, ${_nm}. Unfortunately I can\'t take a full day booking on this date. If you\'re planning an Elopement, depending on your timings I may be able to shoot for you. I\'ll be in touch personally either way, with a recommendation for another photographer I trust if it isn\'t the right fit.</p>`,'
  'no:`<p class="bc-no" role="status">Sorry, this date is unavailable</p><p class="bc-date">${full(d)}</p><p class="bc-muted">Thank you so much for thinking of me, ${_nm}. I\'m not available on your date, but I\'ll be in touch personally with a recommendation for another photographer I trust.</p>`'
  '}[_st];\n      ')
