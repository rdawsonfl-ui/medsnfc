module.exports=(req,res)=>{
  const q=req.query||{};
  const d=String(q.d||"").replace(/\D/g,"").slice(0,8);
  const h=Math.min(23,Math.max(0,parseInt(q.h,10)||0));
  const m=Math.min(59,Math.max(0,parseInt(q.m,10)||0));
  if(d.length!==8){res.statusCode=400;res.end("bad date");return;}
  const pad=n=>String(n).padStart(2,"0");
  const name=String(q.n||"Take your meds").replace(/[^\w ]/g,"").slice(0,40);
  const endM=m+10, eh=h+Math.floor(endM/60), em=endM%60;
  const start=d+"T"+pad(h)+pad(m)+"00";
  const end=d+"T"+pad(Math.min(eh,23))+pad(eh>23?59:em)+"00";
  const stamp=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
  const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//MedsNFC//EN","BEGIN:VEVENT",
    "UID:medsnfc-"+start+"-"+Date.now()+"@medsnfc","DTSTAMP:"+stamp,
    "DTSTART:"+start,"DTEND:"+end,
    ...(q.r==="daily"?["RRULE:FREQ=DAILY"]:[]),
    "SUMMARY:"+name,"DESCRIPTION:Open MedsNFC and tap after taking your meds",
    "BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+name,"TRIGGER:PT0M","END:VALARM",
    "END:VEVENT","END:VCALENDAR"].join("\r\n");
  res.setHeader("Content-Type","text/calendar; charset=utf-8");
  res.setHeader("Content-Disposition","inline; filename=meds-alarm.ics");
  res.setHeader("Cache-Control","no-store");
  res.end(ics);
};
