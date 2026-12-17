(() => {
  const $ = id => document.getElementById(id);
  const canvas = $("stage"), ctx = canvas.getContext("2d");
  const state = {
    scenes: [], duration: 40, playing: false, started: 0, raf: 0,
    audio: null, chunks: [], voiceUrl: null, musicUrl: null,
    voiceElement: null, musicElement: null, voiceNode: null, musicNode: null,
    lastSpoken: -1, recording: false
  };
  const W = canvas.width, H = canvas.height;
  const palettes = {
    adventure: ["#142d4c","#1c5571","#61b8c5"],
    obby: ["#30205c","#583c9d","#ffb84d"],
    mystery: ["#101a2d","#273d4d","#58a6a6"],
    comedy: ["#4b2b62","#a94d7a","#ffcf65"]
  };

  const cleanLines = value => value.split(/\n+/).map(x => x.trim()).filter(Boolean);
  const escapeHTML = s => s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const fmt = s => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(Math.floor(s%60)).padStart(2,"0")}`;
  const wrap = (text,max) => {
    const words = text.split(/\s+/), lines=[]; let line="";
    for(const w of words){if((line+" "+w).trim().length>max){lines.push(line);line=w;}else line=(line+" "+w).trim();}
    if(line)lines.push(line); return lines.slice(0,3);
  };

  function makeScenes() {
    const title = $("videoTitle").value.trim() || "A Block World Story";
    const story = cleanLines($("story").value);
    const narration = cleanLines($("narration").value);
    const dialogue = cleanLines($("dialogue").value);
    const duration = Math.max(30, Number($("duration").value) || 40);

    // Preserve the user's wording. Build scene beats from narration/story lines first,
    // then attach the exact dialogue phrases as character callouts.
    const beats = [...narration, ...story];
    if (!beats.length) beats.push("A new adventure begins in the block world.");
    const targetScenes = Math.max(3, Math.min(18, Math.ceil(duration / 8)));
    const scenes = [];
    for (let i=0; i<targetScenes; i++) {
      const start = Math.floor(i * beats.length / targetScenes);
      const end = Math.max(start + 1, Math.floor((i + 1) * beats.length / targetScenes));
      const beat = beats.slice(start, end).join(" ");
      const dialog = dialogue[i] || "";
      scenes.push({
        title: i === 0 ? title : `Scene ${String(i+1).padStart(2,"0")}`,
        text: beat || beats[i % beats.length],
        dialog,
        index: i
      });
    }
    state.scenes = scenes;
    state.duration = duration;
    $("timeTotal").textContent = fmt(duration);
    $("sceneList").innerHTML = scenes.map((s,i)=>
      `<div class="scene"><span class="scene-num">${String(i+1).padStart(2,"0")}</span><div><b>${escapeHTML(s.title)}</b><small>${escapeHTML(s.text.slice(0,145))}</small>${s.dialog ? `<small class="scene-dialog">${escapeHTML(s.dialog)}</small>` : ""}</div></div>`
    ).join("");
    $("emptyState").style.display = "none";
    $("playBtn").disabled = false;
    $("stopBtn").disabled = false;
    $("downloadBtn").disabled = false;
    drawFrame(0);
    $("status").textContent = `Created ${scenes.length} storyboard scenes for ${fmt(duration)}. Your wording is preserved.`;
  }

  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
  function drawCharacter(x,y,shirt,skin,phase,scale=1,flip=1){
    ctx.save();ctx.translate(x,y);ctx.scale(scale*flip,scale);
    const bob=Math.sin(phase*5)*4;
    rect(-19,-78+bob,38,35,skin);
    rect(-22,-43+bob,44,43,shirt);
    rect(-22,-3+bob,17,34,"#26354e");rect(5,-3+bob,17,34,"#26354e");
    rect(-12,-65+bob,5,5,"#101827");rect(8,-65+bob,5,5,"#101827");
    rect(-8,-52+bob,16,3,"#713f35");
    rect(-35,-40+bob,13,34,shirt);rect(22,-40+bob,13,34,shirt);
    ctx.restore();
  }

  function drawFrame(seconds) {
    const sceneDuration = state.duration / Math.max(1,state.scenes.length);
    const sceneIndex = Math.min(state.scenes.length-1,Math.floor(seconds/sceneDuration));
    const scene = state.scenes[sceneIndex] || {title:"BLOCK AI",text:"Your story begins here.",dialog:""};
    const local = (seconds % sceneDuration) / sceneDuration;
    const phase = seconds;
    const style = $("visualStyle").value, p = palettes[style] || palettes.adventure;
    const gradient=ctx.createLinearGradient(0,0,0,H);
    gradient.addColorStop(0,p[0]);gradient.addColorStop(1,p[1]);
    ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H);

    // Animated sky details and distant block city.
    for(let i=0;i<42;i++){const x=(i*173)%W,y=(i*83)%260;rect(x,y,3,3,"#ffffff55");}
    rect(0,385,W,155,"#18283a");
    for(let i=0;i<12;i++){
      const x=i*92-20, bh=55+(i*37%95);
      rect(x,385-bh,72,bh,"#0c1b2d");
      rect(x+12,400-bh,9,9,"#5e9fc455");rect(x+39,400-bh,9,9,"#5e9fc455");
    }
    rect(0,425,W,115,"#263c4e");rect(0,425,W,8,"#75c6c0");
    for(let i=0;i<10;i++)rect(i*110+((phase*28)%110)-110,470,50,8,"#426174");

    // Characters move toward the center as each scene advances.
    const approach = Math.sin(local*Math.PI)*18;
    drawCharacter(310+Math.sin(phase)*20+approach,425,"#2f83d8","#e8b98c",phase,1.4,1);
    drawCharacter(620-Math.sin(phase*.7)*20-approach,425,"#d65a62","#c58d65",phase+1,1.4,-1);

    // Scene transition fade at the start/end of each beat.
    const fade = Math.min(1,local*5,(1-local)*5);
    rect(0,0,W,78,"#050b16cc");
    ctx.globalAlpha = Math.max(.2,fade);
    ctx.fillStyle="#bceaff";ctx.font="bold 19px Arial";ctx.fillText("BLOCK AI  •  STORY MODE",32,45);
    ctx.fillStyle="#fff";ctx.font="bold 34px Arial";ctx.fillText(scene.title.slice(0,42),32,125);
    rect(40,455,880,65,"#050b16e8");
    ctx.fillStyle="#fff";ctx.font="22px Arial";
    wrap(scene.text,76).forEach((line,i)=>ctx.fillText(line,62,484+i*25));
    if(scene.dialog){
      rect(55,395,850,43,"#08223acc");
      ctx.fillStyle="#7ce5ff";ctx.font="bold 17px Arial";
      ctx.fillText(scene.dialog.slice(0,92),72,423);
    }
    ctx.globalAlpha=1;
    ctx.fillStyle="#b9cbe0";ctx.font="14px Arial";ctx.fillText(`${fmt(seconds)} / ${fmt(state.duration)}`,W-150,42);
    ctx.fillStyle="#8dbaff";ctx.font="12px Arial";ctx.fillText(`SCENE ${sceneIndex+1} / ${state.scenes.length}`,32,150);
  }

  function ensureAudio() {
    if(state.audio)return state.audio;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return null;
    const ac=new AC(), master=ac.createGain();
    master.gain.value=.8;
    const dest=ac.createMediaStreamDestination();
    master.connect(ac.destination);master.connect(dest);
    state.audio={ac,master,dest,osc:null,musicTimer:null};
    connectUploadedAudio();
    return state.audio;
  }

  function connectUploadedAudio() {
    const a=state.audio;if(!a)return;
    if(state.voiceElement && !state.voiceNode){
      state.voiceNode=a.ac.createMediaElementSource(state.voiceElement);
      const gain=a.ac.createGain();gain.gain.value=.95;
      state.voiceNode.connect(gain);gain.connect(a.master);
    }
    if(state.musicElement && !state.musicNode){
      state.musicNode=a.ac.createMediaElementSource(state.musicElement);
      const gain=a.ac.createGain();gain.gain.value=.25;
      state.musicNode.connect(gain);gain.connect(a.master);
    }
  }

  function loadAudioFile(inputId, type) {
    const file=$(inputId).files[0];
    if(!file)return;
    const url=URL.createObjectURL(file);
    const oldUrl=type==="voice"?state.voiceUrl:state.musicUrl;
    if(oldUrl)URL.revokeObjectURL(oldUrl);
    const element=new Audio(url);element.preload="auto";
    if(type==="music")element.loop=true;
    if(type==="voice") {state.voiceUrl=url;state.voiceElement=element;$("voiceFileName").textContent=file.name;}
    else {state.musicUrl=url;state.musicElement=element;$("musicFileName").textContent=file.name;}
    if(state.audio){
      // A MediaElementSource can only be created once per element.
      connectUploadedAudio();
    }
    $("status").textContent=`Loaded ${type} track: ${file.name}`;
  }

  function startAudioTracks() {
    const a=ensureAudio();if(!a)return;
    if(a.ac.state==="suspended")a.ac.resume();
    connectUploadedAudio();
    if($("musicOn").checked && state.musicElement){
      state.musicElement.currentTime=0;
      state.musicElement.play().catch(()=>{});
    } else if($("musicOn").checked) {
      startGeneratedMusic();
    }
    if($("voiceOn").checked && state.voiceElement){
      state.voiceElement.currentTime=0;
      state.voiceElement.play().catch(()=>{});
    }
    if($("effectsOn").checked)playTone(660,.12,.04);
  }

  function startGeneratedMusic() {
    const a=ensureAudio();if(!a||a.osc)return;
    const osc=a.ac.createOscillator(),gain=a.ac.createGain();
    osc.type="triangle";osc.frequency.value=110;gain.gain.value=.035;
    osc.connect(gain);gain.connect(a.master);osc.start();a.osc=osc;
    const notes=[110,130.81,146.83,98];let n=0;
    a.musicTimer=setInterval(()=>osc.frequency.setTargetAtTime(notes[n++%notes.length],a.ac.currentTime,.15),850);
  }
  function playTone(freq,dur,vol) {
    const a=ensureAudio();if(!a)return;
    const o=a.ac.createOscillator(),g=a.ac.createGain();
    o.frequency.value=freq;o.type="sine";
    g.gain.setValueAtTime(vol,a.ac.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,a.ac.currentTime+dur);
    o.connect(g);g.connect(a.master);o.start();o.stop(a.ac.currentTime+dur);
  }
  function stopAudioTracks() {
    const a=state.audio;if(!a)return;
    if(a.osc){try{a.osc.stop();}catch(e){}a.osc=null;}
    if(a.musicTimer){clearInterval(a.musicTimer);a.musicTimer=null;}
    [state.voiceElement,state.musicElement].forEach(el=>{if(el){el.pause();el.currentTime=0;}});
  }

  function speakCurrentScene(sec) {
    if(!$("voiceOn").checked || state.voiceElement || !("speechSynthesis" in window))return;
    const idx=Math.min(state.scenes.length-1,Math.floor(sec/(state.duration/state.scenes.length)));
    if(idx===state.lastSpoken)return;
    state.lastSpoken=idx;
    const s=state.scenes[idx], text=[s.text,s.dialog].filter(Boolean).join(". ");
    if(text){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=1.02;speechSynthesis.speak(u);}
  }

  function updateProgress(sec) {
    $("progress").style.width=(sec/state.duration*100)+"%";
    $("timeNow").textContent=fmt(sec);
  }
  function tick() {
    if(!state.playing)return;
    const sec=Math.min((performance.now()-state.started)/1000,state.duration);
    drawFrame(sec);updateProgress(sec);speakCurrentScene(sec);
    if(sec>=state.duration){stopPreview();return;}
    state.raf=requestAnimationFrame(tick);
  }
  function playPreview() {
    if(!state.scenes.length)makeScenes();
    stopPreview(false);
    state.playing=true;state.started=performance.now();state.lastSpoken=-1;
    startAudioTracks();$("playBtn").disabled=true;tick();
  }
  function stopPreview(reset=true) {
    state.playing=false;cancelAnimationFrame(state.raf);stopAudioTracks();
    if("speechSynthesis" in window)speechSynthesis.cancel();
    $("playBtn").disabled=!state.scenes.length;
    if(reset){$("timeNow").textContent="00:00";$("progress").style.width="0%";if(state.scenes.length)drawFrame(0);}
  }

  async function exportVideo() {
    if(!state.scenes.length)makeScenes();
    if(!canvas.captureStream||!window.MediaRecorder){
      $("status").textContent="Video export is not supported here. Try desktop Chrome or Edge.";return;
    }
    stopPreview();
    const a=ensureAudio();
    if(a&&a.ac.state==="suspended")await a.ac.resume();
    const videoStream=canvas.captureStream(30);
    const tracks=[...videoStream.getVideoTracks()];
    if(a)tracks.push(...a.dest.stream.getAudioTracks());
    const stream=new MediaStream(tracks);
    const mime=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(t=>MediaRecorder.isTypeSupported(t))||"";
    let rec;
    try{rec=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);}
    catch(e){$("status").textContent="Could not start export. Try Chrome or Edge.";return;}
    state.chunks=[];
    rec.ondataavailable=e=>{if(e.data&&e.data.size)state.chunks.push(e.data);};
    rec.onstop=()=>{
      const blob=new Blob(state.chunks,{type:rec.mimeType||"video/webm"});
      const url=URL.createObjectURL(blob),link=document.createElement("a");
      link.href=url;link.download="block-ai-story.webm";link.click();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      $("status").textContent="Export complete. Uploaded narration/music and generated effects are included when enabled.";
      $("downloadBtn").disabled=false;$("playBtn").disabled=false;
    };
    $("downloadBtn").disabled=true;$("playBtn").disabled=true;
    $("status").textContent="Exporting in real time. Keep this tab open until the download begins.";
    startAudioTracks();
    const start=performance.now();
    rec.start(250);
    const render=()=>{
      const sec=Math.min((performance.now()-start)/1000,state.duration);
      drawFrame(sec);updateProgress(sec);
      if(sec<state.duration)requestAnimationFrame(render);
      else{
        stopAudioTracks();
        setTimeout(()=>{if(rec.state!=="inactive")rec.stop();videoStream.getTracks().forEach(t=>t.stop());},250);
      }
    };
    render();
  }

  $("voiceFile").addEventListener("change",()=>loadAudioFile("voiceFile","voice"));
  $("musicFile").addEventListener("change",()=>loadAudioFile("musicFile","music"));
  $("buildBtn").addEventListener("click",makeScenes);
  $("playBtn").addEventListener("click",playPreview);
  $("stopBtn").addEventListener("click",()=>stopPreview());
  $("downloadBtn").addEventListener("click",exportVideo);
  drawFrame(0);
})();