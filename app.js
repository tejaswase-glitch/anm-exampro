import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const $ = (id) => document.getElementById(id);
let mode = "login", language = "en", recoveryMode = false;
function setMode(next){mode=next;$("loginTab").classList.toggle("active",mode==="login");$("signupTab").classList.toggle("active",mode==="signup");$("nameLabel").classList.toggle("hidden",mode!=="signup");$("rollLabel").classList.toggle("hidden",mode!=="signup");$("fullName").required=mode==="signup";$("submitButton").textContent=mode==="login"?"Login":"Register";$("message").textContent="";}
$("loginTab").addEventListener("click",()=>setMode("login"));
$("signupTab").addEventListener("click",()=>setMode("signup"));
$("forgotPassword").addEventListener("click",async()=>{const email=$("email").value.trim();if(!email){$("message").textContent="Please enter your administrator email address first."; $("email").focus();return;}try{$("forgotPassword").disabled=true;$("message").textContent="Sending password reset email…";const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:"https://tejaswase-glitch.github.io/anm-exampro/"});if(error)throw error;$("message").textContent="Reset email requested. Check Inbox and Spam for the Supabase password-reset email.";}catch(err){$("message").textContent="Reset email error: "+(err.message||"Please try again.");}finally{$("forgotPassword").disabled=false;}});
supabase.auth.onAuthStateChange((event)=>{if(event==="PASSWORD_RECOVERY"){recoveryMode=true;$("authForm").classList.remove("hidden");$("dashboard").classList.add("hidden");$("loginTab").classList.add("hidden");$("signupTab").classList.add("hidden");$("fullName").required=false;$("rollLabel").classList.add("hidden");$("password").value="";$("password").placeholder="Enter your new password";$("password").autocomplete="new-password";$("submitButton").textContent="Save new password";$("forgotPassword").classList.add("hidden");$("message").textContent="Choose a new password for your account.";}});
$("languageToggle").addEventListener("click",()=>{language=language==="en"?"mr":"en";$("languageToggle").textContent=language==="en"?"मराठी":"English";document.querySelectorAll("[data-en]").forEach(el=>el.textContent=el.dataset[language]);});
$("authForm").addEventListener("submit",async(e)=>{e.preventDefault();$("submitButton").disabled=true;$("message").textContent="Please wait…";try{const email=$("email").value.trim(),password=$("password").value;if(recoveryMode){const {error}=await supabase.auth.updateUser({password});if(error)throw error;recoveryMode=false;$("message").textContent="Password updated successfully. You can now log in with your new password.";$("password").value="";$("password").placeholder="Password";$("submitButton").textContent="Login";$("loginTab").classList.remove("hidden");$("signupTab").classList.remove("hidden");await supabase.auth.signOut();}else if(mode==="signup"){const {data,error}=await supabase.auth.signUp({email,password,options:{data:{full_name:$("fullName").value.trim(),roll_number:$("rollNumber").value.trim()}}});if(error)throw error;$("message").textContent=data.session?"Registration successful. You can now use your account.":"Registration created. If email confirmation is enabled, confirm your email and then log in."; }else{const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;await showDashboard(data.user);}}catch(err){$("message").textContent=err.message||"Something went wrong.";}finally{$("submitButton").disabled=false;}});
async function showDashboard(user){
 $("authForm").classList.add("hidden");$("dashboard").classList.remove("hidden");
 const {data:profile,error}=await supabase.from("profiles").select("full_name,role,is_approved,email,roll_number").eq("id",user.id).maybeSingle();
 const isAdmin=!error&&profile?.role==="admin";
 const isStudent=!error&&profile?.role==="student";
 const isDashboardRole=isAdmin||isStudent;
 document.body.classList.toggle("admin-mode",isDashboardRole);
 // Hide the public landing/login shell for both signed-in dashboard roles.
 for(const selector of [".topbar",".welcome","main.container > .auth-card:not(#dashboard)","footer"]){
  document.querySelectorAll(selector).forEach(el=>el.style.setProperty("display",isDashboardRole?"none":"","important"));
 }
 if(isDashboardRole){
  const main=document.querySelector("main.container");
  if(main){main.style.width="100%";main.style.maxWidth="none";main.style.margin="0 auto";main.style.padding="6px 6px 20px";}
  $("dashboard").style.setProperty("display","block","important");
 }
 if(error||!profile){$("dashboard").innerHTML="<h2>Account profile unavailable</h2><p>Please contact the administrator.</p><button class='primary' id='logout'>Logout</button>";}
 else if(profile.role==="admin"){renderAdminDashboard(user,profile);}
 else if(profile.role==="student"){renderStudentDashboard(user,profile);}
 else {$("dashboard").innerHTML="<h2>Welcome, "+escapeText(profile.full_name||"Teacher")+"</h2><p>Signed in as <strong>"+escapeText(profile.role)+"</strong>.</p><p>Teacher workspace is being prepared.</p><button class='primary' id='logout'>Logout</button>";}
 const logout=$("logout");if(logout)logout.addEventListener("click",async()=>{await supabase.auth.signOut();location.reload();});
}
function setStudentView(view){
 const ids={home:"studentHome",tests:"studentTests",taking:"studentTaking",results:"studentResults",theory:"studentTheory",profile:"studentProfile"};
 Object.entries(ids).forEach(([key,id])=>{const el=$(id);if(el)el.classList.toggle("hidden",key!==view);});
 if(view==="tests")loadStudentAvailableTests();
 if(view==="results")$("studentResults")?.scrollIntoView({behavior:"smooth",block:"start"});
}
function renderStudentDashboard(user,profile){
 const key="anm-theory-draft-"+user.id;
 $("dashboard").innerHTML='<div class="admin-head admin-head-clean student-head-clean"><button class="menu-toggle admin-menu-toggle" id="studentMenuToggle" type="button" aria-label="Open student menu">⋮</button><div><p class="admin-eyebrow">ANM EXAMPRO · STUDENT</p><h2>My Dashboard</h2><p>Welcome, '+escapeText(profile.full_name||"Student")+'</p></div></div><section id="studentHome" class="admin-home"><div class="admin-overview-intro"><div><span class="admin-section-kicker">YOUR LEARNING</span><h3>Ready for your next test?</h3><p>Practice, track your attempts and improve your score.</p></div><span class="admin-live-dot">Student</span></div><div class="student-primary-action"><button type="button" id="newTestButton"><span>＋</span><strong>New Test</strong><small>Browse available mock tests</small></button></div><div class="admin-stat-grid student-stat-grid"><article class="admin-stat stat-subjects"><span>📝</span><small>Tests Given</small><strong id="studentTestsGiven">—</strong></article><article class="admin-stat stat-students"><span>🏆</span><small>My Score</small><strong id="studentMyScore">—</strong></article><article class="admin-stat stat-tests"><span>📚</span><small>Available Tests</small><strong id="studentAvailableCount">—</strong></article></div><section class="admin-panel student-summary-panel"><div class="admin-panel-heading"><div><h3>My learning summary</h3><p class="admin-help">Your activity and progress at a glance.</p></div></div><p id="studentSummaryText" class="student-summary-text">Loading your progress…</p></section><section class="admin-panel student-recent-panel"><div class="admin-panel-heading"><div><h3>Quick access</h3><p class="admin-help">Continue where you left off.</p></div></div><div class="admin-quick-grid student-quick-grid"><button type="button" data-student-action="tests">📝<span>New Test</span></button><button type="button" data-student-action="results">🏆<span>My Results</span></button><button type="button" data-student-action="theory">✍️<span>Theory Writing</span></button><button type="button" data-student-action="profile">👤<span>My Profile</span></button></div></section></section><section id="studentTests" class="hidden student-page-section"><div class="admin-page-title"><span class="admin-section-kicker">PRACTICE CENTRE</span><h3>Available Tests</h3><p>Mock tests published by your administrator.</p></div><section class="admin-panel"><div id="studentAvailableTests" class="student-available-list"><p>Loading available tests…</p></div></section></section><section id="studentTaking" class="hidden student-page-section"><div id="studentExamRunner"></div></section><section id="studentResults" class="hidden student-page-section"><div class="admin-page-title"><span class="admin-section-kicker">YOUR PERFORMANCE</span><h3>My Results</h3><p>Your submitted tests and evaluated scores.</p></div><section class="admin-panel"><div id="studentResultDetails"><p>Loading your results…</p></div></section></section><section id="studentTheory" class="hidden student-page-section"><div class="admin-page-title"><span class="admin-section-kicker">WRITTEN PRACTICE</span><h3>Theory Writing</h3><p>Practice long answers in Marathi or English.</p></div><section class="theory-card" id="theoryCard"><div class="theory-top"><span class="theory-tag">THEORY WRITING PRACTICE</span><span class="saved-chip" id="draftSaved">Draft ready</span></div><label class="theory-label" for="theoryLanguage">Answer language</label><select id="theoryLanguage" class="theory-control"><option value="mr">मराठी</option><option value="en">English</option></select><label class="theory-label" for="theoryMarks">Question marks</label><select id="theoryMarks" class="theory-control"><option value="5">5 marks</option><option value="10">10 marks</option><option value="15">15 marks</option></select><div class="page-target" id="pageTarget"></div><label class="theory-label" for="theoryAnswer">Your answer / तुमचे उत्तर</label><textarea id="theoryAnswer" class="theory-answer" rows="12" placeholder="येथे तुमचे उत्तर मराठीत लिहा..."></textarea><div class="page-stats"><div><strong id="wordCount">0</strong><span>Words / शब्द</span></div><div><strong id="pageEstimate">0.0</strong><span>A4 pages / पाने</span></div><div><strong id="targetStatus">—</strong><span>Progress / प्रगती</span></div></div><p class="theory-note">A4 estimate: about 200 Marathi words or 250 English words per page.</p><p class="draft-note">Draft is saved on this device only. It is not submitted to your teacher yet.</p></section></section><section id="studentProfile" class="hidden student-page-section"><div class="admin-page-title"><span class="admin-section-kicker">ACCOUNT</span><h3>My Profile</h3></div><section class="admin-panel student-profile-card"><p><strong>Name:</strong> '+escapeText(profile.full_name||"Student")+'</p><p><strong>Email:</strong> '+escapeText(profile.email||user.email||"")+'</p><p><strong>Roll number:</strong> '+escapeText(profile.roll_number||"Not added")+'</p></section></section><button type="button" id="logoutBottom" class="student-logout-bottom">↪ Logout from ANM ExamPro</button>';
 mountDashboardMenu("student");
 $("newTestButton").addEventListener("click",()=>setStudentView("tests"));
 document.querySelectorAll("[data-student-action]").forEach(btn=>btn.addEventListener("click",()=>setStudentView(btn.dataset.studentAction)));
 $("logoutBottom").addEventListener("click",async()=>{await supabase.auth.signOut();location.reload();});
 loadStudentOverview(user);
 const answer=$("theoryAnswer"),marks=$("theoryMarks"),lang=$("theoryLanguage");
 try{answer.value=localStorage.getItem(key)||"";}catch(e){}
 function refresh(){
  const words=answer.value.trim()?answer.value.trim().split(/\s+/u).length:0;
  const perPage=lang.value==="mr"?200:250;
  const pages=words/perPage;
  const targets={"5":[2.5,3],"10":[7,8],"15":[10,12]};
  const target=targets[marks.value],min=target[0],max=target[1];
  $("wordCount").textContent=words.toLocaleString();
  $("pageEstimate").textContent=pages.toFixed(1);
  $("pageTarget").innerHTML="<strong>Target: "+min+"–"+max+" A4 pages</strong><span>लक्ष्य: "+min+"–"+max+" A4 पाने</span>";
  $("targetStatus").textContent=pages>=min?"Target reached":Math.round(pages/min*100)+"%";
  $("targetStatus").classList.toggle("target-reached",pages>=min);
 }
 let saveTimer;
 answer.addEventListener("input",()=>{refresh();$("draftSaved").textContent="Saving…";clearTimeout(saveTimer);saveTimer=setTimeout(()=>{try{localStorage.setItem(key,answer.value);$("draftSaved").textContent="Saved on device";}catch(e){$("draftSaved").textContent="Save unavailable";}},350);});
 marks.addEventListener("change",refresh);
 lang.addEventListener("change",()=>{answer.placeholder=lang.value==="mr"?"येथे तुमचे उत्तर मराठीत लिहा...":"Type your answer in English here...";refresh();});
 refresh();
}
async function loadStudentOverview(user){
 const [attempts,available]=await Promise.all([
  supabase.from("exam_attempts").select("id,final_marks,status").eq("student_id",user.id).neq("status","in_progress"),
  supabase.from("exams").select("id").eq("status","published")
 ]);
 const attemptRows=attempts.data||[];
 const scored=attemptRows.filter(x=>x.final_marks!==null&&x.final_marks!==undefined);
 const average=scored.length?scored.reduce((sum,x)=>sum+Number(x.final_marks),0)/scored.length:null;
 $("studentTestsGiven").textContent=attempts.error?"—":attemptRows.length;
 $("studentMyScore").textContent=attempts.error?"—":average===null?"—":average.toFixed(1);
 $("studentAvailableCount").textContent=available.error?"—":(available.data||[]).length;
 $("studentSummaryText").textContent=attempts.error?"Your test history is not available yet.":attemptRows.length?("You have submitted "+attemptRows.length+" test attempt(s). "+(scored.length?"Your average evaluated score is "+average.toFixed(1)+".":"Your submitted answers are awaiting evaluation.")):"You have not submitted any tests yet. Start with a new test when one is published.";
 loadStudentResults(user);
}
async function loadStudentAvailableTests(){
  const host=$("studentAvailableTests");if(!host)return;
  const {data,error}=await supabase.from("exams").select("id,title,description,duration_minutes,total_marks,available_languages,max_attempts,subjects(name_en,name_mr)").eq("status","published").order("created_at",{ascending:false});
  if(error){host.innerHTML="<p class='admin-error'>Available tests could not be loaded: "+escapeText(error.message)+"</p>";return;}
  if(!data?.length){host.innerHTML="<div class='student-empty-state'><span>📘</span><strong>No tests published yet</strong><p>Your administrator has not published a mock test. Please check again later.</p></div>";return;}
  host.innerHTML=data.map(ex=>'<article class="student-test-list-card"><div><span class="student-test-subject">'+escapeText(ex.subjects?.name_en||ex.subjects?.name_mr||"ANM Practice")+'</span><h4>'+escapeText(ex.title)+'</h4><p>'+escapeText(ex.description||"Practice this mock test and check your preparation.")+'</p></div><div class="student-test-meta-row"><span>⏱ '+Number(ex.duration_minutes||0)+' min</span><span>🏅 '+Number(ex.total_marks||0)+' marks</span><span>↻ '+Number(ex.max_attempts||1)+' attempt(s)</span></div><button type="button" class="student-start-test" data-start-exam="'+ex.id+'" data-languages="'+escapeText((ex.available_languages||["en"]).join(","))+'">▶ Start Test</button></article>').join("");
  host.querySelectorAll("[data-start-exam]").forEach(btn=>btn.addEventListener("click",()=>startStudentExam(btn.dataset.startExam,btn.dataset.languages||"en")));
}

