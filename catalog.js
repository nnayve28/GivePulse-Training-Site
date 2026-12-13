// Shared by every page: tutorial catalog, program notes, saved choices.
  // ---------- Site catalog: every USD tutorial, built or planned ----------
// built:true pages link for real; the rest show "Coming soon" until written.
const CATALOG = [
  {id:'verify',  title:'Verify impacts and timesheets', desc:'Review logged hours, then verify, fix, or dispute them.', roles:['admin'], programs:[], tags:'verify approve dispute bulk timesheet hours pending', built:true, href:'verify-impacts.html'},
  {id:'edit',    title:'Edit or correct an impact', desc:'Fix a wrong date, hours, verifier, or sharing setting before you verify.', roles:['admin'], programs:[], tags:'edit fix wrong hours update impact', built:true, href:'edit-impact.html'},
  {id:'addfor',  title:"Add an impact for someone who didn't register", desc:'Record hours for a person who served but never signed up, or for many people at once.', roles:['admin'], programs:[], tags:'add impact unregistered walk-in', built:true, href:'add-impact-for-someone.html'},
  {id:'roles',   title:'Give someone admin, event, or check-in access', desc:'Pick the smallest role that lets someone do their job, and remove it when they\'re done.', roles:['admin'], programs:[], tags:'roles admin events manager check-in attendant access', built:true, href:'roles-and-access.html'},
  {id:'export',  title:'Export verified hours for reports', desc:'Pull a clean CSV of verified hours for USD reporting.', roles:['admin','faculty'], programs:[], tags:'export report csv verified hours data', built:true, href:'export-hours.html'},
  {id:'event',   title:'Create and publish an event', desc:'Post a service opportunity so people can register and log hours.', roles:['admin','partner'], programs:[], tags:'event create shift registration publish', built:true, href:'create-event.html'},
  {id:'checkin', title:'Check volunteers in with kiosk or the mobile app', desc:'Sign people in at the event so their hours are recorded for you.', roles:['admin','partner'], programs:['yei'], tags:'check in sign in kiosk qr mobile app attendance', built:true, href:'check-in.html'},
  {id:'affil',   title:'Subgroups vs. affiliates at USD', desc:'Connect your group with campus units and community partners the right way.', roles:['admin'], programs:['unit','border'], tags:'affiliate subgroup network partner', built:true, href:'subgroups-and-affiliates.html'},
  {id:'log',     title:'Log an impact', desc:'Record your service hours so they count.', roles:['student'], programs:[], tags:'log add impact hours reflection', built:true, href:'log-an-impact.html'},
  {id:'timesheet', title:'Log a timesheet', desc:'Log several dates of service in one submission.', roles:['student'], programs:['cc'], tags:'timesheet biweekly hours draft', built:true, href:'log-a-timesheet.html'},
  {id:'course',  title:'Log hours for a C or PS course', desc:'Make sure your service counts for your class.', roles:['student'], programs:['course'], tags:'course class service learning designated', built:true, href:'log-course-hours.html'},
  {id:'fix',     title:'Fix an impact logged to the wrong group', desc:'Correct a mistake in an impact you already submitted.', roles:['student'], programs:[], tags:'wrong group move fix impact resend', built:true, href:'fix-an-impact.html'},
  {id:'transcript', title:'Download your hours transcript', desc:'Get proof of your verified service hours.', roles:['student'], programs:['cc','smac'], tags:'transcript certificate summary proof hours', built:true, href:'hours-transcript.html'},
  {id:'class',   title:'Find and manage your class page', desc:'See your students\' course hours and reflections in one place.', roles:['faculty'], programs:['course'], tags:'class course page academia', built:true, href:'class-page.html'},
  {id:'canvas',  title:'Use GivePulse with Canvas', desc:'Get students from your Canvas course to GivePulse to log their hours.', roles:['faculty','student'], programs:['course'], tags:'canvas lms course link integration lti module', built:true, href:'canvas.html'},
  {id:'term',    title:'Close a class at the end of the term', desc:'Close finished classes so the data is preserved and new terms stay clean.', roles:['faculty'], programs:['course'], tags:'close term class semester', built:true, href:'close-a-term.html'},
  {id:'join',    title:'Affiliate your organization with USD', desc:'Get your organization on GivePulse and connected to USD students.', roles:['partner'], programs:[], tags:'affiliate join partner organization group', built:true, href:'affiliate-with-usd.html'},
  {id:'pverify', title:'Verify student hours as a site supervisor', desc:'Confirm the hours USD students served at your site.', roles:['partner'], programs:['cc','yei','smac','course'], tags:'verify dispute student hours supervisor', built:true, href:'partner-verify-hours.html'}
];
const ROLE_NAME = {admin:'Admin & staff', student:'Student', faculty:'Faculty', partner:'Partner'};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {get:k=>{try{return localStorage.getItem(k)}catch(e){return null}}, set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};

  // Only facts from the program's public page; everything else is a marked placeholder.