let activeStudentExam=null,studentExamTimer=null,studentExamSubmitting=false;
async function startStudentExam(examId,languagesText){
 const runner=$("studentExamRunner");if(!runner)return;
 const languages=languagesText.split(",").filter(x=>x==="en"||x==="mr");
 const preferred=languages.includes("en")?"en":(languages[0]||"en");
 runner.innerHTML="<p class='student-exam-loading'>Preparing your test…</p>";setStudentView("taking");
 const {data:startData,error:startError}=await supabase.rpc("start_student_exam",{p_exam_id:examId,p_language:preferred});
 if(startError){runner.innerHTML="<div class='student-exam-error'><strong>Could not start this test</strong><p>"+escapeText(startError.message)+"</p><button type='button' class='student-exam-secondary' id='backToTestList'>← Back to tests</button></div>";$("backToTestList")?.addEventListener("click",()=>setStudentView("tests"));return;}
 const {data:questions,error}=await supabase.from("student_exam_questions").select("question_id,question_order,marks,question_type,question_en,question_mr,options").eq("exam_id",examId).order("question_order",{ascending:true});
 if(error||!questions?.length){runner.innerHTML="<div class='student-exam-error'><strong>Questions could not be loaded</strong><p>"+escapeText(error?.message||"This test does not contain any active questions.")+"</p><button type='button' class='student-exam-secondary' id='backToTestList'>← Back to tests</button></div>";$("backToTestList")?.addEventListener("click",()=>setStudentView("tests"));return;}
 activeStudentExam={...startData,examId,questions,language:startData.language||preferred,index:0,answers:{}};
 try{const draft=JSON.parse(localStorage.getItem("anm-exam-draft-"+startData.attempt_id)||"{}");activeStudentExam.answers={...draft};}catch(e){}
 const {data:saved}=await supabase.from("exam_answers").select("question_id,selected_option,answer_text").eq("attempt_id",startData.attempt_id);
 (saved||[]).forEach(a=>activeStudentExam.answers[a.question_id]={selected_option:a.selected_option,answer_text:a.answer_text||""});
 studentExamSubmitting=false;drawStudentExamQuestion();startStudentExamTimer();
}
function drawStudentExamQuestion(){
 const a=activeStudentExam,host=$("studentExamRunner");if(!a||!host)return;
 const q=a.questions[a.index],total=a.questions.length,answer=a.answers[q.question_id]||{};
 const lang=a.language||"en",questionText=lang==="mr"?(q.question_mr||"हा प्रश्न मराठीमध्ये उपलब्ध नाही. कृपया प्रशासकांना मराठी प्रश्न जोडण्यास सांगा."):(q.question_en||q.question_mr);
 const options=Array.isArray(q.options)?q.options:[];
 const languageButtons=(a.available_languages||["en","mr"]).map(l=>'<button type="button" class="student-exam-language '+(lang===l?"active":"")+'" data-exam-language="'+l+'">'+(l==="mr"?"मराठी":"English")+'</button>').join("");
 host.innerHTML='<div class="student-exam-header"><button type="button" class="student-exam-back" id="leaveStudentExam">← Exit test</button><span class="student-exam-timer" id="studentExamClock">--:--</span></div><div class="student-exam-title"><span>ANM EXAMPRO · MOCK TEST</span><h2>'+escapeText(a.title||"Mock Test")+'</h2><p>Question '+(a.index+1)+' of '+total+' · '+Number(q.marks||0)+' mark(s)</p></div><div class="student-exam-progress"><span style="width:'+((a.index+1)/total*100)+'%"></span></div><div class="student-exam-tools">'+languageButtons+'<span class="student-exam-answered" id="studentExamAnswered"></span></div><article class="student-live-question"><div class="student-live-qno">QUESTION '+(a.index+1)+' <span>'+Number(q.marks||0)+' MARKS</span></div><h3>'+escapeText(questionText||"Question")+'</h3>'+(q.question_type==="theory"?'<label class="student-live-answer-label">Write your answer</label><textarea id="studentLiveTheoryAnswer" rows="12" placeholder="Type your answer here…">'+escapeText(answer.answer_text||"")+'</textarea>':'<div class="student-live-options">'+options.map((o,i)=>'<button type="button" class="student-live-option '+(answer.selected_option!==null&&answer.selected_option!==undefined&&Number(answer.selected_option)===i?"selected":"")+'" data-live-option="'+i+'"><span>'+String.fromCharCode(65+i)+'</span><strong>'+escapeText((lang==="mr"?(o.mr||"मराठी पर्याय उपलब्ध नाही"):(o.en||o.mr))||"")+'</strong></button>').join("")+'</div>')+'</article><div class="student-exam-navigation"><button type="button" class="student-exam-secondary" id="studentExamPrevious" '+(a.index===0?"disabled":"")+'>← Previous</button><button type="button" class="student-exam-next" id="studentExamNext" '+(a.index===total-1?"disabled":"")+'>Next →</button></div><button type="button" class="student-exam-submit" id="studentExamSubmit">Submit Test</button><p class="student-exam-footnote">Your answers are submitted securely. MCQ answers are scored automatically; written answers are sent for evaluation.</p>';
 host.querySelectorAll("[data-exam-language]").forEach(b=>b.addEventListener("click",()=>{a.language=b.dataset.examLanguage;drawStudentExamQuestion();}));
 host.querySelectorAll("[data-live-option]").forEach(b=>b.addEventListener("click",()=>{a.answers[q.question_id]={selected_option:Number(b.dataset.liveOption),answer_text:""};saveStudentExamDraft();drawStudentExamQuestion();}));
 $("studentLiveTheoryAnswer")?.addEventListener("input",e=>{a.answers[q.question_id]={selected_option:null,answer_text:e.target.value};saveStudentExamDraft();updateStudentExamAnswered();});
 $("studentExamPrevious")?.addEventListener("click",()=>{if(a.index>0){a.index--;drawStudentExamQuestion();}});
 $("studentExamNext")?.addEventListener("click",()=>{if(a.index<total-1){a.index++;drawStudentExamQuestion();}});
 $("studentExamSubmit")?.addEventListener("click",()=>submitStudentExam(false));
 $("leaveStudentExam")?.addEventListener("click",()=>{if(confirm("Leave this test? Your timer will continue and your answers will not be submitted yet.")){setStudentView("tests");}});
 updateStudentExamAnswered();updateStudentExamClock();
}
function saveStudentExamDraft(){if(!activeStudentExam)return;try{localStorage.setItem("anm-exam-draft-"+activeStudentExam.attempt_id,JSON.stringify(activeStudentExam.answers));}catch(e){}}
function updateStudentExamAnswered(){
 const a=activeStudentExam;if(!a)return;
 const count=a.questions.filter(q=>{const v=a.answers[q.question_id];return v&&(v.selected_option!==null&&v.selected_option!==undefined||String(v.answer_text||"").trim());}).length;
 const el=$("studentExamAnswered");if(el)el.textContent="Answered "+count+" / "+a.questions.length;
}
function updateStudentExamClock(){
 const a=activeStudentExam;if(!a)return;
 const end=new Date(a.started_at).getTime()+Number(a.duration_minutes||30)*60000;
 const remaining=Math.max(0,Math.ceil((end-Date.now())/1000));
 const el=$("studentExamClock");if(el){const mm=Math.floor(remaining/60),ss=remaining%60;el.textContent=mm+":"+String(ss).padStart(2,"0");el.classList.toggle("urgent",remaining<=300);}
 if(remaining===0)submitStudentExam(true);
}
function startStudentExamTimer(){
 if(studentExamTimer)clearInterval(studentExamTimer);
 updateStudentExamClock();studentExamTimer=setInterval(updateStudentExamClock,1000);
}
async function submitStudentExam(timedOut){
 const a=activeStudentExam;if(!a||studentExamSubmitting)return;
 if(!timedOut&&!confirm("Submit this test now? You cannot change your answers after submission."))return;
 studentExamSubmitting=true;const btn=$("studentExamSubmit");if(btn){btn.disabled=true;btn.textContent="Submitting…";}
 const answers=a.questions.map(q=>{const v=a.answers[q.question_id]||{};return {question_id:q.question_id,selected_option:v.selected_option??null,answer_text:v.answer_text||null};});
 const {data,error}=await supabase.rpc("submit_student_exam",{p_attempt_id:a.attempt_id,p_answers:answers});
 if(error){studentExamSubmitting=false;if(btn){btn.disabled=false;btn.textContent="Submit Test";}alert("Submission failed: "+error.message);return;}
 if(studentExamTimer){clearInterval(studentExamTimer);studentExamTimer=null;}
 const host=$("studentExamRunner");
 host.innerHTML='<section class="student-exam-complete"><div class="student-exam-complete-icon">✓</div><span>TEST SUBMITTED</span><h2>Well done!</h2><p>'+escapeText(a.title||"Your test")+' has been submitted successfully.</p><div class="student-exam-score"><small>MCQ SCORE</small><strong>'+Number(data.mcq_marks||0).toFixed(1)+'</strong></div>'+(data.has_theory?'<p class="student-theory-pending">Your written answers have been saved and are awaiting evaluation.</p>':'<p class="student-theory-pending">Your result is ready. View it in My Results.</p>')+'<button type="button" class="student-exam-next" id="studentExamSeeResults">View My Results</button></section>';
 try{localStorage.removeItem("anm-exam-draft-"+a.attempt_id);}catch(e){}activeStudentExam=null;studentExamSubmitting=false;
 $("studentExamSeeResults")?.addEventListener("click",async()=>{setStudentView("results");const {data:userData}=await supabase.auth.getUser();if(userData?.user){loadStudentResults(userData.user);loadStudentOverview(userData.user);}});
}

async function loadStudentResults(user){
 const host=$("studentResultDetails");if(!host)return;
 const {data,error}=await supabase.from("exam_attempts").select("id,status,final_marks,submitted_at,exams(title,total_marks)").eq("student_id",user.id).neq("status","in_progress").order("submitted_at",{ascending:false});
 if(error){host.innerHTML="<p class='admin-error'>Your results could not be loaded: "+escapeText(error.message)+"</p>";return;}
 if(!data?.length){host.innerHTML="<p class='empty-state'>No submitted tests yet. Your results will appear here after you submit a test.</p>";return;}
 host.innerHTML=data.map(a=>'<div class="student-result-row"><div><strong>'+escapeText(a.exams?.title||"Mock test")+'</strong><small>'+escapeText(a.status||"Submitted")+' · '+(a.submitted_at?new Date(a.submitted_at).toLocaleDateString():"Date unavailable")+'</small></div><strong class="student-result-score">'+(a.final_marks===null||a.final_marks===undefined?"Awaiting evaluation":Number(a.final_marks).toFixed(1)+" / "+Number(a.exams?.total_marks||0))+'</strong></div>').join("");
}

let adminUser=null,selectedSubject=null,selectedExam=null;
let adminPendingFormat="mcq";
function setAdminView(view,format){
 if(format)adminPendingFormat=format;
 const home=$("adminHome"),students=$("adminStudents"),tools=$("adminTools");
 if(home)home.classList.toggle("hidden",view!=="home");
 if(students)students.classList.toggle("hidden",view!=="students");
 if(tools)tools.classList.toggle("hidden",view!=="tools");
 if(view==="students")loadAdminStudents();
 if(view==="tools"){const subject=$("subjectList");if(subject)subject.scrollIntoView({behavior:"smooth",block:"start"});}
}
function renderAdminDashboard(user,profile){
 document.body.classList.add("admin-mode");
 adminUser=user;
 $("dashboard").innerHTML='<div class="admin-head admin-head-clean"><button class="menu-toggle admin-menu-toggle" id="adminMenuToggle" type="button" aria-label="Open admin menu">⋮</button><div><p class="admin-eyebrow">ANM EXAMPRO · ADMIN</p><h2>Dashboard</h2><p>Welcome, '+escapeText(profile.full_name||"Administrator")+'</p></div><button class="logout-small" id="logout" type="button">Logout</button></div><section id="adminHome" class="admin-home"><div class="admin-overview-intro"><div><span class="admin-section-kicker">OVERVIEW</span><h3>Students & platform data</h3><p>Quick view of your ANM ExamPro activity.</p></div><span class="admin-live-dot">Live data</span></div><div class="admin-stat-grid"><article class="admin-stat stat-students"><span>👩‍🎓</span><small>Total students</small><strong id="adminStudentCount">—</strong></article><article class="admin-stat stat-subjects"><span>📚</span><small>Subjects</small><strong id="adminSubjectCount">—</strong></article><article class="admin-stat stat-tests"><span>📝</span><small>Mock tests</small><strong id="adminTestCount">—</strong></article></div><section class="admin-panel admin-student-preview"><div class="admin-panel-heading"><div><h3>Students available</h3><p class="admin-help">Recently registered student accounts.</p></div><button class="outline-button" id="viewAllStudents" type="button">View all</button></div><div id="adminStudentPreview" class="admin-student-list"><p>Loading student data…</p></div></section><section class="admin-panel admin-quick-panel"><h3>Quick access</h3><div class="admin-quick-grid"><button type="button" data-admin-action="subjects">📚<span>Subjects & tests</span></button><button type="button" data-admin-action="mcq">❓<span>Add MCQ test</span></button><button type="button" data-admin-action="theory">✍️<span>Add theory test</span></button><button type="button" data-admin-action="mixed">🧩<span>Mixed test</span></button></div></section></section><section id="adminStudents" class="hidden"><div class="admin-page-title"><span class="admin-section-kicker">STUDENT MANAGEMENT</span><h3>All students</h3><p>Student account list and approval status.</p></div><section class="admin-panel"><div id="adminStudentFullList" class="admin-student-list"><p>Loading student data…</p></div></section></section><section id="adminTools" class="hidden"><div class="admin-page-title"><span class="admin-section-kicker">EXAM MANAGEMENT</span><h3>Subjects & mock tests</h3><p>Choose a subject, then create or manage its tests and questions.</p></div><section class="admin-panel"><h3>Manage subjects</h3><p class="admin-help">Add a subject in English and Marathi. Open it to create mock tests.</p><form id="subjectForm" class="admin-form"><label>Subject name (English)<input id="subjectNameEn" required maxlength="120" placeholder="e.g. Community Health Nursing"></label><label>Subject name (Marathi)<input id="subjectNameMr" maxlength="120" placeholder="विषयाचे मराठी नाव"></label><label>Subject code (optional)<input id="subjectCode" maxlength="30" placeholder="e.g. CHN"></label><button class="primary" id="addSubjectBtn" type="submit">＋ Add Subject</button><p class="admin-message" id="subjectMessage" role="status"></p></form><div id="subjectList" class="admin-list"><p>Loading subjects…</p></div></section><section class="admin-panel" id="subjectWorkspace"><h3>Mock test workspace</h3><p class="admin-help">Select a subject above to create and manage its mock tests.</p><div id="subjectWorkspaceBody"></div></section></section>';
 mountDashboardMenu("admin");
 $("logout").addEventListener("click",async()=>{await supabase.auth.signOut();location.reload();});
 $("subjectForm").addEventListener("submit",addSubject);
 $("viewAllStudents").addEventListener("click",()=>setAdminView("students"));
 document.querySelectorAll("[data-admin-action]").forEach(btn=>btn.addEventListener("click",()=>setAdminView("tools",({mcq:"mcq",theory:"theory",mixed:"both",subjects:"mcq"})[btn.dataset.adminAction])));
 loadAdminOverview();
 loadSubjects();
}
async function loadAdminOverview(){
 const [students,subjects,exams]=await Promise.all([
  supabase.from("profiles").select("id,full_name,role,is_approved").eq("role","student"),
  supabase.from("subjects").select("id"),
  supabase.from("exams").select("id")
 ]);
 if(students.error){$("adminStudentCount").textContent="—";$("adminStudentPreview").innerHTML="<p class='admin-error'>Student data could not be loaded: "+escapeText(students.error.message)+"</p>";}
 else{
  $("adminStudentCount").textContent=students.data.length;
  const rows=students.data.slice(0,5);
  $("adminStudentPreview").innerHTML=rows.length?rows.map(student=>'<div class="admin-student-row"><span class="admin-avatar">'+escapeText((student.full_name||"S").trim().charAt(0).toUpperCase())+'</span><div class="admin-student-name"><strong>'+escapeText(student.full_name||"Student")+'</strong><small>Student account</small></div><span class="student-status '+(student.is_approved?"approved":"pending")+'">'+(student.is_approved?"Approved":"Pending")+'</span></div>').join(""):"<p class='empty-state'>No student accounts found yet.</p>";
 }
 $("adminSubjectCount").textContent=subjects.error?"—":subjects.data.length;
 $("adminTestCount").textContent=exams.error?"—":exams.data.length;
}
async function loadAdminStudents(){
 const host=$("adminStudentFullList");if(!host)return;
 host.innerHTML="<p>Loading student accounts…</p>";
 const {data,error}=await supabase.from("profiles").select("id,full_name,role,is_approved").eq("role","student").order("full_name");
 if(error){host.innerHTML="<p class='admin-error'>Could not load students: "+escapeText(error.message)+"</p>";return;}
 host.innerHTML=data.length?data.map(student=>'<div class="admin-student-row"><span class="admin-avatar">'+escapeText((student.full_name||"S").trim().charAt(0).toUpperCase())+'</span><div class="admin-student-name"><strong>'+escapeText(student.full_name||"Student")+'</strong><small>Student account</small></div><span class="student-status '+(student.is_approved?"approved":"pending")+'">'+(student.is_approved?"Approved":"Pending")+'</span></div>').join(""):"<p class='empty-state'>No student accounts found yet.</p>";
}
async function loadSubjects(){
 const list=$("subjectList");if(!list)return;
 const {data,error}=await supabase.from("subjects").select("id,name_en,name_mr,code,is_active").order("sort_order").order("name_en");
 if(error){list.innerHTML="<p class='admin-error'>Could not load subjects: "+escapeText(error.message)+"</p>";return;}
 if(!data.length){list.innerHTML="<p class='empty-state'>No subjects yet. Add your first subject above.</p>";return;}
 list.innerHTML=data.map(s=>'<div class="subject-row"><div><strong>'+escapeText(s.name_en)+'</strong><small>'+escapeText(s.name_mr||"")+(s.code?" · "+escapeText(s.code):"")+'</small></div><button type="button" class="outline-button" data-open-subject="'+s.id+'">Open Mock Tests →</button></div>').join("");
 list.querySelectorAll("[data-open-subject]").forEach(btn=>btn.addEventListener("click",()=>openSubject(btn.dataset.openSubject)));
}
async function addSubject(e){
 e.preventDefault();const msg=$("subjectMessage"),btn=$("addSubjectBtn");
 const nameEn=$("subjectNameEn").value.trim(),nameMr=$("subjectNameMr").value.trim(),code=$("subjectCode").value.trim();
 if(!nameEn){msg.textContent="Enter the subject name.";return;}
 btn.disabled=true;msg.textContent="Saving subject…";
 const {error}=await supabase.from("subjects").insert({name_en:nameEn,name_mr:nameMr||null,code:code||null});
 btn.disabled=false;if(error){msg.textContent="Could not add subject: "+error.message;return;}
 $("subjectForm").reset();msg.textContent="Subject added successfully.";await loadSubjects();
}
async function openSubject(subjectId){
 selectedSubject=subjectId;selectedExam=null;
 const {data:subject,error}=await supabase.from("subjects").select("id,name_en,name_mr").eq("id",subjectId).single();
 if(error){$("subjectWorkspaceBody").innerHTML="<p class='admin-error'>"+escapeText(error.message)+"</p>";return;}
 $("subjectWorkspaceBody").innerHTML='<div class="selected-subject"><strong>'+escapeText(subject.name_en)+'</strong><span>'+escapeText(subject.name_mr||"")+'</span></div><form id="examForm" class="admin-form compact-form"><h4>Create a Mock Test</h4><label>Mock test title<input id="examTitle" required maxlength="160" placeholder="e.g. Chapter 1 Practice Test"></label><label>Short description (optional)<textarea id="examDescription" rows="2" placeholder="What will students practise?"></textarea></label><label>Test format<select id="examFormat"><option value="mcq">MCQ only</option><option value="theory">Theory only</option><option value="both">MCQ + Theory</option></select></label><div class="admin-two-col"><label>Duration (minutes)<input id="examDuration" type="number" min="1" max="300" value="30" required></label><label>Maximum attempts<input id="examAttempts" type="number" min="1" max="20" value="3" required></label></div><button class="primary" id="createExamBtn" type="submit">＋ Create Mock Test</button><p class="admin-message" id="examMessage" role="status"></p></form><div class="admin-subheading"><h4>Mock Tests in this subject</h4></div><div id="examList" class="admin-list">Loading mock tests…</div><div id="examWorkspace" class="exam-workspace"></div>';
 $("examFormat").value=adminPendingFormat; $("examForm").addEventListener("submit",createExam);await loadExams();
}
async function loadExams(){
 const list=$("examList");if(!list||!selectedSubject)return;
 const {data,error}=await supabase.from("exams").select("id,title,status,duration_minutes,total_marks,created_at").eq("subject_id",selectedSubject).order("created_at",{ascending:false});
 if(error){list.innerHTML="<p class='admin-error'>Could not load mock tests: "+escapeText(error.message)+"</p>";return;}
 if(!data.length){list.innerHTML="<p class='empty-state'>No mock tests yet for this subject.</p>";return;}
 list.innerHTML=data.map(ex=>'<div class="exam-row"><div><strong>'+escapeText(ex.title)+'</strong><small>'+Number(ex.duration_minutes)+' min · '+Number(ex.total_marks)+' marks · '+escapeText(ex.status)+'</small></div><div class="exam-row-actions"><button type="button" class="outline-button" data-open-exam="'+ex.id+'">Manage Questions →</button><button type="button" class="primary" data-toggle-exam-status="'+ex.id+'" data-next-status="'+(ex.status==="published"?"draft":"published")+'">'+(ex.status==="published"?"Unpublish":"Publish")+'</button><button type="button" class="delete-exam-button" data-delete-exam="'+ex.id+'">Delete</button></div></div>').join("");
 list.querySelectorAll("[data-open-exam]").forEach(btn=>btn.addEventListener("click",()=>openExam(btn.dataset.openExam)));
 list.querySelectorAll("[data-toggle-exam-status]").forEach(btn=>btn.addEventListener("click",()=>updateExamStatus(btn.dataset.toggleExamStatus,btn.dataset.nextStatus)));
 list.querySelectorAll("[data-delete-exam]").forEach(btn=>btn.addEventListener("click",()=>deleteExam(btn.dataset.deleteExam)));
}
async function updateExamStatus(examId,nextStatus){
 const row=Array.from(document.querySelectorAll("[data-toggle-exam-status]")).find(b=>b.dataset.toggleExamStatus===examId)?.closest(".exam-row");
 const title=row?.querySelector("strong")?.textContent||"this mock test";
 if(!["draft","published"].includes(nextStatus))return;
 if(nextStatus==="published"){
  const {count,error:countError}=await supabase.from("exam_questions").select("id",{count:"exact",head:true}).eq("exam_id",examId);
  if(countError){alert("Could not check this test's questions: "+countError.message);return;}
  if(!count){alert("Add at least one question before publishing this mock test.");return;}
 }
 const action=nextStatus==="published"?"publish":"unpublish";
 if(!confirm("Are you sure you want to "+action+" "+title+"?"+(nextStatus==="published"?" Students will be able to see it.":" Students will no longer see it.")))return;
 const button=row?.querySelector("[data-toggle-exam-status]");
 if(button)button.disabled=true;
 const {data,error}=await supabase.from("exams").update({status:nextStatus}).eq("id",examId).select("id,status").maybeSingle();
 if(error||!data){
  if(button)button.disabled=false;
  alert("Could not "+action+" this mock test: "+(error?.message||"No test was updated. Check the admin update permission."));
  return;
 }
 await loadExams();
}
async function deleteExam(examId){
 const row=Array.from(document.querySelectorAll("[data-delete-exam]")).find(b=>b.dataset.deleteExam===examId)?.closest(".exam-row");
 const title=row?.querySelector("strong")?.textContent||"this mock test";
 if(!confirm("Delete "+title+"? Its question links will be removed. This cannot be undone."))return;
 const {error:linkError}=await supabase.from("exam_questions").delete().eq("exam_id",examId);
 if(linkError){alert("Could not remove test questions: "+linkError.message);return;}
 const {error}=await supabase.from("exams").delete().eq("id",examId);
 if(error){alert("Could not delete mock test: "+error.message);return;}
 if(selectedExam===examId){selectedExam=null;$("examWorkspace").innerHTML="";}
 await loadExams();
}
async function createExam(e){
 e.preventDefault();const msg=$("examMessage"),btn=$("createExamBtn");btn.disabled=true;msg.textContent="Creating mock test…";
 const payload={title:$("examTitle").value.trim(),description:$("examDescription").value.trim()||null,subject_id:selectedSubject,created_by:adminUser.id,status:"draft",duration_minutes:Number($("examDuration").value),max_attempts:Number($("examAttempts").value),total_marks:0,passing_marks:0,negative_marking:0,allow_mcq:$("examFormat").value!=="theory",allow_theory:$("examFormat").value!=="mcq",allow_practice_explanations:true,available_languages:["en","mr"]};
 const {data,error}=await supabase.from("exams").insert(payload).select("id").single();btn.disabled=false;
 if(error){msg.textContent="Could not create mock test: "+error.message;return;}
 msg.textContent="Mock test created as a draft.";await loadExams();await openExam(data.id);
}
async function openExam(examId){
 selectedExam=examId;
 const {data:exam,error}=await supabase.from("exams").select("id,title,status,duration_minutes,total_marks").eq("id",examId).single();
 const workspace=$("examWorkspace");if(error){workspace.innerHTML="<p class='admin-error'>"+escapeText(error.message)+"</p>";return;}
 const optionFields=[1,2,3,4].map(n=>'<label>Option '+n+' (English)<input id="optionEn'+n+'" required placeholder="Option '+n+'"></label><label>Option '+n+' (Marathi)<input id="optionMr'+n+'" placeholder="पर्याय '+n+'"></label>').join("");
 workspace.innerHTML='<div class="exam-editor-head"><div><p class="admin-eyebrow">QUESTION BUILDER</p><h4>'+escapeText(exam.title)+'</h4><span class="status-pill">'+escapeText(exam.status)+'</span></div><button type="button" class="preview-student-button" id="previewStudentView">👁 Preview Student View</button></div><div id="studentPreviewHost"></div><section class="bulk-import-card"><div class="bulk-import-title"><span class="bulk-icon">⇧</span><div><h4>Bulk Import Questions</h4><p>Choose a language, paste MCQs, preview and save.</p></div></div><div class="bulk-actions"><button type="button" class="primary" id="bulkEnglishBtn">＋ Add Bulk in English</button><button type="button" class="outline-button" id="bulkMarathiBtn">＋ Add Bulk in Marathi</button></div><div class="bulk-format"><strong id="bulkFormatTitle">English format</strong><pre id="bulkFormatExample">Q: What is the full form of PHC?&#10;A: Primary Health Centre&#10;B: Public Health Care&#10;C: Patient Health Card&#10;D: Primary Hospital Care&#10;Correct: A</pre><small id="bulkFormatHelp">Separate questions with a blank line. Correct answer: A, B, C or D.</small></div><label class="bulk-label" id="bulkInputLabel" for="bulkQuestionText">Paste English questions here</label><textarea id="bulkQuestionText" class="bulk-textarea" rows="12" placeholder="Q: Type or paste question 1&#10;A: Option A&#10;B: Option B&#10;C: Option C&#10;D: Option D&#10;Correct: A"></textarea><div class="bulk-actions"><button type="button" class="outline-button" id="previewBulkBtn">Preview questions</button><button type="button" class="primary" id="saveBulkBtn" disabled>Save all questions</button></div><p class="admin-message" id="bulkMessage" role="status"></p><div id="bulkPreview" class="bulk-preview"></div></section></section><form id="theoryQuestionForm" class="admin-form question-form theory-builder"><h4>✍️ Add Written Theory Question</h4><label>Question (English)<textarea id="theoryQuestionEn" rows="3" required placeholder="Write the theory question in English"></textarea></label><label>Question (Marathi)<textarea id="theoryQuestionMr" rows="3" placeholder="मराठीत प्रश्न लिहा"></textarea></label><div class="admin-two-col"><label>Marks<select id="theoryQuestionMarks"><option value="5">5 marks</option><option value="10">10 marks</option><option value="15">15 marks</option></select></label><label>Answer guidance (optional)<input id="theoryGuidance" maxlength="300" placeholder="e.g. Explain with examples"></label></div><button class="primary" id="saveTheoryQuestionBtn" type="submit">＋ Save Theory Question</button><p class="admin-message" id="theoryQuestionMessage" role="status"></p></form><form id="questionForm" class="admin-form question-form"><h4>＋ Add MCQ Question</h4><label>Question (English)<textarea id="questionEn" rows="3" required placeholder="Type the question in English"></textarea></label><label>Question (Marathi)<textarea id="questionMr" rows="3" placeholder="मराठीत प्रश्न लिहा"></textarea></label><div class="options-heading">Four answer options</div>'+optionFields+'<label>Correct answer<select id="correctOption" required><option value="0">Option 1</option><option value="1">Option 2</option><option value="2">Option 3</option><option value="3">Option 4</option></select></label><div class="admin-two-col"><label>Marks<input id="questionMarks" type="number" min="0.5" max="100" step="0.5" value="1" required></label><label>Difficulty<select id="questionDifficulty"><option value="easy">Easy</option><option value="medium" selected>Medium</option><option value="hard">Hard</option></select></label></div><label>Explanation (English)<textarea id="explanationEn" rows="3" placeholder="Explain why the correct answer is right."></textarea></label><label>Explanation (Marathi)<textarea id="explanationMr" rows="3" placeholder="योग्य उत्तराचे स्पष्टीकरण लिहा."></textarea></label><button class="primary" id="saveQuestionBtn" type="submit">＋ Save Question</button><p class="admin-message" id="questionMessage" role="status"></p></form><div class="question-bank-preview"><h4>Questions added to this mock test</h4><div id="questionList">Loading questions…</div></div><button class="outline-button" id="backToSubjects" type="button">← Back to subject mock tests</button>';
 $("questionForm").addEventListener("submit",saveQuestion);$("theoryQuestionForm").addEventListener("submit",saveTheoryQuestion);$("previewStudentView").addEventListener("click",openStudentPreview);$("previewBulkBtn").addEventListener("click",previewBulkQuestions);$("saveBulkBtn").addEventListener("click",saveBulkQuestions);$("bulkEnglishBtn").addEventListener("click",()=>setBulkLanguage("en"));$("bulkMarathiBtn").addEventListener("click",()=>setBulkLanguage("mr"));setBulkLanguage("en");$("backToSubjects").addEventListener("click",()=>{$("examWorkspace").innerHTML="";selectedExam=null;});await loadExamQuestions();
}