const PROGRAM_NOTES = {
  cc:    ['College Corps', '450 hours, Aug 2026 to May 2027. Timesheets every two weeks.', 'Staff: add who verifies timesheets, and the deadline.'],
  yei:   ['Youth Engagement Initiative', 'About 40 Work Study tutors in Linda Vista K-12 classrooms.', 'Staff: add who verifies tutor hours.'],
  micah: ['MICAH Fellowship', '', 'Staff: add who verifies fellows’ hours.'],
  smac:  ['Scott MacDonald Scholars', '300+ hours a year with anchor partners.', 'Staff: add who verifies scholar hours.'],
  course:['C / PS courses', 'Check the right course is attached to each impact.', 'Staff: add whether faculty or partners verify.'],
  border:['Cross-border engagement', '', 'Staff: add verification rules.'],
  unit:  ['Other campus units', '', 'Unit admins: add verification rules.']
};

const PROGRAM_NAME = {'':'All Mulvaney programs', cc:'College Corps', yei:'Youth Engagement Initiative', micah:'MICAH Fellowship', smac:'Scott MacDonald Scholars', course:'C / PS course', border:'Cross-border engagement', unit:'Other campus unit'};

// Choices come from a preset link (?role=student&program=cc) first, then the browser.
(function(){
  try {
    const u = new URLSearchParams(location.search);
    if (ROLE_NAME[u.get('role')]) localStorage.setItem('gp-role', u.get('role'));
    if (u.has('program') && u.get('program') in PROGRAM_NAME) localStorage.setItem('gp-program', u.get('program'));
  } catch(e) {}
})();
function getChoice(){ return { role: store.get('gp-role') || '', program: store.get('gp-program') || '' }; }

// Site search shared by every page's header.
function initSearch(rootPrefix){
  const qIn = document.getElementById('q'), resUl = document.getElementById('results');
  if (!qIn) return;
  const href = t => rootPrefix + t.href;
  function itemHTML(t){
    const who = t.roles.map(r => ROLE_NAME[r]).join(', ');
    return t.built
      ? `<a href="${href(t)}">${esc(t.title)}<small>${esc(who)}</small></a>`
      : `<span class="none">${esc(t.title)}<span class="soon">Coming soon</span><small>${esc(who)}</small></span>`;
  }
  function search(){
    const c = getChoice();
    const words = qIn.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) { resUl.hidden = true; return; }
    const hits = CATALOG
      .filter(t => words.every(w => (t.title + ' ' + t.tags).toLowerCase().includes(w)))
      .sort((a,b) => (b.roles.includes(c.role) - a.roles.includes(c.role)) || (b.programs.includes(c.program) - a.programs.includes(c.program)) || (!!b.built - !!a.built))
      .slice(0, 8);
    resUl.innerHTML = hits.length
      ? hits.map(t => `<li>${itemHTML(t)}</li>`).join('')
      : `<li><span class="none">No tutorials match \u201c${esc(qIn.value)}\u201d yet. Try \u201chours\u201d or \u201cevent.\u201d</span></li>`;
    resUl.hidden = false;
  }
  qIn.addEventListener('input', search);
  qIn.addEventListener('focus', search);
  qIn.addEventListener('keydown', e => { if (e.key === 'Escape') { qIn.value = ''; resUl.hidden = true; } });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) resUl.hidden = true; });
}