async function saveTheoryQuestion(e){
 e.preventDefault();const btn=$("saveTheoryQuestionBtn"),msg=$("theoryQuestionMessage");btn.disabled=true;msg.textContent="Saving theory question…";
 const marks=Number($("theoryQuestionMarks").value);
 const {data:question,error}=await supabase.from("questions").insert({subject_id:selectedSubject,created_by:adminUser.id,question_type:"theory",question_en:$("theoryQuestionEn").value.trim(),question_mr:$("theoryQuestionMr").value.trim()||null,options:null,correct_option:null,explanation_en:$("theoryGuidance").value.trim()||null,marks,difficulty:"medium",is_active:true}).select("id").single();
 if(error){btn.disabled=false;msg.textContent="Could not save theory question: "+error.message;return;}
 const {count,error:countError}=await supabase.from("exam_questions").select("id",{count:"exact",head:true}).eq("exam_id",selectedExam);
 if(countError){await supabase.from("questions").delete().eq("id",question.id);btn.disabled=false;msg.textContent="Could not set question order: "+countError.message;return;}
 const {error:linkError}=await supabase.from("exam_questions").insert({exam_id:selectedExam,question_id:question.id,question_order:count||0,section_order:1,marks});
 if(linkError){await supabase.from("questions").delete().eq("id",question.id);btn.disabled=false;msg.textContent="Could not attach theory question: "+linkError.message;return;}
 const {data:linked}=await supabase.from("exam_questions").select("marks").eq("exam_id",selectedExam);const total=(linked||[]).reduce((sum,row)=>sum+Number(row.marks||0),0);await supabase.from("exams").update({total_marks:total}).eq("id",selectedExam);
 btn.disabled=false;$("theoryQuestionForm").reset();msg.textContent="Theory question added successfully.";await loadExamQuestions();await loadExams();
}
async function openStudentPreview(){
 const host=$("studentPreviewHost");host.innerHTML='<div class="student-preview-loading">Loading the student test screen…</div>';
 const {data:exam,error:examError}=await supabase.from("exams").select("id,title,duration_minutes,total_marks").eq("id",selectedExam).single();
 const {data:links,error}=await supabase.from("exam_questions").select("marks,questions(question_type,question_en,question_mr,options,correct_option)").eq("exam_id",selectedExam).order("question_order");
 if(examError||error){host.innerHTML='<p class="admin-error">Could not load preview: '+escapeText((examError||error).message)+'</p>';return;}
 if(!links?.length){host.innerHTML='<p class="empty-state">Add questions first, then preview the student screen.</p>';return;}
 const qs=links.map(x=>({type:x.questions?.question_type||"mcq",en:x.questions?.question_en||"",mr:x.questions?.question_mr||"",options:Array.isArray(x.questions?.options)?x.questions.options:[],marks:Number(x.marks||1)}));
 let index=0,lang="en",answers={};
 function draw(){
  const q=qs[index],opts=q.options||[];
  host.innerHTML='<section class="student-test-preview"><div class="student-test-top"><div><span class="student-preview-label">STUDENT VIEW · PREVIEW ONLY</span><h3>'+escapeText(exam.title)+'</h3></div><span class="student-timer">⏱ '+Number(exam.duration_minutes||30)+':00</span></div><div class="student-test-meta"><span>Question '+(index+1)+' of '+qs.length+'</span><span>'+Number(exam.total_marks||qs.reduce((s,x)=>s+x.marks,0))+' marks</span></div><div class="student-progress"><span style="width:'+((index+1)/qs.length*100)+'%"></span></div><div class="student-language-switch"><button type="button" data-preview-lang="en" class="'+(lang==="en"?"active":"")+'">English</button><button type="button" data-preview-lang="mr" class="'+(lang==="mr"?"active":"")+'">मराठी</button></div><article class="student-question-card"><div class="student-q-number">QUESTION '+(index+1)+' <span>'+q.marks+' mark(s)</span></div><h4>'+escapeText((lang==="mr"&&q.mr)?q.mr:q.en)+'</h4><div class="student-options">'+(q.type==="theory"?'<div class="student-theory-answer"><label>Student answer / विद्यार्थ्याचे उत्तर</label><textarea rows="9" placeholder="Type your answer here… / येथे उत्तर लिहा…"></textarea><small>Preview only — nothing is submitted or saved.</small></div>':opts.map((o,i)=>'<button type="button" class="student-option '+(answers[index]===i?"chosen":"")+'" data-preview-option="'+i+'"><span>'+String.fromCharCode(65+i)+'</span><strong>'+escapeText((lang==="mr"&&o.mr)?o.mr:(o.en||""))+'</strong></button>').join(""))+'</div></article><div class="student-preview-nav"><button type="button" id="previewPrevious" '+(index===0?"disabled":"")+'>← Previous</button><button type="button" id="previewNext" '+(index===qs.length-1?"disabled":"")+'>Next →</button></div><div class="student-preview-bottom"><span>Answered: '+Object.keys(answers).length+' / '+qs.length+'</span><button type="button" id="closeStudentPreview">Close Preview</button></div><p class="student-preview-disclaimer">This is a safe preview. Answers are not submitted, saved as an attempt, or graded.</p></section>';
  host.querySelectorAll("[data-preview-lang]").forEach(b=>b.addEventListener("click",()=>{lang=b.dataset.previewLang;draw();}));
  host.querySelectorAll("[data-preview-option]").forEach(b=>b.addEventListener("click",()=>{answers[index]=Number(b.dataset.previewOption);draw();}));
  $("previewPrevious")?.addEventListener("click",()=>{index--;draw();});
  $("previewNext")?.addEventListener("click",()=>{index++;draw();});
  $("closeStudentPreview")?.addEventListener("click",()=>{host.innerHTML="";});
 }
 draw();
}
async function loadExamQuestions(){
 const list=$("questionList");if(!list||!selectedExam)return;
 const {data,error}=await supabase.from("exam_questions").select("id,marks,question_order,questions(question_type,question_en,question_mr,correct_option)").eq("exam_id",selectedExam).order("question_order");
 if(error){list.innerHTML="<p class='admin-error'>Could not load questions: "+escapeText(error.message)+"</p>";return;}
 if(!data.length){list.innerHTML="<p class='empty-state'>No questions added yet.</p>";return;}
 list.innerHTML=data.map((item,index)=>'<div class="question-preview"><strong>Q'+(index+1)+'. '+escapeText(item.questions?.question_en||"Question")+'</strong><small>'+escapeText(item.questions?.question_mr||"")+' · '+Number(item.marks)+' mark(s) · '+(item.questions?.question_type==="theory"?"Written theory":"MCQ · Correct option "+(Number(item.questions?.correct_option)+1))+'</small></div>').join("");
}

let bulkParsedQuestions=[],bulkLanguage="en";
function setBulkLanguage(next){
 bulkLanguage=next;bulkParsedQuestions=[];
 const en=next==="en";
 $("bulkEnglishBtn").classList.toggle("primary",en);$("bulkEnglishBtn").classList.toggle("outline-button",!en);
 $("bulkMarathiBtn").classList.toggle("primary",!en);$("bulkMarathiBtn").classList.toggle("outline-button",en);
 $("bulkFormatTitle").textContent=en?"English format":"Marathi format";
 $("bulkFormatExample").textContent=en?"Q: What is the full form of PHC?\nA: Primary Health Centre\nB: Public Health Care\nC: Patient Health Card\nD: Primary Hospital Care\nCorrect: A":"प्रश्न: PHC चे पूर्ण रूप काय आहे?\nअ: प्राथमिक आरोग्य केंद्र\nब: सार्वजनिक आरोग्य सेवा\nक: रुग्ण आरोग्य कार्ड\nड: प्राथमिक रुग्णालय सेवा\nयोग्य उत्तर: अ";
 $("bulkFormatHelp").textContent=en?"Separate questions with a blank line. Correct answer: A, B, C or D.":"प्रत्येक प्रश्नामध्ये एक रिकामी ओळ ठेवा. योग्य उत्तर: अ, ब, क किंवा ड.";
 $("bulkInputLabel").textContent=en?"Paste English questions here":"येथे मराठी प्रश्न पेस्ट करा";
 $("bulkQuestionText").placeholder=en?"Q: Type or paste question 1\nA: Option A\nB: Option B\nC: Option C\nD: Option D\nCorrect: A":"प्रश्न: पहिला प्रश्न लिहा किंवा पेस्ट करा\nअ: पर्याय अ\nब: पर्याय ब\nक: पर्याय क\nड: पर्याय ड\nयोग्य उत्तर: अ";
 $("bulkQuestionText").value="";$("bulkPreview").innerHTML="";$("bulkMessage").textContent="";$("saveBulkBtn").disabled=true;
}
function parseBulkQuestions(raw){
 const lines=raw.replace(/\r/g,"").split("\n"),blocks=[];let current=[];
 const startRe=bulkLanguage==="mr"?/^\s*(?:प्रश्न|Q)\s*:/i:/^\s*(?:Q|Question)\s*:/i;
 for(const line of lines){
  if(startRe.test(line)){if(current.length)blocks.push(current);current=[line];}
  else if(line.trim()){current.push(line);}
  else if(current.length){blocks.push(current);current=[];}
 }
 if(current.length)blocks.push(current);
 return blocks.map((block,index)=>{
  const item={question_en:"",question_mr:null,options:[{en:"",mr:null},{en:"",mr:null},{en:"",mr:null},{en:"",mr:null}],correct_option:null,explanation_en:null,explanation_mr:null,marks:1,difficulty:"medium"};
  for(const line of block){let m;
   if((m=line.match(/^\s*(?:Q|Question|प्रश्न)\s*:\s*(.*)$/i))){if(bulkLanguage==="mr")item.question_mr=m[1].trim();else item.question_en=m[1].trim();continue;}
   if((m=line.match(/^\s*([A-Dअबकड])\s*[:.)]\s*(.*)$/i))){const label=m[1].toUpperCase();const idx=({A:0,B:1,C:2,D:3,"अ":0,"ब":1,"क":2,"ड":3})[label];if(idx!==undefined){if(bulkLanguage==="mr")item.options[idx].mr=m[2].trim();else item.options[idx].en=m[2].trim();}continue;}
   if((m=line.match(/^\s*(?:Correct|Answer|Ans|योग्य उत्तर|उत्तर)\s*:\s*([A-Dअबकड])/i))){const label=m[1].toUpperCase();item.correct_option=({A:0,B:1,C:2,D:3,"अ":0,"ब":1,"क":2,"ड":3})[label]??null;continue;}
   if((m=line.match(/^\s*(?:Explanation|स्पष्टीकरण)\s*:\s*(.*)$/i))){if(bulkLanguage==="mr")item.explanation_mr=m[1].trim()||null;else item.explanation_en=m[1].trim()||null;}
  }
  if(bulkLanguage==="mr"){item.question_en=item.question_mr||"";item.options.forEach(o=>{o.en=o.mr||"";});}
  const problems=[];
  if(!(bulkLanguage==="mr"?item.question_mr:item.question_en))problems.push("missing question");
  if(item.options.some(o=>!o.en))problems.push("needs all four options");
  if(item.correct_option===null)problems.push("missing correct answer");
  return {...item,index:index+1,problems};
 }).filter(q=>q.question_en||q.question_mr||q.options.some(o=>o.en||o.mr));
}
function previewBulkQuestions(){
 const raw=$("bulkQuestionText").value.trim(),msg=$("bulkMessage"),preview=$("bulkPreview"),save=$("saveBulkBtn");
 if(!raw){msg.textContent="Paste your question text first.";save.disabled=true;preview.innerHTML="";return;}
 bulkParsedQuestions=parseBulkQuestions(raw);
 if(!bulkParsedQuestions.length){msg.textContent="No questions recognised. Use the Q:, A:, B:, C:, D:, Correct: format.";save.disabled=true;preview.innerHTML="";return;}
 const invalid=bulkParsedQuestions.filter(q=>q.problems.length);
 save.disabled=invalid.length>0;
 msg.textContent=bulkParsedQuestions.length+" question(s) found. "+(invalid.length?invalid.length+" need correction before saving.":"All questions look ready.");
 preview.innerHTML=bulkParsedQuestions.map(q=>'<article class="bulk-preview-item"><strong>Q'+q.index+'. '+escapeText(q.question_en||"Question text missing")+'</strong><small>'+q.options.map((o,i)=>String.fromCharCode(65+i)+". "+escapeText(o.en||"Missing")).join(" · ")+'</small><small>'+(q.correct_option===null?"Correct answer missing":"Correct: "+String.fromCharCode(65+q.correct_option))+(q.problems.length?" · "+q.problems.join(", "):" · Ready")+'</small></article>').join("");
}
async function saveBulkQuestions(){
 const btn=$("saveBulkBtn"),msg=$("bulkMessage");
 if(!bulkParsedQuestions.length||bulkParsedQuestions.some(q=>q.problems.length)){previewBulkQuestions();return;}
 btn.disabled=true;msg.textContent="Saving questions…";
 const {count,error:countError}=await supabase.from("exam_questions").select("id",{count:"exact",head:true}).eq("exam_id",selectedExam);
 if(countError){btn.disabled=false;msg.textContent="Could not check existing question order: "+countError.message;return;}
 let order=count||0,saved=0,totalAdded=0;
 for(const q of bulkParsedQuestions){
  const {data:question,error}=await supabase.from("questions").insert({subject_id:selectedSubject,created_by:adminUser.id,question_type:"mcq",question_en:q.question_en,question_mr:q.question_mr,options:q.options,correct_option:q.correct_option,explanation_en:q.explanation_en,explanation_mr:q.explanation_mr,marks:q.marks,difficulty:q.difficulty,is_active:true}).select("id").single();
  if(error){msg.textContent="Stopped after "+saved+" question(s). Could not save question "+(saved+1)+": "+error.message;break;}
  const {error:linkError}=await supabase.from("exam_questions").insert({exam_id:selectedExam,question_id:question.id,question_order:order,section_order:0,marks:q.marks});
  if(linkError){await supabase.from("questions").delete().eq("id",question.id);msg.textContent="Stopped after "+saved+" question(s). Could not attach question "+(saved+1)+": "+linkError.message;break;}
  saved++;order++;totalAdded+=Number(q.marks||0);
 }
 if(saved){
  const {data:linked}=await supabase.from("exam_questions").select("marks").eq("exam_id",selectedExam);
  const total=(linked||[]).reduce((sum,row)=>sum+Number(row.marks||0),0);
  await supabase.from("exams").update({total_marks:total}).eq("id",selectedExam);
  await loadExamQuestions();await loadExams();
  if(saved===bulkParsedQuestions.length){$("bulkQuestionText").value="";$("bulkPreview").innerHTML="";bulkParsedQuestions=[];msg.textContent="Successfully saved all "+saved+" question(s).";}
  else msg.textContent+=" Saved "+saved+" question(s) before the error.";
 }
 btn.disabled=false;
}