// Shared behavior for every tutorial page. Each page calls initTutorial('<catalog id>', [related ids]).
function initTutorial(pageId, related){
  initSearch('');
  const choice = getChoice();
  const me = CATALOG.find(t => t.id === pageId);

  // "Viewing as" bar: choices are made on the home page only
  const v = document.getElementById('viewing');
  if (v) v.innerHTML = choice.role
    ? `Viewing as <b>${esc(ROLE_NAME[choice.role])}</b>${choice.program ? ` · <b>${esc(PROGRAM_NAME[choice.program])}</b>` : ''} <a href="index.html#choose">Change</a>`
    : `<a href="index.html#choose">Choose your role and program</a> to see what applies to you`;

  // Program note from the saved program
  const progNote = document.getElementById('prog-note'), n = PROGRAM_NOTES[choice.program];
  if (progNote && n) {
    progNote.hidden = false;
    progNote.innerHTML = `<h3>For ${esc(n[0])}</h3>${n[1] ? `<p>${esc(n[1])}</p>` : ''}<p class="todo">${esc(n[2])}</p>`;
  }
  // Heads-up when this guide isn't meant for the visitor's role
  if (progNote && me && choice.role && !me.roles.includes(choice.role)) {
    progNote.hidden = false;
    progNote.insertAdjacentHTML('afterbegin', `<p style="margin:0 0 .75rem;padding-bottom:.75rem;border-bottom:1px solid var(--line)"><b>This guide is for ${esc(me.roles.map(r => ROLE_NAME[r]).join(', '))}.</b> <a href="index.html#yours">See training for ${esc(ROLE_NAME[choice.role])}</a></p>`);
  }

  // Related tutorials (on-site only)
  const rl = document.getElementById('related-list');
  if (rl) rl.innerHTML = (related || []).map(id => {
    const t = CATALOG.find(x => x.id === id);
    return `<li>${t.built ? `<a href="${t.href}">${esc(t.title)}</a>` : `<span class="none" style="display:flex;justify-content:space-between;gap:1rem;padding:.75rem .25rem">${esc(t.title)}<span class="soon">Coming soon</span></span>`}</li>`;
  }).join('');

  // Tabs with arrow-key support (one tab set per page). A tab with data-role opens first for that role.
  const tabs = [...document.querySelectorAll('[role=tab]')];
  function pick(t){
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
  }
  tabs.forEach((t,i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const nx = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; pick(nx); nx.focus();
      }
    });
  });
  const roleTab = tabs.find(t => t.dataset.role === choice.role);
  if (roleTab) pick(roleTab);

  // Quick check
  document.querySelectorAll('.q').forEach(q => q.querySelectorAll('.opts button').forEach(b => b.addEventListener('click', () => {
    const right = q.dataset.right;
    q.querySelectorAll('.opts button').forEach(x => x.classList.remove('right','wrong'));
    b.classList.add(b.dataset.o === right ? 'right' : 'wrong');
    if (b.dataset.o !== right) q.querySelector(`[data-o="${right}"]`).classList.add('right');
    q.querySelector('.why').hidden = false;
  })));

  // Highlight the current section in the side menu
  const links = [...document.querySelectorAll('.toc a')];
  const tocObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-30% 0px -60% 0px' });
  document.querySelectorAll('main section').forEach(s => tocObs.observe(s));
}