async function saveQuestion(e){
 e.preventDefault();const msg=$("questionMessage"),btn=$("saveQuestionBtn");btn.disabled=true;msg.textContent="Saving question…";
 const options=[1,2,3,4].map(n=>({en:$("optionEn"+n).value.trim(),mr:$("optionMr"+n).value.trim()||null}));
 const marks=Number($("questionMarks").value);
 const {data:question,error}=await supabase.from("questions").insert({subject_id:selectedSubject,created_by:adminUser.id,question_type:"mcq",question_en:$("questionEn").value.trim(),question_mr:$("questionMr").value.trim()||null,options,correct_option:Number($("correctOption").value),explanation_en:$("explanationEn").value.trim()||null,explanation_mr:$("explanationMr").value.trim()||null,marks,difficulty:$("questionDifficulty").value,is_active:true}).select("id").single();
 if(error){btn.disabled=false;msg.textContent="Could not save question: "+error.message;return;}
 const {error:linkError}=await supabase.from("exam_questions").insert({exam_id:selectedExam,question_id:question.id,question_order:document.querySelectorAll(".question-preview").length,section_order:0,marks});
 if(linkError){await supabase.from("questions").delete().eq("id",question.id);btn.disabled=false;msg.textContent="Question was not attached to the test: "+linkError.message;return;}
 const {data:linked}=await supabase.from("exam_questions").select("marks").eq("exam_id",selectedExam);
 const total=(linked||[]).reduce((sum,row)=>sum+Number(row.marks||0),0);
 const {error:updateError}=await supabase.from("exams").update({total_marks:total}).eq("id",selectedExam);
 btn.disabled=false;msg.textContent=updateError?"Question saved, but total marks could not refresh: "+updateError.message:"Question saved and added to this mock test.";
 $("questionForm").reset();$("questionMarks").value="1";$("questionDifficulty").value="medium";await loadExamQuestions();await loadExams();
}
function mountDashboardMenu(role){
 const dashboard=$("dashboard");if(!dashboard||$("examproDrawer"))return;
 const links=role==="admin"?[["🏠","Dashboard","home"],["👩‍🎓","Student accounts","students"],["📚","Subjects & mock tests","tools"],["❓","Add MCQ test","mcq"],["✍️","Add theory test","theory"],["🧩","Add mixed test","mixed"]]:[["🏠","Dashboard","home"],["📝","New Test","tests"],["🏆","My Results","results"],["✍️","Theory Writing","theory"],["🌐","Language Practice","theory"],["👤","My Profile","profile"]];
 const drawer=document.createElement("aside");drawer.id="examproDrawer";drawer.className="exampro-drawer hidden";drawer.innerHTML="<div class=\"drawer-brand\"><span>✚</span><strong>ANM ExamPro</strong></div>"+links.map((x,i)=>"<button type=\"button\" class=\"drawer-link drawer-tone-"+i+"\" data-drawer-view=\""+x[2]+"\"><span>"+x[0]+"</span>"+x[1]+"</button>").join("")+"<button type=\"button\" class=\"drawer-logout\" id=\"drawerLogout\">↪ Logout</button>";
 const shade=document.createElement("div");shade.className="drawer-shade hidden";shade.id="drawerShade";dashboard.prepend(shade);dashboard.prepend(drawer);
 const toggle=$(role==="admin"?"adminMenuToggle":"studentMenuToggle");const close=()=>{drawer.classList.add("hidden");shade.classList.add("hidden");};
 toggle?.addEventListener("click",()=>{drawer.classList.remove("hidden");shade.classList.remove("hidden");});shade.addEventListener("click",close);
 drawer.querySelectorAll("[data-drawer-view]").forEach(btn=>btn.addEventListener("click",()=>{const v=btn.dataset.drawerView;if(role==="admin")setAdminView(["mcq","theory","mixed"].includes(v)?"tools":v,v==="theory"?"theory":v==="mixed"?"both":"mcq");else setStudentView(v==="language"?"theory":v);close();}));
 $("drawerLogout").addEventListener("click",async()=>{await supabase.auth.signOut();location.reload();});
}
function escapeText(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
supabase.auth.getSession().then(({data})=>{if(data.session)showDashboard(data.session.user);});


/* One exit dialog for Android APK and browser. Android Back is routed from the native wrapper. */
const exitNotice=document.getElementById("exitNotice");
const stayButton=document.getElementById("stayInApp");
const exitButton=document.getElementById("confirmExit");
let exitNoticeOpen=false;
function openExitNotice(){if(!exitNotice)return;exitNoticeOpen=true;exitNotice.classList.remove("hidden");exitNotice.setAttribute("aria-hidden","false");document.body.classList.add("modal-open");}
function closeExitNotice(){if(!exitNotice)return;exitNoticeOpen=false;exitNotice.classList.add("hidden");exitNotice.setAttribute("aria-hidden","true");document.body.classList.remove("modal-open");}
window.showExitNoticeFromAndroid=openExitNotice;
window.dismissExitNoticeFromAndroid=closeExitNotice;
window.isExitNoticeOpen=()=>exitNoticeOpen;
if(stayButton)stayButton.addEventListener("click",closeExitNotice);
if(exitButton)exitButton.addEventListener("click",()=>{if(window.Android&&typeof window.Android.exitApp==="function"){window.Android.exitApp();return;}const title=document.getElementById("exitTitle");const description=document.getElementById("exitDescription");if(title)title.textContent="You can leave now";if(description)description.textContent="To leave ANM ExamPro, use your phone's Home button or close this browser tab.";exitButton.classList.add("hidden");stayButton.textContent="Got it";});
if(exitNotice)exitNotice.addEventListener("click",e=>{if(e.target===exitNotice)closeExitNotice();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&exitNoticeOpen)closeExitNotice();});
